import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { adminUsers, departments, integrations, roles, settings } from "@/db/schema";
import { DEFAULT_ROLES } from "@/lib/admin/rbac";
import { hashPassword } from "@/lib/admin/auth";
import { DEFAULT_SETTINGS } from "@/lib/admin/settings";

const MARKER = "__bootstrap_v1__";
let running: Promise<void> | null = null;

const DEFAULT_DEPARTMENTS = ["Global Coordination", "Communications", "Programmes", "Finance", "Human Resources", "Fundraising"];

const DEFAULT_INTEGRATIONS = [
  { key: "google-analytics", name: "Google Analytics 4", config: { measurementId: "", apiSecret: "" } },
  { key: "google-maps", name: "Google Maps", config: { apiKey: "", query: "" } },
  { key: "smtp", name: "SMTP Email", config: { host: "", port: 587, username: "", password: "", secure: true } },
  { key: "newsletter", name: "Newsletter Provider", config: { provider: "", apiKey: "", listId: "" } },
  { key: "storage", name: "Cloud Storage", config: { provider: "", bucket: "", accessKey: "", secretKey: "", region: "" } },
  { key: "payment", name: "Payment Gateway", config: { provider: "", publicKey: "", secretKey: "" } },
];

async function run(): Promise<void> {
  const marker = await db.select().from(settings).where(eq(settings.key, MARKER)).limit(1);
  if (marker.length > 0) return;

  // Roles (insert missing, never overwrite edits made by an administrator)
  for (const role of DEFAULT_ROLES) {
    await db
      .insert(roles)
      .values({ name: role.name, slug: role.slug, description: role.description, permissions: role.permissions, system: role.system ?? false })
      .onConflictDoNothing({ target: roles.slug });
  }

  // Departments
  for (const name of DEFAULT_DEPARTMENTS) {
    await db.insert(departments).values({ name }).onConflictDoNothing({ target: departments.name });
  }

  // Integration registry
  for (const integration of DEFAULT_INTEGRATIONS) {
    await db
      .insert(integrations)
      .values({ key: integration.key, name: integration.name, config: integration.config })
      .onConflictDoNothing({ target: integrations.key });
  }

  // Super administrator. The password is the pre-existing portal password so the
  // existing admin login keeps working after this upgrade.
  const superRole = await db.select().from(roles).where(eq(roles.slug, "super-administrator")).limit(1);
  const existing = await db.select({ id: adminUsers.id }).from(adminUsers).limit(1);
  if (superRole[0] && existing.length === 0) {
    const username = process.env.ADMIN_USERNAME ?? "saf-admin";
    const password = process.env.ADMIN_PASSWORD ?? "saf-admin-2026";
    await db
      .insert(adminUsers)
      .values({
        fullName: "SAF Super Administrator",
        username,
        email: process.env.ADMIN_EMAIL ?? "admin@susagfoundation.org",
        passwordHash: hashPassword(password),
        roleId: superRole[0].id,
        jobTitle: "Super Administrator",
        status: "active",
        passwordChangedAt: new Date(),
      })
      .onConflictDoNothing({ target: adminUsers.username });
  }

  // Seed default settings only where no value exists yet.
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    await db.insert(settings).values({ key, value, updatedBy: "system" }).onConflictDoNothing({ target: settings.key });
  }

  await db.insert(settings).values({ key: MARKER, value: { at: new Date().toISOString() }, updatedBy: "system" }).onConflictDoNothing({ target: settings.key });
}

/** Idempotent bootstrap — safe to call on every admin request. */
export function ensureBootstrap(): Promise<void> {
  if (!running) {
    running = run().catch((error) => {
      console.error("ensureBootstrap failed", error);
      running = null;
    });
  }
  return running;
}

export async function superAdminCount(): Promise<number> {
  const rows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(adminUsers)
    .innerJoin(roles, eq(roles.id, adminUsers.roleId))
    .where(eq(roles.slug, "super-administrator"));
  return rows[0]?.count ?? 0;
}
