"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  adminSessions,
  adminUsers,
  backups as backupsTable,
  contentItems,
  departments,
  importJobs,
  integrations,
  messages,
  notifications,
  roles,
  stories,
  subscribers,
  userPrefs,
  workflowItems,
} from "@/db/schema";
import {
  actionGuard,
  audit,
  createSession,
  currentUser,
  destroyCurrentSession,
  findUserByIdentifier,
  hashPassword,
  isRateLimited,
  notify,
  passwordIssues,
  recordLoginAttempt,
  requestMeta,
  verifyPassword,
  verifyTotp,
  generateTotpSecret,
  type SessionUser,
} from "@/lib/admin/auth";
import { DEFAULT_ROLES, type PermissionMap } from "@/lib/admin/rbac";
import { DEFAULT_SETTINGS, getSetting, getSettings, saveSetting, type SettingsKey } from "@/lib/admin/settings";
import { ensureBootstrap, superAdminCount } from "@/lib/admin/bootstrap";
import {
  createBackup,
  deleteBackup,
  pruneBackups,
  restoreBackup,
  runScheduledBackups,
  verifyBackup,
  type BackupType,
} from "@/lib/admin/backup";
import { runMaintenanceTask } from "@/lib/admin/system";
import { applyScheduledPublishing, saveRevision, submitForApproval } from "@/lib/admin/content";
import { slugify } from "@/lib/auth";

export type ActionState = { error?: string; success?: string };

function ok(state: ActionState, message: string, paths: string[]): ActionState {
  for (const path of paths) revalidatePath(path);
  return { success: message };
}

function fail(message: string): ActionState {
  return { error: message };
}

const str = (v: FormDataEntryValue | null, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const num = (v: FormDataEntryValue | null) => (typeof v === "string" && v.trim() !== "" ? Number(v) : null);
const bool = (v: FormDataEntryValue | null) => v === "on" || v === "true";

/* ============================================================ authentication */

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await ensureBootstrap();
  const identifier = str(formData.get("identifier"), 180);
  const password = str(formData.get("password"), 200);
  const code = str(formData.get("code"), 10);
  if (!identifier || !password) return fail("Enter your username/email and password.");

  if (await isRateLimited(identifier)) {
    await recordLoginAttempt(identifier, false);
    await audit({ action: "login.rate_limited", module: "security", recordId: identifier, result: "failed" });
    return fail("Too many failed attempts. Try again in 15 minutes.");
  }

  const user = await findUserByIdentifier(identifier);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    await recordLoginAttempt(identifier, false);
    await audit({ action: "login.failed", module: "security", recordId: identifier, result: "failed" });
    return fail("Invalid credentials.");
  }
  if (user.status !== "active") {
    await recordLoginAttempt(identifier, false);
    return fail(`This account is ${user.status}. Contact a Super Administrator.`);
  }
  if (user.lockedUntil && user.lockedUntil.getTime() > Date.now()) {
    return fail("This account is temporarily locked.");
  }
  if (user.twoFactorEnabled && user.twoFactorSecret) {
    if (!code) return fail("Enter your 6-digit two-factor code.");
    if (!verifyTotp(user.twoFactorSecret, code)) {
      await recordLoginAttempt(identifier, false);
      return fail("Invalid two-factor code.");
    }
  }
  if (user.expiresAt && user.expiresAt.getTime() < Date.now()) {
    return fail("This account has expired.");
  }

  await recordLoginAttempt(identifier, true);
  await db
    .update(adminUsers)
    .set({ failedAttempts: 0, lockedUntil: null, lastLoginAt: new Date() })
    .where(eq(adminUsers.id, user.id));
  const { ip, userAgent } = await requestMeta();
  await db.update(adminUsers).set({ lastLoginIp: ip }).where(eq(adminUsers.id, user.id));
  void userAgent;
  await createSession(user.id, formData.get("remember") === "1");
  await audit({ user: { id: user.id, username: user.username }, action: "login.success", module: "security" });

  const prefs = await db.select().from(userPrefs).where(eq(userPrefs.userId, user.id)).limit(1);
  redirect(prefs[0]?.landingPage ?? "/admin");
}

export async function logoutAction(): Promise<void> {
  const user = await currentUser();
  if (user) await audit({ user: { id: user.id, username: user.username }, action: "logout", module: "security" });
  await destroyCurrentSession();
  redirect("/admin/login");
}

/* ============================================================ user management */

async function requireSuper(user: SessionUser): Promise<ActionState | null> {
  if (user.roleSlug !== "super-administrator") return fail("Only a Super Administrator can perform this action.");
  return null;
}

export async function createUserAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("users", "manage_users");
  if ("error" in guard) return fail(guard.error);
  const config = await getSettings();
  const password = str(formData.get("password"), 200);
  const issues = passwordIssues(password, config.security.passwordPolicy);
  if (issues.length > 0) return fail(`Password needs ${issues.join(", ")}.`);
  const username = slugify(str(formData.get("username"), 80)).replace(/-/g, "-");
  if (!username) return fail("Username is required.");
  const email = str(formData.get("email"), 180).toLowerCase();
  if (!email.includes("@")) return fail("A valid email address is required.");
  const roleId = num(formData.get("roleId"));
  if (!roleId) return fail("Select a role.");

  try {
    await db.insert(adminUsers).values({
      fullName: str(formData.get("fullName"), 160),
      username,
      email,
      passwordHash: hashPassword(password),
      roleId,
      departmentId: num(formData.get("departmentId")),
      jobTitle: str(formData.get("jobTitle"), 120) || null,
      phone: str(formData.get("phone"), 60) || null,
      status: "active",
      mustChangePassword: bool(formData.get("mustChangePassword")),
    });
  } catch (error) {
    return fail(error instanceof Error && error.message.includes("duplicate") ? "Username or email already exists." : "Could not create user.");
  }
  await audit({ user: guard, action: "user.created", module: "users", recordId: username, meta: { roleId, email } });
  await notify({ type: "user", title: `New administrator account: ${username}`, body: `Role assigned by ${guard.username}.`, href: "/admin/users" });
  return ok({}, `User ${username} created.`, ["/admin/users", "/admin"]);
}

export async function updateUserAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("users", "manage_users");
  if ("error" in guard) return fail(guard.error);
  const id = num(formData.get("id"));
  if (!id) return fail("Missing user id.");
  const roleId = num(formData.get("roleId"));
  if (roleId) {
    const targetRole = await db.select().from(roles).where(eq(roles.id, roleId)).limit(1);
    if (targetRole[0]?.slug === "super-administrator" && guard.roleSlug !== "super-administrator") {
      return fail("Only a Super Administrator can grant Super Administrator access.");
    }
  }
  await db
    .update(adminUsers)
    .set({
      fullName: str(formData.get("fullName"), 160),
      email: str(formData.get("email"), 180).toLowerCase(),
      roleId: roleId ?? undefined,
      departmentId: num(formData.get("departmentId")),
      jobTitle: str(formData.get("jobTitle"), 120) || null,
      phone: str(formData.get("phone"), 60) || null,
      status: str(formData.get("status"), 24) || "active",
      expiresAt: formData.get("expiresAt") ? new Date(String(formData.get("expiresAt"))) : null,
    })
    .where(eq(adminUsers.id, id));
  await audit({ user: guard, action: "user.updated", module: "users", recordId: id, meta: { roleId, status: str(formData.get("status"), 24) } });
  return ok({}, "User updated.", ["/admin/users"]);
}

export async function setUserStatusAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("users", "manage_users");
  if ("error" in guard) return;
  const id = num(formData.get("id"));
  const status = str(formData.get("status"), 24);
  if (!id || !status) return;
  await db.update(adminUsers).set({ status }).where(eq(adminUsers.id, id));
  await audit({ user: guard, action: `user.${status}`, module: "users", recordId: id });
  revalidatePath("/admin/users");
}

export async function resetPasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("users", "manage_users");
  if ("error" in guard) return fail(guard.error);
  const id = num(formData.get("id"));
  const password = str(formData.get("password"), 200);
  if (!id) return fail("Missing user id.");
  const config = await getSettings();
  const issues = passwordIssues(password, config.security.passwordPolicy);
  if (issues.length > 0) return fail(`Password needs ${issues.join(", ")}.`);
  await db
    .update(adminUsers)
    .set({ passwordHash: hashPassword(password), mustChangePassword: true, passwordChangedAt: new Date(), failedAttempts: 0, lockedUntil: null })
    .where(eq(adminUsers.id, id));
  await audit({ user: guard, action: "user.password_reset", module: "security", recordId: id });
  return ok({}, "Password reset. The user must change it at next sign-in.", ["/admin/users"]);
}

export async function revokeUserSessionsAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("users", "manage_users");
  if ("error" in guard) return;
  const id = num(formData.get("id"));
  if (!id) return;
  await db.update(adminSessions).set({ revokedAt: new Date() }).where(and(eq(adminSessions.userId, id), isNull(adminSessions.revokedAt)));
  await audit({ user: guard, action: "user.sessions_revoked", module: "security", recordId: id });
  revalidatePath("/admin/users");
  revalidatePath("/admin/security");
}

export async function deleteUserAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("users", "delete");
  if ("error" in guard) return;
  const id = num(formData.get("id"));
  if (!id) return;
  const target = await db.select().from(adminUsers).where(eq(adminUsers.id, id)).limit(1);
  if (!target[0]) return;
  const role = await db.select().from(roles).where(eq(roles.id, target[0].roleId)).limit(1);
  if (role[0]?.slug === "super-administrator" && (await superAdminCount()) <= 1) {
    await audit({ user: guard, action: "user.delete_denied", module: "users", recordId: id, result: "denied" });
    revalidatePath("/admin/users");
    return;
  }
  await db.delete(adminSessions).where(eq(adminSessions.userId, id));
  await db.delete(adminUsers).where(eq(adminUsers.id, id));
  await audit({ user: guard, action: "user.deleted", module: "users", recordId: target[0].username });
  revalidatePath("/admin/users");
}

export async function createDepartmentAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("users", "manage_users");
  if ("error" in guard) return;
  const name = str(formData.get("name"), 120);
  if (!name) return;
  await db.insert(departments).values({ name, description: str(formData.get("description"), 400) || null }).onConflictDoNothing({ target: departments.name });
  await audit({ user: guard, action: "department.created", module: "users", recordId: name });
  revalidatePath("/admin/users");
}

export async function savePreferencesAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("dashboard", "view");
  if ("error" in guard) return fail(guard.error);
  const widgets = formData.getAll("widgets").map(String);
  await db
    .insert(userPrefs)
    .values({
      userId: guard.id,
      theme: str(formData.get("theme"), 12) || "light",
      language: str(formData.get("language"), 12) || "en",
      timezone: str(formData.get("timezone"), 60) || "Europe/Zurich",
      dateFormat: str(formData.get("dateFormat"), 30) || "dd MMM yyyy",
      landingPage: str(formData.get("landingPage"), 120) || "/admin",
      widgets,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: userPrefs.userId,
      set: {
        theme: str(formData.get("theme"), 12) || "light",
        language: str(formData.get("language"), 12) || "en",
        timezone: str(formData.get("timezone"), 60) || "Europe/Zurich",
        dateFormat: str(formData.get("dateFormat"), 30) || "dd MMM yyyy",
        landingPage: str(formData.get("landingPage"), 120) || "/admin",
        widgets,
        updatedAt: new Date(),
      },
    });
  await audit({ user: guard, action: "preferences.updated", module: "settings", recordId: guard.username });
  return ok({}, "Personal preferences saved.", ["/admin/profile", "/admin"]);
}

/* ============================================================ roles & RBAC */

export async function createRoleAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("users", "manage_users");
  if ("error" in guard) return fail(guard.error);
  if (guard.roleSlug !== "super-administrator") return fail("Only a Super Administrator can create roles.");
  const name = str(formData.get("name"), 120);
  if (!name) return fail("Role name is required.");
  const duplicateFrom = str(formData.get("duplicateFrom"), 120);
  let permissions: PermissionMap = {};
  if (duplicateFrom) {
    const source = await db.select().from(roles).where(eq(roles.slug, duplicateFrom)).limit(1);
    permissions = (source[0]?.permissions as PermissionMap) ?? {};
  }
  try {
    await db.insert(roles).values({
      name,
      slug: slugify(name),
      description: str(formData.get("description"), 400) || null,
      permissions,
      system: false,
    });
  } catch {
    return fail("A role with that name already exists.");
  }
  await audit({ user: guard, action: "role.created", module: "users", recordId: slugify(name), meta: { clonedFrom: duplicateFrom || null } });
  return ok({}, `Role ${name} created.`, ["/admin/roles"]);
}

export async function updateRolePermissionsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("users", "manage_users");
  if ("error" in guard) return fail(guard.error);
  if (guard.roleSlug !== "super-administrator") return fail("Only a Super Administrator can edit permissions.");
  const id = num(formData.get("id"));
  if (!id) return fail("Missing role id.");
  const target = await db.select().from(roles).where(eq(roles.id, id)).limit(1);
  if (!target[0]) return fail("Role not found.");
  if (target[0].slug === "super-administrator") return fail("The Super Administrator role always keeps full access.");

  const permissions: PermissionMap = {};
  for (const entry of formData.getAll("grant")) {
    const value = String(entry);
    const [module, action] = value.split("::");
    if (!module || !action) continue;
    permissions[module] = permissions[module] ?? [];
    if (!permissions[module].includes(action)) permissions[module].push(action);
  }
  await db
    .update(roles)
    .set({ permissions, name: str(formData.get("name"), 120) || target[0].name, description: str(formData.get("description"), 400) || target[0].description })
    .where(eq(roles.id, id));
  await audit({ user: guard, action: "role.permissions_changed", module: "users", recordId: target[0].slug, meta: { before: target[0].permissions, after: permissions } });
  return ok({}, `Permissions saved for ${target[0].name}.`, ["/admin/roles", "/admin/users"]);
}

export async function deleteRoleAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("users", "manage_users");
  if ("error" in guard) return;
  if (guard.roleSlug !== "super-administrator") return;
  const id = num(formData.get("id"));
  if (!id) return;
  const target = await db.select().from(roles).where(eq(roles.id, id)).limit(1);
  if (!target[0] || target[0].system) return;
  const assigned = await db.select({ count: sql<number>`count(*)::int` }).from(adminUsers).where(eq(adminUsers.roleId, id));
  if ((assigned[0]?.count ?? 0) > 0) {
    revalidatePath("/admin/roles");
    return;
  }
  await db.delete(roles).where(eq(roles.id, id));
  await audit({ user: guard, action: "role.deleted", module: "users", recordId: target[0].slug });
  revalidatePath("/admin/roles");
}

/* ============================================================ content */

export async function saveContentItemAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const id = num(formData.get("id"));
  const guard = await actionGuard("content", id ? "edit" : "create");
  if ("error" in guard) return fail(guard.error);
  const title = str(formData.get("title"), 220);
  if (!title) return fail("A title is required.");
  const type = str(formData.get("type"), 60);
  if (!type) return fail("A content type is required.");
  const values = {
    type,
    title,
    slug: str(formData.get("slug"), 220) || slugify(title),
    summary: str(formData.get("summary"), 2000) || null,
    body: str(formData.get("body"), 20000) || null,
    imageUrl: str(formData.get("imageUrl"), 600) || null,
    category: str(formData.get("category"), 80) || null,
    region: str(formData.get("region"), 80) || null,
    departmentId: num(formData.get("departmentId")),
    status: str(formData.get("status"), 24) || "draft",
    data: {},
    sortOrder: num(formData.get("sortOrder")) ?? 0,
    updatedBy: guard.username,
  };
  try {
    if (id) {
      const before = await db.select().from(contentItems).where(eq(contentItems.id, id)).limit(1);
      if (before[0]) {
        await saveRevision({ entityType: "content_item", entityId: id, entityLabel: title, data: before[0] as unknown as Record<string, unknown>, user: guard, note: "Before update" });
      }
      await db.update(contentItems).set(values).where(eq(contentItems.id, id));
      await audit({ user: guard, action: "content.updated", module: "content", recordId: id, meta: { type, title } });
    } else {
      const created = await db.insert(contentItems).values({ ...values, createdBy: guard.id, publishedAt: values.status === "published" ? new Date() : null }).returning();
      await audit({ user: guard, action: "content.created", module: "content", recordId: created[0]?.id ?? null, meta: { type, title } });
    }
  } catch (error) {
    return fail(error instanceof Error ? error.message.slice(0, 200) : "Could not save content.");
  }
  return ok({}, id ? "Content updated." : "Content created.", ["/admin/content", "/admin"]);
}

export async function submitContentForApprovalAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("approvals", "create");
  if ("error" in guard) return;
  const id = num(formData.get("id"));
  const entityType = str(formData.get("entityType"), 30);
  const title = str(formData.get("title"), 220);
  const scheduled = formData.get("scheduledAt");
  if (!id || !entityType || !title) return;
  await db.update(contentItems).set({ status: "pending_review" }).where(eq(contentItems.id, id));
  await submitForApproval({ entityType, entityId: id, title, user: { id: guard.id, username: guard.username }, publishAt: scheduled ? new Date(String(scheduled)) : null });
  await notify({ roleSlug: "content-manager", type: "approval", title: `Content submitted for approval: ${title}`, body: `Submitted by ${guard.username}.`, href: "/admin/approvals" });
  await audit({ user: guard, action: "workflow.submitted", module: "approvals", recordId: id, meta: { entityType, title } });
  revalidatePath("/admin/content");
  revalidatePath("/admin/approvals");
}

export async function bulkContentAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("content", "edit");
  if ("error" in guard) return;
  const ids = formData.getAll("selected").map((v) => Number(v)).filter((n) => Number.isFinite(n));
  const action = str(formData.get("bulkAction"), 30);
  if (ids.length === 0 || !action) return;
  for (const id of ids) {
    if (action === "publish") await db.update(contentItems).set({ status: "published", publishedAt: new Date() }).where(eq(contentItems.id, id));
    else if (action === "unpublish") await db.update(contentItems).set({ status: "draft" }).where(eq(contentItems.id, id));
    else if (action === "trash") await db.update(contentItems).set({ deletedAt: new Date() }).where(eq(contentItems.id, id));
    else if (action === "restore") await db.update(contentItems).set({ deletedAt: null }).where(eq(contentItems.id, id));
    else if (action === "submit_for_approval") {
      const target = await db.select().from(contentItems).where(eq(contentItems.id, id)).limit(1);
      if (target[0]) {
        await db.update(contentItems).set({ status: "pending_review" }).where(eq(contentItems.id, id));
        await submitForApproval({ entityType: "content_item", entityId: id, title: target[0].title, user: { id: guard.id, username: guard.username } });
        await notify({ roleSlug: "content-manager", type: "approval", title: `Content submitted for approval: ${target[0].title}`, body: `Submitted by ${guard.username}.`, href: "/admin/approvals" });
      }
    }
    else if (action === "delete") {
      if (canDelete(guard)) await db.delete(contentItems).where(eq(contentItems.id, id));
    }
  }
  await audit({ user: guard, action: `content.bulk_${action}`, module: "content", recordId: ids.join(","), meta: { count: ids.length } });
  revalidatePath("/admin/content");
}

function canDelete(user: SessionUser): boolean {
  return user.roleSlug === "super-administrator" || user.roleSlug === "administrator" || user.roleSlug === "content-manager" || user.roleSlug === "website-manager";
}

export async function saveStoryAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const id = num(formData.get("id"));
  const guard = await actionGuard("content", id ? "edit" : "create");
  if ("error" in guard) return fail(guard.error);
  const title = str(formData.get("title"), 220);
  if (!title) return fail("A title is required.");
  const publish = str(formData.get("publishMode"), 20) === "publish" && (await canPublish(guard));
  const values = {
    title,
    slug: str(formData.get("slug"), 180) || slugify(title),
    excerpt: str(formData.get("excerpt"), 1000),
    body: str(formData.get("body"), 40000),
    category: str(formData.get("category"), 80) || "Blog",
    country: str(formData.get("country"), 80) || "Global",
    imageUrl: str(formData.get("imageUrl"), 600) || "https://dashboard.susagfoundation.org/wp-content/uploads/2025/02/who-we-are-scaled.jpg",
    author: str(formData.get("author"), 120) || guard.fullName,
    featured: bool(formData.get("featured")),
    published: publish,
    publishedAt: publish ? new Date() : undefined,
  };
  try {
    if (id) {
      const before = await db.select().from(stories).where(eq(stories.id, id)).limit(1);
      if (before[0]) await saveRevision({ entityType: "story", entityId: id, entityLabel: title, data: before[0] as unknown as Record<string, unknown>, user: guard, note: "Before update" });
      await db.update(stories).set(values).where(eq(stories.id, id));
      await audit({ user: guard, action: publish ? "post.published" : "post.updated", module: "content", recordId: id, meta: { title } });
    } else {
      const created = await db.insert(stories).values(values).returning();
      await audit({ user: guard, action: publish ? "post.published" : "post.created", module: "content", recordId: created[0]?.id ?? null, meta: { title } });
      if (!publish) {
        await submitForApproval({ entityType: "story", entityId: created[0].id, title, user: { id: guard.id, username: guard.username } });
        await notify({ roleSlug: "editor", type: "approval", title: `Post submitted for review: ${title}`, href: "/admin/approvals" });
      }
    }
  } catch (error) {
    return fail(error instanceof Error ? error.message.slice(0, 200) : "Could not save the post.");
  }
  return ok({}, publish ? "Post published." : "Post saved and submitted for approval.", ["/admin/content", "/admin", "/blogs-and-articles"]);
}

async function canPublish(user: SessionUser): Promise<boolean> {
  const grant = user.permissions["content"];
  if (user.permissions["*"]?.includes("*")) return true;
  return Array.isArray(grant) && (grant.includes("publish") || grant.includes("*"));
}

export async function trashStoryAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("content", "delete");
  if ("error" in guard) return;
  const id = num(formData.get("id"));
  if (!id) return;
  await db.delete(stories).where(eq(stories.id, id));
  await audit({ user: guard, action: "post.deleted", module: "content", recordId: id });
  revalidatePath("/admin/content");
  revalidatePath("/blogs-and-articles");
}

/* ============================================================ approvals */

export async function decideWorkflowAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("approvals", "approve");
  if ("error" in guard) return;
  const id = num(formData.get("id"));
  const decision = str(formData.get("decision"), 30);
  const comment = str(formData.get("comment"), 1000);
  if (!id || !decision) return;
  const rows = await db.select().from(workflowItems).where(eq(workflowItems.id, id)).limit(1);
  const item = rows[0];
  if (!item) return;
  const status = decision === "approve" ? "approved" : decision === "reject" ? "rejected" : decision === "review" ? "under_review" : "changes_requested";
  const history = Array.isArray(item.history) ? [...(item.history as unknown[])] : [];
  history.push({ status, by: guard.username, at: new Date().toISOString(), comment });
  await db
    .update(workflowItems)
    .set({ status, comment: comment || item.comment, decisionBy: guard.id, decisionByName: guard.username, history })
    .where(eq(workflowItems.id, id));

  if (status === "approved") {
    if (item.entityType === "story") await db.update(stories).set({ published: true, publishedAt: new Date() }).where(eq(stories.id, item.entityId));
    else await db.update(contentItems).set({ status: "published", publishedAt: new Date() }).where(eq(contentItems.id, item.entityId));
  }
  if (status === "rejected" || status === "changes_requested") {
    if (item.entityType === "story") await db.update(stories).set({ published: false }).where(eq(stories.id, item.entityId));
    else await db.update(contentItems).set({ status: "draft" }).where(eq(contentItems.id, item.entityId));
    await notify({ userId: item.submittedBy, type: "approval", title: `${item.title}: ${status.replace("_", " ")}`, body: comment || undefined, href: "/admin/approvals" });
  }
  await audit({ user: guard, action: `workflow.${status}`, module: "approvals", recordId: id, meta: { entityType: item.entityType, comment } });
  revalidatePath("/admin/approvals");
  revalidatePath("/admin/content");
}

export async function scheduleWorkflowAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("approvals", "approve");
  if ("error" in guard) return;
  const id = num(formData.get("id"));
  const when = formData.get("scheduledAt");
  if (!id || !when) return;
  await db.update(workflowItems).set({ scheduledAt: new Date(String(when)) }).where(eq(workflowItems.id, id));
  await audit({ user: guard, action: "workflow.scheduled", module: "approvals", recordId: id, meta: { scheduledAt: String(when) } });
  revalidatePath("/admin/approvals");
}

/* ============================================================ settings */

export async function saveSettingsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("settings", "manage_settings");
  if ("error" in guard) return fail(guard.error);
  const key = str(formData.get("group"), 60) as SettingsKey;
  if (!key) return fail("Missing settings group.");

  const payload: Record<string, unknown> = {};
  for (const [field, value] of formData.entries()) {
    if (field === "group" || field.startsWith("$ACTION")) continue;
    const name = field.replace(/\[\]$/, "");
    if (name.endsWith("_bool")) {
      payload[name.replace("_bool", "")] = bool(value as FormDataEntryValue);
      continue;
    }
    if (name.endsWith("_num")) {
      payload[name.replace("_num", "")] = Number(value);
      continue;
    }
    if (Array.isArray(payload[name])) {
      (payload[name] as unknown[]).push(String(value));
      continue;
    }
    if (name in payload) {
      payload[name] = [payload[name], String(value)];
      continue;
    }
    payload[name] = String(value);
  }

  const before = await getSettings();
  await saveSetting(key, payload, guard.username);
  await audit({ user: guard, action: "settings.changed", module: "settings", recordId: key, meta: { before: before[key], after: payload } });
  await notify({ roleSlug: "administrator", type: "system", title: `Settings updated: ${key}`, body: `Updated by ${guard.username}.`, href: "/admin/settings" });
  revalidatePath("/admin/settings", "layout");
  revalidatePath("/", "layout");
  return ok({}, `${key} settings saved.`, ["/admin/settings", "/admin", "/"]);
}

export async function resetSettingsAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("settings", "manage_settings");
  if ("error" in guard) return;
  const key = str(formData.get("group"), 60);
  if (!key) return;
  await saveSetting(key as SettingsKey, {}, guard.username);
  await audit({ user: guard, action: "settings.reset", module: "settings", recordId: key });
  revalidatePath("/admin/settings");
  revalidatePath("/", "layout");
}

/* ============================================================ backups */

export async function createBackupAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("backups", "create");
  if ("error" in guard) return;
  const type = (str(formData.get("type"), 20) || "full") as BackupType;
  const result = await createBackup({ type, user: { id: guard.id, username: guard.username }, trigger: "manual", note: str(formData.get("note"), 400) || undefined });
  await audit({ user: guard, action: result.ok ? "backup.created" : "backup.failed", module: "backups", recordId: result.ok ? result.record.id : null, result: result.ok ? "success" : "failed", meta: { type } });
  if (result.ok) await notify({ roleSlug: "administrator", type: "backup", title: `Backup completed: ${result.record.name}`, href: "/admin/backups" });
  revalidatePath("/admin/backups");
  revalidatePath("/admin");
}

export async function verifyBackupAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("backups", "view");
  if ("error" in guard) return;
  const id = num(formData.get("id"));
  if (!id) return;
  const result = await verifyBackup(id, { id: guard.id, username: guard.username });
  await audit({ user: guard, action: "backup.verified", module: "backups", recordId: id, result: result.ok && result.valid ? "success" : "failed" });
  revalidatePath("/admin/backups");
}

export async function deleteBackupAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("backups", "delete");
  if ("error" in guard) return;
  const id = num(formData.get("id"));
  if (!id) return;
  const result = await deleteBackup(id);
  await audit({ user: guard, action: "backup.deleted", module: "backups", recordId: id, result: result.ok ? "success" : "failed" });
  revalidatePath("/admin/backups");
}

export async function restoreBackupAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("backups", "restore");
  if ("error" in guard) {
    revalidatePath("/admin/backups");
    return;
  }
  const id = num(formData.get("id"));
  const confirmation = str(formData.get("confirmation"), 20);
  if (!id) return;
  const result = await restoreBackup(id, { id: guard.id, username: guard.username }, confirmation);
  await audit({ user: guard, action: result.ok ? "backup.restored" : "backup.restore_failed", module: "backups", recordId: id, result: result.ok ? "success" : "failed", meta: result.ok ? { preRestore: result.preRestore } : { error: result.error } });
  revalidatePath("/admin/backups");
  revalidatePath("/", "layout");
}

export async function runBackupScheduleAction(): Promise<void> {
  const guard = await actionGuard("backups", "create");
  if ("error" in guard) return;
  const name = await runScheduledBackups({ id: guard.id, username: guard.username });
  await audit({ user: guard, action: name ? "backup.scheduled_run" : "backup.schedule_skipped", module: "backups", meta: { name } });
  revalidatePath("/admin/backups");
}

export async function pruneBackupsAction(): Promise<void> {
  const guard = await actionGuard("backups", "delete");
  if ("error" in guard) return;
  const removed = await pruneBackups();
  await audit({ user: guard, action: "backup.pruned", module: "backups", meta: { removed } });
  revalidatePath("/admin/backups");
}

/* ============================================================ security */

export async function toggleMaintenanceAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("system", "configure");
  if ("error" in guard) return;
  const enabled = str(formData.get("enabled"), 10) === "true";
  const config = await getSettings();
  await saveSetting("system", { ...config.system, maintenanceMode: enabled }, guard.username);
  await audit({ user: guard, action: enabled ? "maintenance.enabled" : "maintenance.disabled", module: "security" });
  revalidatePath("/admin/security");
  revalidatePath("/", "layout");
}

export async function revokeAllSessionsAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("security", "configure");
  if ("error" in guard) return;
  if (str(formData.get("confirmation"), 20) !== "REVOKE") {
    revalidatePath("/admin/security");
    return;
  }
  const result = await db.execute(sql`update admin_sessions set revoked_at = now() where revoked_at is null`);
  await audit({ user: guard, action: "security.sessions_revoked_all", module: "security", meta: { count: result.rowCount ?? 0 } });
  revalidatePath("/admin/security");
  redirect("/admin/login");
}

export async function saveSecuritySettingsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("security", "configure");
  if ("error" in guard) return fail(guard.error);
  const config = await getSettings();
  await saveSetting("security", {
    ...config.security,
    passwordPolicy: {
      minLength: Number(formData.get("minLength") ?? config.security.passwordPolicy.minLength),
      requireUpper: bool(formData.get("requireUpper")),
      requireNumber: bool(formData.get("requireNumber")),
      requireSymbol: bool(formData.get("requireSymbol")),
    },
    sessionHours: Number(formData.get("sessionHours") ?? 8),
    maxFailedAttempts: Number(formData.get("maxFailedAttempts") ?? 5),
    lockMinutes: Number(formData.get("lockMinutes") ?? 15),
    twoFactorRequired: bool(formData.get("twoFactorRequired")),
    allowNewRegistrations: bool(formData.get("allowNewRegistrations")),
  }, guard.username);
  await audit({ user: guard, action: "security.settings_changed", module: "security" });
  return ok({}, "Security settings saved.", ["/admin/security"]);
}

export async function startTwoFactorAction(): Promise<void> {
  const guard = await actionGuard("dashboard", "view");
  if ("error" in guard) return;
  await db.update(adminUsers).set({ twoFactorSecret: generateTotpSecret() }).where(eq(adminUsers.id, guard.id));
  revalidatePath("/admin/profile");
}

export async function confirmTwoFactorAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("dashboard", "view");
  if ("error" in guard) return;
  const code = str(formData.get("code"), 10);
  const rows = await db.select().from(adminUsers).where(eq(adminUsers.id, guard.id)).limit(1);
  const secret = rows[0]?.twoFactorSecret;
  if (!secret || !verifyTotp(secret, code)) {
    revalidatePath("/admin/profile");
    return;
  }
  await db.update(adminUsers).set({ twoFactorEnabled: true }).where(eq(adminUsers.id, guard.id));
  await audit({ user: guard, action: "security.2fa_enabled", module: "security" });
  revalidatePath("/admin/profile");
}

export async function disableTwoFactorAction(): Promise<void> {
  const guard = await actionGuard("dashboard", "view");
  if ("error" in guard) return;
  await db.update(adminUsers).set({ twoFactorEnabled: false, twoFactorSecret: null }).where(eq(adminUsers.id, guard.id));
  await audit({ user: guard, action: "security.2fa_disabled", module: "security" });
  revalidatePath("/admin/profile");
}

export async function changeOwnPasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("dashboard", "view");
  if ("error" in guard) return fail(guard.error);
  const current = str(formData.get("current"), 200);
  const next = str(formData.get("password"), 200);
  const rows = await db.select().from(adminUsers).where(eq(adminUsers.id, guard.id)).limit(1);
  const user = rows[0];
  if (!user || !verifyPassword(current, user.passwordHash)) return fail("Current password is incorrect.");
  const config = await getSettings();
  const issues = passwordIssues(next, config.security.passwordPolicy);
  if (issues.length > 0) return fail(`Password needs ${issues.join(", ")}.`);
  if (verifyPassword(next, user.passwordHash)) return fail("Choose a password you have not used before.");
  await db
    .update(adminUsers)
    .set({ passwordHash: hashPassword(next), mustChangePassword: false, passwordChangedAt: new Date() })
    .where(eq(adminUsers.id, guard.id));
  await audit({ user: guard, action: "security.password_changed", module: "security" });
  return ok({}, "Password updated.", ["/admin/profile"]);
}

/* ============================================================ integrations */

export async function saveIntegrationAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("integrations", "configure");
  if ("error" in guard) return fail(guard.error);
  const key = str(formData.get("key"), 80);
  if (!key) return fail("Missing integration key.");
  const rows = await db.select().from(integrations).where(eq(integrations.key, key)).limit(1);
  const existing = (rows[0]?.config ?? {}) as Record<string, unknown>;
  const next: Record<string, unknown> = { ...existing };
  for (const [field, value] of formData.entries()) {
    if (field === "key" || field.startsWith("$ACTION")) continue;
    const secretField = /secret|password|apikey|accesskey/i.test(field);
    const typed = String(value);
    if (secretField) {
      if (typed.trim() === "") continue; // never overwrite a stored secret with an empty value
      next[field] = typed;
    } else {
      next[field] = field === "port" ? Number(typed) : typed;
    }
  }
  await db
    .update(integrations)
    .set({ config: next, enabled: bool(formData.get("enabled")), status: bool(formData.get("enabled")) ? "configured" : "disabled", updatedAt: new Date() })
    .where(eq(integrations.key, key));
  await audit({ user: guard, action: "integration.updated", module: "integrations", recordId: key, meta: { enabled: bool(formData.get("enabled")) } });
  return ok({}, `${rows[0]?.name ?? key} saved. Secrets are stored write-only.`, ["/admin/integrations"]);
}

export async function testIntegrationAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("integrations", "configure");
  if ("error" in guard) return;
  const key = str(formData.get("key"), 80);
  const rows = await db.select().from(integrations).where(eq(integrations.key, key)).limit(1);
  const record = rows[0];
  if (!record) return;
  const config = record.config as Record<string, unknown>;
  let status = "not_configured";
  let detail = "";
  const required: Record<string, string[]> = {
    "google-analytics": ["measurementId"],
    "google-maps": ["apiKey"],
    smtp: ["host", "username"],
    newsletter: ["provider", "apiKey"],
    storage: ["provider", "bucket"],
    payment: ["provider", "secretKey"],
  };
  const missing = (required[key] ?? []).filter((field) => !config[field]);
  if (missing.length > 0) status = "incomplete";
  else status = "ready";
  detail = missing.length > 0 ? `Missing: ${missing.join(", ")}` : "Configuration complete. Live delivery requires the provider credentials to be active.";
  await db.update(integrations).set({ status, lastCheckedAt: new Date() }).where(eq(integrations.key, key));
  await audit({ user: guard, action: "integration.tested", module: "integrations", recordId: key, meta: { status, detail } });
  revalidatePath("/admin/integrations");
}

/* ============================================================ privacy */

export async function eraseSubjectAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("privacy", "edit");
  if ("error" in guard) return;
  const email = str(formData.get("email"), 180).toLowerCase();
  if (!email) return;
  const config = await getSettings();
  if (config.privacy.anonymiseOnErase) {
    await db.update(messages).set({ email: `erased+${Date.now()}@invalid`, name: "Erased subject", message: "[personal data erased on request]" }).where(sql`lower(${messages.email}) = ${email}`);
    await db.update(subscribers).set({ email: `erased+${Date.now()}@invalid` }).where(sql`lower(${subscribers.email}) = ${email}`);
    await db.update(stories).set({ author: "Erased subject" }).where(sql`lower(${stories.author}) = ${email}`);
  } else {
    await db.delete(messages).where(sql`lower(${messages.email}) = ${email}`);
    await db.delete(subscribers).where(sql`lower(${subscribers.email}) = ${email}`);
  }
  await audit({ user: guard, action: "privacy.erased", module: "privacy", recordId: email, meta: { mode: config.privacy.anonymiseOnErase ? "anonymise" : "delete" } });
  revalidatePath("/admin/privacy");
}

export async function unsubscribeAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("privacy", "edit");
  if ("error" in guard) return;
  const email = str(formData.get("email"), 180).toLowerCase();
  if (!email) return;
  await db.delete(subscribers).where(sql`lower(${subscribers.email}) = ${email}`);
  await audit({ user: guard, action: "privacy.unsubscribed", module: "privacy", recordId: email });
  revalidatePath("/admin/privacy");
}

export async function savePrivacySettingsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("privacy", "edit");
  if ("error" in guard) return fail(guard.error);
  const config = await getSettings();
  await saveSetting("privacy", { ...config.privacy, cookieConsent: bool(formData.get("cookieConsent")), cookieMessage: str(formData.get("cookieMessage"), 400), dataRetentionMonths: Number(formData.get("dataRetentionMonths") ?? 24), anonymiseOnErase: bool(formData.get("anonymiseOnErase")) }, guard.username);
  await audit({ user: guard, action: "privacy.settings_changed", module: "privacy" });
  return ok({}, "Privacy settings saved.", ["/admin/privacy"]);
}

/* ============================================================ messages & misc */

export async function markMessageHandledAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("content", "edit");
  if ("error" in guard) return;
  const id = num(formData.get("id"));
  if (!id) return;
  await db.update(messages).set({ handled: true }).where(eq(messages.id, id));
  await audit({ user: guard, action: "message.handled", module: "content", recordId: id });
  revalidatePath("/admin/content");
}

export async function deleteMessageAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("content", "delete");
  if ("error" in guard) return;
  const id = num(formData.get("id"));
  if (!id) return;
  await db.delete(messages).where(eq(messages.id, id));
  await audit({ user: guard, action: "message.deleted", module: "content", recordId: id });
  revalidatePath("/admin/content");
}

/* ============================================================ notifications */

export async function markNotificationAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("dashboard", "view");
  if ("error" in guard) return;
  const id = num(formData.get("id"));
  if (id) await db.update(notifications).set({ read: true }).where(eq(notifications.id, id));
  revalidatePath("/admin/notifications");
  revalidatePath("/admin", "layout");
}

export async function markAllNotificationsAction(): Promise<void> {
  const guard = await actionGuard("dashboard", "view");
  if ("error" in guard) return;
  await db.update(notifications).set({ read: true }).where(sql`(${notifications.userId} = ${guard.id} or ${notifications.userId} is null)`);
  revalidatePath("/admin/notifications");
  revalidatePath("/admin", "layout");
}

export async function deleteNotificationAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("dashboard", "view");
  if ("error" in guard) return;
  const id = num(formData.get("id"));
  if (id) await db.delete(notifications).where(eq(notifications.id, id));
  revalidatePath("/admin/notifications");
  revalidatePath("/admin", "layout");
}

/* ============================================================ system */

export async function runMaintenanceAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("system", "configure");
  if ("error" in guard) return;
  const task = str(formData.get("task"), 40);
  const result = await runMaintenanceTask(task);
  await audit({ user: guard, action: `system.${task}`, module: "system", result: result.ok ? "success" : "failed", meta: { message: result.message } });
  revalidatePath("/admin/system");
}

/* ============================================================ import */

export async function importDataAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("settings", "import");
  if ("error" in guard) return fail(guard.error);
  const kind = str(formData.get("kind"), 40);
  const policy = str(formData.get("conflictPolicy"), 20) || "skip";
  const file = formData.get("file");
  let text = "";
  if (file && typeof file === "object" && "text" in file) text = await (file as File).text();
  if (!text) text = str(formData.get("payload"), 2000000);
  if (!text) return fail("Choose a JSON/CSV file or paste the payload.");

  let rows: Record<string, unknown>[] = [];
  try {
    if (text.trim().startsWith("[") || text.trim().startsWith("{")) {
      const parsed = JSON.parse(text) as unknown;
      rows = Array.isArray(parsed) ? (parsed as Record<string, unknown>[]) : [parsed as Record<string, unknown>];
    } else {
      const lines = text.trim().split(/\r?\n/).filter(Boolean);
      const headers = lines[0].split(",").map((h) => h.trim());
      rows = lines.slice(1).map((line) => {
        const cells = line.split(",");
        return Object.fromEntries(headers.map((h, i) => [h, cells[i] ?? ""]));
      });
    }
  } catch {
    return fail("Could not parse the payload as JSON or CSV.");
  }
  if (rows.length === 0) return fail("Nothing to import.");

  let created = 0;
  let updated = 0;
  let skipped = 0;
  const errors: string[] = [];

  try {
    if (kind === "content") {
      for (const row of rows) {
        const title = String(row.title ?? "").slice(0, 220);
        if (!title) { skipped += 1; continue; }
        const slug = String(row.slug ?? slugify(title));
        const existing = await db.select().from(contentItems).where(eq(contentItems.slug, slug)).limit(1);
        if (existing[0]) {
          if (policy === "overwrite") { await db.update(contentItems).set({ title, summary: String(row.summary ?? ""), body: String(row.body ?? "") }).where(eq(contentItems.id, existing[0].id)); updated += 1; }
          else skipped += 1;
        } else {
          await db.insert(contentItems).values({ type: String(row.type ?? "project"), title, slug, summary: String(row.summary ?? ""), body: String(row.body ?? ""), status: "published", createdBy: guard.id });
          created += 1;
        }
      }
    } else if (kind === "subscribers") {
      for (const row of rows) {
        const email = String(row.email ?? "").trim().toLowerCase().slice(0, 180);
        if (!email.includes("@")) { skipped += 1; continue; }
        const inserted = await db.insert(subscribers).values({ email, source: "import" }).onConflictDoNothing({ target: subscribers.email }).returning();
        if (inserted.length > 0) created += 1;
        else if (policy === "overwrite") { updated += 1; } else skipped += 1;
      }
    } else {
      return fail("Unsupported import kind. Use content or subscribers.");
    }
  } catch (error) {
    errors.push(error instanceof Error ? error.message.slice(0, 200) : "Import failed");
  }

  await db.insert(importJobs).values({ kind, total: rows.length, created, updated, skipped, errors, conflictPolicy: policy, userId: guard.id, username: guard.username });
  await audit({ user: guard, action: "data.imported", module: "settings", meta: { kind, rows: rows.length, created, updated, skipped } });
  return ok({}, `Import finished: ${created} created, ${updated} updated, ${skipped} skipped.`, ["/admin/import-export"]);
}

export async function ensureBootstrapAction(): Promise<void> {
  await ensureBootstrap();
  revalidatePath("/admin", "layout");
}

export async function refreshScheduledWorkAction(): Promise<void> {
  const guard = await actionGuard("approvals", "view");
  if ("error" in guard) return;
  const published = await applyScheduledPublishing({ id: guard.id, username: guard.username });
  const backupName = await runScheduledBackups({ id: guard.id, username: guard.username });
  await audit({ user: guard, action: "system.scheduled_tasks_run", module: "system", meta: { published, backupName } });
  revalidatePath("/admin/approvals");
  revalidatePath("/admin/backups");
  revalidatePath("/admin");
}

export async function requireSuperOnly(): Promise<void> {
  const guard = await actionGuard("users", "manage_users");
  if ("error" in guard) return;
  if (guard.roleSlug !== "super-administrator") return;
  void DEFAULT_ROLES;
}

/* ==================================================== WordPress-style dashboard */

/**
 * "Screen Options" → tick which dashboard boxes are shown.
 *
 * Deliberately writes only the `widgets` column: reusing savePreferencesAction
 * here would reset theme, language, timezone and date format to their defaults.
 */
export async function saveDashboardWidgetsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("dashboard", "view");
  if ("error" in guard) return fail(guard.error);
  const widgets = formData.getAll("widgets").map(String).slice(0, 20);
  const existing = await db.select().from(userPrefs).where(eq(userPrefs.userId, guard.id)).limit(1);
  if (existing[0]) {
    await db.update(userPrefs).set({ widgets, updatedAt: new Date() }).where(eq(userPrefs.userId, guard.id));
  } else {
    await db.insert(userPrefs).values({ userId: guard.id, widgets, updatedAt: new Date() });
  }
  return ok({}, "Screen options saved.", ["/admin"]);
}

/** The dashboard "Quick Draft" box — saves the post as a draft for review. */
export async function quickDraftAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("content", "create");
  if ("error" in guard) return fail(guard.error);
  const title = str(formData.get("title"), 220);
  const body = str(formData.get("body"), 40000);
  if (!title && !body) return fail("Enter a title or some content for the draft.");
  try {
    const created = await db
      .insert(stories)
      .values({
        title: title || "Untitled draft",
        slug: slugify(title || "draft").slice(0, 150) + "-" + Date.now().toString(36),
        excerpt: "",
        body,
        category: str(formData.get("category"), 80) || "Blog",
        country: str(formData.get("country"), 80) || "Global",
        imageUrl: "https://dashboard.susagfoundation.org/wp-content/uploads/2025/02/who-we-are-scaled.jpg",
        author: guard.fullName,
        featured: false,
        published: false,
      })
      .returning();
    const id = created[0]?.id ?? null;
    if (id) await submitForApproval({ entityType: "story", entityId: id, title: title || "Untitled draft", user: { id: guard.id, username: guard.username } });
    await audit({ user: guard, action: "post.drafted", module: "content", recordId: id, meta: { title } });
  } catch (error) {
    return fail(error instanceof Error ? error.message.slice(0, 200) : "Could not save the draft.");
  }
  return ok({}, "Draft saved. It is waiting for review under Content → All Posts.", ["/admin", "/admin/content"]);
}

/** WordPress-style "Bulk actions" on the Posts list table. */
export async function bulkStoriesAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("content", "edit");
  if ("error" in guard) return;
  const ids = formData.getAll("selected").map((v) => Number(v)).filter((n) => Number.isFinite(n));
  const action = str(formData.get("bulkAction"), 30);
  if (ids.length === 0 || !action) return;
  for (const id of ids) {
    if (action === "publish") {
      if (await canPublish(guard)) await db.update(stories).set({ published: true, publishedAt: new Date() }).where(eq(stories.id, id));
    } else if (action === "unpublish") {
      await db.update(stories).set({ published: false }).where(eq(stories.id, id));
    } else if (action === "delete") {
      if (canDelete(guard)) await db.delete(stories).where(eq(stories.id, id));
    }
  }
  await audit({ user: guard, action: `post.bulk_${action}`, module: "content", recordId: ids.join(","), meta: { count: ids.length } });
  revalidatePath("/admin/content");
  revalidatePath("/blogs-and-articles");
}

/* ============================================================ settings */

/**
 * Saves one settings group from the settings screen.
 *
 * The old handler read whatever the form happened to contain. This one walks
 * the group's declared fields instead, so an unticked checkbox is stored as
 * `false` rather than silently left alone, numbers are numbers, and anything
 * not on the list is ignored.
 */
export async function saveSettingsGroupAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("settings", "manage_settings");
  if ("error" in guard) return fail(guard.error);

  const groupKey = str(formData.get("group"), 60) as SettingsKey;
  const { ALL_SETTING_GROUPS } = await import("@/lib/admin/settings-schema");
  const schema = ALL_SETTING_GROUPS.find((g) => g.group === groupKey);
  if (!schema) return fail("Unknown settings group.");

  const current = ((await getSetting(groupKey)) ?? {}) as unknown as Record<string, unknown>;
  const next: Record<string, unknown> = { ...current };

  for (const field of schema.fields) {
    const name = field.key;
    if (field.type === "toggle") {
      next[name] = formData.get(`${name}_bool`) === "on";
      continue;
    }
    const raw = formData.get(name);
    if (raw === null) continue;
    const value = String(raw).trim();
    if (field.type === "number") {
      const parsed = Number(value);
      if (value === "") continue;
      if (Number.isNaN(parsed)) return fail(`${field.label} must be a number.`);
      if (field.min !== undefined && parsed < field.min) return fail(`${field.label} must be at least ${field.min}.`);
      if (field.max !== undefined && parsed > field.max) return fail(`${field.label} must be no more than ${field.max}.`);
      next[name] = parsed;
      continue;
    }
    next[name] = value.slice(0, 4000);
  }

  // Switching maintenance on or off must reach visitors immediately.
  if (groupKey === "maintenance") {
    const enabled = Boolean(next.enabled);
    await saveSetting("system", { ...(await getSetting("system")), maintenanceMode: enabled }, guard.username);
    await saveSetting("maintenance", next as never, guard.username);
    await audit({
      user: guard,
      action: enabled ? "maintenance.enabled" : "maintenance.disabled",
      module: "system",
      meta: { title: next.title, autoDisableAt: next.autoDisableAt },
    });
    await notify({
      roleSlug: "administrator",
      type: "system",
      title: enabled ? "Maintenance mode switched ON" : "Maintenance mode switched OFF",
      body: `${guard.username} ${enabled ? "took the website offline for visitors" : "brought the website back online"}.`,
      href: "/admin/settings?tab=maintenance",
    });
    revalidatePath("/admin/settings", "layout");
    revalidatePath("/admin/security");
    revalidatePath("/", "layout");
    revalidatePath("/admin");
    return ok(
      {},
      enabled
        ? "Maintenance mode is ON. Visitors see the maintenance screen from the very next page load — you are still seeing the real website because you are signed in."
        : "Maintenance mode is OFF. The website is open to visitors again.",
      ["/", "/admin/settings"],
    );
  }

  const before = (await getSetting(groupKey)) as unknown as Record<string, unknown>;
  await saveSetting(groupKey, next as never, guard.username);
  await audit({ user: guard, action: "settings.changed", module: "settings", recordId: groupKey, meta: { before, after: next } });
  revalidatePath("/admin/settings", "layout");
  revalidatePath("/", "layout");
  return ok({}, `${schema.title} saved.`, ["/admin/settings"]);
}

/** Puts a single field, or a whole group, back to the value it shipped with. */
export async function resetSettingsFieldAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("settings", "manage_settings");
  if ("error" in guard) return fail(guard.error);

  const groupKey = str(formData.get("group"), 60) as SettingsKey;
  const fieldKey = str(formData.get("field"), 80);
  if (!groupKey || !(groupKey in DEFAULT_SETTINGS)) return fail("Unknown settings group.");

  if (!fieldKey) {
    await saveSetting(groupKey, {} as never, guard.username);
    if (groupKey === "maintenance") {
      await saveSetting("system", { ...(await getSetting("system")), maintenanceMode: false }, guard.username);
    }
    await audit({ user: guard, action: "settings.reset", module: "settings", recordId: groupKey });
    revalidatePath("/admin/settings", "layout");
    revalidatePath("/", "layout");
    return ok({}, "This group is back to the values it shipped with.", ["/admin/settings"]);
  }

  const current = ((await getSetting(groupKey)) ?? {}) as unknown as Record<string, unknown>;
  const defaults = DEFAULT_SETTINGS[groupKey] as unknown as Record<string, unknown>;
  const next = { ...current, [fieldKey]: defaults[fieldKey] };
  await saveSetting(groupKey, next as never, guard.username);
  await audit({ user: guard, action: "settings.field_reset", module: "settings", recordId: `${groupKey}.${fieldKey}` });
  revalidatePath("/admin/settings", "layout");
  revalidatePath("/", "layout");
  return ok({}, "That setting is back to its original value.", ["/admin/settings"]);
}

/** One-click switch used by the banner at the top of the settings screen. */
export async function quickMaintenanceAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("system", "configure");
  if ("error" in guard) return fail(guard.error);
  const enabled = str(formData.get("enabled"), 10) === "true";

  const current = ((await getSetting("maintenance")) ?? {}) as unknown as Record<string, unknown>;
  await saveSetting("maintenance", { ...current, enabled } as never, guard.username);
  await saveSetting("system", { ...(await getSetting("system")), maintenanceMode: enabled }, guard.username);
  await audit({ user: guard, action: enabled ? "maintenance.enabled" : "maintenance.disabled", module: "system" });
  await notify({
    roleSlug: "administrator",
    type: "system",
    title: enabled ? "Maintenance mode switched ON" : "Maintenance mode switched OFF",
    body: `${guard.username} used the quick switch.`,
    href: "/admin/settings?tab=maintenance",
  });
  revalidatePath("/", "layout");
  revalidatePath("/admin/settings", "layout");
  revalidatePath("/admin/security");
  revalidatePath("/admin");
  return ok(
    {},
    enabled ? "Maintenance mode is now ON for visitors." : "Maintenance mode is now OFF — the website is live again.",
    ["/", "/admin/settings"],
  );
}

/** Imports a settings file produced by the Export button. */
export async function importSettingsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("settings", "manage_settings");
  if ("error" in guard) return fail(guard.error);

  const raw = str(formData.get("payload"), 400000);
  if (!raw) return fail("Choose a settings file first.");

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return fail("That file is not valid JSON.");
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return fail("That file does not look like an settings export.");

  const skipMaintenance = formData.get("skipMaintenance") === "on";
  let applied = 0;
  for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
    if (!(key in DEFAULT_SETTINGS)) continue;
    if (!value || typeof value !== "object" || Array.isArray(value)) continue;
    if (skipMaintenance && (key === "maintenance" || key === "system")) continue;
    await saveSetting(key as SettingsKey, value as never, guard.username);
    applied += 1;
  }
  if (applied === 0) return fail("No settings in that file matched anything on this website.");

  await audit({ user: guard, action: "settings.imported", module: "settings", meta: { applied } });
  revalidatePath("/", "layout");
  revalidatePath("/admin/settings", "layout");
  return ok({}, `${applied} setting group${applied === 1 ? "" : "s"} imported.`, ["/", "/admin/settings"]);
}
