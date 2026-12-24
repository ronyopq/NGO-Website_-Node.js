import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { and, desc, eq, gte, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  adminSessions,
  adminUsers,
  auditLogs,
  loginAttempts,
  notifications,
  roles,
  type AdminUser,
} from "@/db/schema";
import { can, type Action, type PermissionMap } from "@/lib/admin/rbac";

export const SESSION_COOKIE = "saf_admin_session";

export function getSessionCookie(): string {
  return SESSION_COOKIE;
}
const SESSION_TTL_HOURS = 8;
/** "Remember Me" — same 14-day window WordPress uses. */
const REMEMBER_TTL_HOURS = 24 * 14;
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

/* ------------------------------------------------------------- passwords */

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [scheme, salt, hash] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  const candidate = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
}

export type PasswordPolicy = { minLength: number; requireUpper: boolean; requireNumber: boolean; requireSymbol: boolean };

export const DEFAULT_PASSWORD_POLICY: PasswordPolicy = {
  minLength: 10,
  requireUpper: true,
  requireNumber: true,
  requireSymbol: true,
};

export function passwordIssues(password: string, policy: PasswordPolicy = DEFAULT_PASSWORD_POLICY): string[] {
  const issues: string[] = [];
  if (password.length < policy.minLength) issues.push(`at least ${policy.minLength} characters`);
  if (policy.requireUpper && !/[A-Z]/.test(password)) issues.push("one uppercase letter");
  if (policy.requireNumber && !/\d/.test(password)) issues.push("one number");
  if (policy.requireSymbol && !/[^A-Za-z0-9]/.test(password)) issues.push("one symbol");
  return issues;
}

/* ------------------------------------------------------------- TOTP (2FA) */

const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function generateTotpSecret(): string {
  const bytes = randomBytes(20);
  let bits = "";
  for (const byte of bytes) bits += byte.toString(2).padStart(8, "0");
  let secret = "";
  for (let i = 0; i + 5 <= bits.length; i += 5) secret += B32[Number.parseInt(bits.slice(i, i + 5), 2)];
  return secret;
}

function base32Decode(secret: string): Buffer {
  const clean = secret.toUpperCase().replace(/[^A-Z2-7]/g, "");
  let bits = "";
  for (const char of clean) {
    const index = B32.indexOf(char);
    if (index < 0) continue;
    bits += index.toString(2).padStart(5, "0");
  }
  const bytes: number[] = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) bytes.push(Number.parseInt(bits.slice(i, i + 8), 2));
  return Buffer.from(bytes);
}

export function verifyTotp(secret: string, code: string): boolean {
  const step = Math.floor(Date.now() / 30000);
  const expected = [step - 1, step, step + 1].map((s) => totp(secret, s));
  return expected.includes(code.trim());
}

function totp(secret: string, timeStep: number): string {
  const key = base32Decode(secret);
  const counter = Buffer.alloc(8);
  counter.writeUInt32BE(Math.floor(timeStep / 2 ** 32), 0);
  counter.writeUInt32BE(timeStep >>> 0, 4);
  const hmac = createHmac("sha1", key).update(counter).digest();
  const offset = hmac[hmac.length - 1] & 0xf;
  const binary =
    ((hmac[offset] & 0x7f) << 24) | ((hmac[offset + 1] & 0xff) << 16) | ((hmac[offset + 2] & 0xff) << 8) | (hmac[offset + 3] & 0xff);
  return String(binary % 1_000_000).padStart(6, "0");
}

export function totpUri(secret: string, label: string): string {
  return `otpauth://totp/SUSAG:${encodeURIComponent(label)}?secret=${secret}&issuer=SUSAG%20Foundation&algorithm=SHA1&digits=6&period=30`;
}

/* ---------------------------------------------------------------- sessions */

export type SessionUser = {
  id: number;
  fullName: string;
  username: string;
  email: string;
  jobTitle: string | null;
  departmentId: number | null;
  status: string;
  mustChangePassword: boolean;
  twoFactorEnabled: boolean;
  permissions: PermissionMap;
  roleSlug: string;
  roleName: string;
  sessionId: number;
};

export async function requestMeta(): Promise<{ ip: string; userAgent: string }> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  return {
    ip: (forwarded ? forwarded.split(",")[0] : h.get("x-real-ip")) ?? "127.0.0.1",
    userAgent: h.get("user-agent") ?? "unknown",
  };
}

export async function createSession(userId: number, remember = false): Promise<void> {
  const token = randomBytes(32).toString("hex");
  const { ip, userAgent } = await requestMeta();
  const ttlHours = remember ? REMEMBER_TTL_HOURS : SESSION_TTL_HOURS;
  await db.insert(adminSessions).values({
    userId,
    tokenHash: createHash("sha256").update(token).digest("hex"),
    ip,
    userAgent,
    expiresAt: new Date(Date.now() + ttlHours * 3600 * 1000),
  });
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: ttlHours * 3600,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function destroyCurrentSession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    await db
      .update(adminSessions)
      .set({ revokedAt: new Date() })
      .where(eq(adminSessions.tokenHash, createHash("sha256").update(token).digest("hex")));
  }
  store.delete(SESSION_COOKIE);
}

export async function currentUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const tokenHash = createHash("sha256").update(token).digest("hex");
  try {
    const rows = await db
      .select({ session: adminSessions, user: adminUsers, role: roles })
      .from(adminSessions)
      .innerJoin(adminUsers, eq(adminUsers.id, adminSessions.userId))
      .innerJoin(roles, eq(roles.id, adminUsers.roleId))
      .where(eq(adminSessions.tokenHash, tokenHash))
      .limit(1);
    const row = rows[0];
    if (!row) return null;
    if (row.session.revokedAt) return null;
    if (row.session.expiresAt.getTime() < Date.now()) return null;
    if (row.user.status !== "active") return null;
    if (row.user.expiresAt && row.user.expiresAt.getTime() < Date.now()) return null;
    return {
      id: row.user.id,
      fullName: row.user.fullName,
      username: row.user.username,
      email: row.user.email,
      jobTitle: row.user.jobTitle,
      departmentId: row.user.departmentId,
      status: row.user.status,
      mustChangePassword: row.user.mustChangePassword,
      twoFactorEnabled: row.user.twoFactorEnabled,
      permissions: (row.role.permissions ?? {}) as PermissionMap,
      roleSlug: row.role.slug,
      roleName: row.role.name,
      sessionId: row.session.id,
    };
  } catch (error) {
    console.error("currentUser failed", error);
    return null;
  }
}

export async function requireUser(): Promise<SessionUser> {
  const user = await currentUser();
  if (!user) redirect("/admin/login");
  return user;
}

export async function requirePerm(module: string, action: Action): Promise<SessionUser> {
  const user = await requireUser();
  if (!can(user.permissions, module, action)) redirect("/admin/no-access");
  return user;
}

/** For server actions: returns an error object instead of redirecting. */
export async function actionGuard(module: string, action: Action): Promise<SessionUser | { error: string }> {
  const user = await currentUser();
  if (!user) return { error: "Your session has expired. Please sign in again." };
  if (!can(user.permissions, module, action)) return { error: `Your role (${user.roleName}) cannot ${action.replace("_", " ")} in ${module}.` };
  return user;
}

/* ------------------------------------------------------------------ audit */

export async function audit(input: {
  user?: { id: number; username: string } | null;
  action: string;
  module: string;
  recordId?: string | number | null;
  result?: "success" | "failed" | "denied";
  meta?: Record<string, unknown>;
}): Promise<void> {
  try {
    const { ip } = await requestMeta();
    await db.insert(auditLogs).values({
      userId: input.user?.id ?? null,
      username: input.user?.username ?? "anonymous",
      action: input.action,
      module: input.module,
      recordId: input.recordId != null ? String(input.recordId) : null,
      result: input.result ?? "success",
      ip,
      meta: input.meta ?? {},
    });
  } catch (error) {
    console.error("audit write failed", error);
  }
}

export async function notify(input: {
  userId?: number | null;
  roleSlug?: string | null;
  type: string;
  title: string;
  body?: string;
  href?: string;
}): Promise<void> {
  try {
    await db.insert(notifications).values({
      userId: input.userId ?? null,
      roleSlug: input.roleSlug ?? null,
      type: input.type,
      title: input.title.slice(0, 200),
      body: input.body ?? null,
      href: input.href ?? null,
    });
  } catch (error) {
    console.error("notify failed", error);
  }
}

/* ------------------------------------------------------------------ login */

export async function recordLoginAttempt(username: string, success: boolean): Promise<void> {
  const { ip, userAgent } = await requestMeta();
  await db.insert(loginAttempts).values({ username: username.slice(0, 120), success, ip, userAgent });
}

export async function isRateLimited(username: string): Promise<boolean> {
  const { ip } = await requestMeta();
  const since = new Date(Date.now() - LOCK_MINUTES * 60 * 1000);
  const rows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(loginAttempts)
    .where(and(eq(loginAttempts.success, false), gte(loginAttempts.createdAt, since), eq(loginAttempts.ip, ip)));
  const byIp = rows[0]?.count ?? 0;
  const rowsUser = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(loginAttempts)
    .where(and(eq(loginAttempts.success, false), gte(loginAttempts.createdAt, since), eq(loginAttempts.username, username)));
  return byIp >= MAX_FAILED_ATTEMPTS * 2 || (rowsUser[0]?.count ?? 0) >= MAX_FAILED_ATTEMPTS;
}

export async function findUserByIdentifier(identifier: string): Promise<AdminUser | null> {
  const value = identifier.trim().toLowerCase();
  const rows = await db
    .select()
    .from(adminUsers)
    .where(sql`lower(${adminUsers.username}) = ${value} or lower(${adminUsers.email}) = ${value}`)
    .limit(1);
  return rows[0] ?? null;
}

export async function recentLogins(limit = 8) {
  return db.select().from(loginAttempts).orderBy(desc(loginAttempts.createdAt)).limit(limit);
}
