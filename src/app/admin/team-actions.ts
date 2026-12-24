"use server";

import { revalidatePath } from "next/cache";
import { and, eq, inArray, isNull } from "drizzle-orm";
import { db } from "@/db";
import { contentItems } from "@/db/schema";
import { actionGuard, audit } from "@/lib/admin/auth";
import { nextTeamSortOrder, seedTeamFromReference } from "@/lib/admin/team";
import { slugify } from "@/lib/auth";

export type ActionState = { error?: string; success?: string };

const str = (v: FormDataEntryValue | null, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const num = (v: FormDataEntryValue | null) => (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v)) ? Number(v) : null);
const bool = (v: FormDataEntryValue | null) => v === "on" || v === "true" || v === "1";

const PATHS = ["/admin/team", "/about-us/our-leadership", "/"];

function ok(message: string): ActionState {
  PATHS.forEach((p) => revalidatePath(p));
  return { success: message };
}
function fail(message: string): ActionState {
  return { error: message };
}

/** Create or update one team member. */
export async function saveTeamMemberAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("content", "edit");
  if ("error" in guard) return fail(guard.error);

  const id = num(formData.get("id"));
  const name = str(formData.get("name"), 220);
  if (!name) return fail("Give the person a name.");

  const role = str(formData.get("role"), 220);
  const bio = str(formData.get("bio"), 8000);
  const image = str(formData.get("image"), 2000);
  const country = str(formData.get("country"), 80);
  const group = str(formData.get("group"), 120);
  const email = str(formData.get("email"), 180);
  const linkedin = str(formData.get("linkedin"), 400);
  const featured = bool(formData.get("featured"));
  const enabled = bool(formData.get("enabled"));
  const sortOrder = num(formData.get("sortOrder"));
  const rawSlug = str(formData.get("slug"), 220);

  const data = { role, group, email, linkedin, featured, enabled, image };
  const slug = slugify(rawSlug || name) || `member-${Date.now().toString(36)}`;

  if (id) {
    const existing = await db.select().from(contentItems).where(eq(contentItems.id, id)).limit(1);
    if (!existing[0] || existing[0].type !== "team") return fail("That person no longer exists.");
    await db
      .update(contentItems)
      .set({
        title: name,
        slug,
        summary: role,
        body: bio,
        imageUrl: image,
        region: country,
        status: enabled ? "published" : "draft",
        data,
        ...(sortOrder === null ? {} : { sortOrder }),
        updatedBy: guard.username,
      })
      .where(eq(contentItems.id, id));
    await audit({ user: guard, action: "team.updated", module: "content", recordId: id, meta: { name, role, enabled } });
    return ok(`${name} saved.`);
  }

  const createGuard = await actionGuard("content", "create");
  if ("error" in createGuard) return fail(createGuard.error);

  const order = sortOrder ?? (await nextTeamSortOrder());
  const [row] = await db
    .insert(contentItems)
    .values({
      type: "team",
      title: name,
      slug,
      summary: role,
      body: bio,
      imageUrl: image,
      region: country,
      status: enabled ? "published" : "draft",
      data,
      sortOrder: order,
      createdBy: guard.id,
      updatedBy: guard.username,
      publishedAt: new Date(),
    })
    .returning();

  await audit({ user: guard, action: "team.created", module: "content", recordId: row?.id, meta: { name, role } });
  return ok(`${name} added to the team.`);
}

export async function deleteTeamMemberAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("content", "delete");
  if ("error" in guard) return;
  const id = num(formData.get("id"));
  if (!id) return;
  await db.update(contentItems).set({ deletedAt: new Date() }).where(eq(contentItems.id, id));
  await audit({ user: guard, action: "team.deleted", module: "content", recordId: id });
  PATHS.forEach((p) => revalidatePath(p));
}

export async function toggleTeamMemberAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("content", "edit");
  if ("error" in guard) return;
  const id = num(formData.get("id"));
  if (!id) return;
  const rows = await db.select().from(contentItems).where(eq(contentItems.id, id)).limit(1);
  const row = rows[0];
  if (!row) return;
  const data = (row.data ?? {}) as Record<string, unknown>;
  const enabled = data.enabled === false;
  await db
    .update(contentItems)
    .set({ status: enabled ? "published" : "draft", data: { ...data, enabled }, updatedBy: guard.username })
    .where(eq(contentItems.id, id));
  await audit({ user: guard, action: enabled ? "team.shown" : "team.hidden", module: "content", recordId: id });
  PATHS.forEach((p) => revalidatePath(p));
}

export async function featureTeamMemberAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("content", "edit");
  if ("error" in guard) return;
  const id = num(formData.get("id"));
  if (!id) return;
  const rows = await db.select().from(contentItems).where(eq(contentItems.id, id)).limit(1);
  const row = rows[0];
  if (!row) return;
  const data = (row.data ?? {}) as Record<string, unknown>;
  await db
    .update(contentItems)
    .set({ data: { ...data, featured: !data.featured }, updatedBy: guard.username })
    .where(eq(contentItems.id, id));
  await audit({ user: guard, action: "team.featured_toggled", module: "content", recordId: id });
  PATHS.forEach((p) => revalidatePath(p));
}

/** Move a person up or down in the displayed order. */
export async function moveTeamMemberAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("content", "edit");
  if ("error" in guard) return;
  const id = num(formData.get("id"));
  const direction = str(formData.get("direction"), 10);
  if (!id || !direction) return;

  const rows = await db
    .select()
    .from(contentItems)
    .where(and(eq(contentItems.type, "team"), isNull(contentItems.deletedAt)))
    .orderBy(contentItems.sortOrder, contentItems.id);

  const index = rows.findIndex((r) => r.id === id);
  if (index < 0) return;

  // Normalise the order first so a move is always well defined.
  const ordered = rows.map((r, i) => ({ id: r.id, order: r.sortOrder === i ? r.sortOrder : i }));
  ordered.forEach((entry, i) => {
    entry.order = i;
  });

  if (direction === "up" && index > 0) {
    [ordered[index - 1].order, ordered[index].order] = [ordered[index].order, ordered[index - 1].order];
  } else if (direction === "down" && index < ordered.length - 1) {
    [ordered[index + 1].order, ordered[index].order] = [ordered[index].order, ordered[index + 1].order];
  } else {
    return;
  }

  for (const entry of ordered) {
    await db.update(contentItems).set({ sortOrder: entry.order }).where(eq(contentItems.id, entry.id));
  }
  await audit({ user: guard, action: `team.moved_${direction}`, module: "content", recordId: id });
  PATHS.forEach((p) => revalidatePath(p));
}

export async function bulkTeamAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("content", "edit");
  if ("error" in guard) return;
  const ids = formData.getAll("selected").map((v) => Number(v)).filter((n) => Number.isFinite(n));
  const action = str(formData.get("bulkAction"), 20);
  if (ids.length === 0 || !action) return;

  if (action === "delete") {
    const deleteGuard = await actionGuard("content", "delete");
    if (!("error" in deleteGuard)) await db.update(contentItems).set({ deletedAt: new Date() }).where(inArray(contentItems.id, ids));
  } else if (action === "show" || action === "hide") {
    const rows = await db.select().from(contentItems).where(inArray(contentItems.id, ids));
    for (const row of rows) {
      const data = (row.data ?? {}) as Record<string, unknown>;
      await db
        .update(contentItems)
        .set({ status: action === "show" ? "published" : "draft", data: { ...data, enabled: action === "show" } })
        .where(eq(contentItems.id, row.id));
    }
  }
  await audit({ user: guard, action: `team.bulk_${action}`, module: "content", recordId: ids.join(","), meta: { count: ids.length } });
  PATHS.forEach((p) => revalidatePath(p));
}

/** Copies the leadership that ships with the site into the database. */
export async function importTeamAction(): Promise<ActionState> {
  const guard = await actionGuard("content", "create");
  if ("error" in guard) return fail(guard.error);
  const created = await seedTeamFromReference(guard.username);
  await audit({ user: guard, action: "team.imported", module: "content", meta: { created } });
  if (created === 0) return ok("The team already has members — nothing was imported.");
  return ok(`${created} people imported from the current website. You can now edit each of them.`);
}
