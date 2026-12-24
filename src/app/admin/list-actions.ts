"use server";

import { revalidatePath } from "next/cache";
import { and, eq, inArray, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { contentItems } from "@/db/schema";
import { actionGuard, audit } from "@/lib/admin/auth";
import { slugify } from "@/lib/auth";
import { PHOTO_ALBUMS, PROJECTS, PUBLICATIONS, TENDERS, PARTNERS } from "@/content/extra";
import { restoreOriginalList } from "@/lib/admin/materialise";
import type { ListKind } from "@/lib/admin/site-lists";

export type ActionState = { error?: string; success?: string };

const str = (v: FormDataEntryValue | null, max = 8000) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const num = (v: FormDataEntryValue | null) => (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v)) ? Number(v) : null);
const bool = (v: FormDataEntryValue | null) => v === "on" || v === "true" || v === "1";

/** Where each kind of list shows up on the public website. */
const PUBLIC_PATHS: Record<ListKind, string[]> = {
  project: ["/projects-and-programs", "/bangladesh/projects-and-programs", "/kenya/projects-and-programs", "/our-work"],
  document: ["/reports-and-publications", "/our-impact"],
  tender: ["/eoi-and-tender", "/get-involved"],
  album: ["/photo-gallery"],
  partner: ["/donors-and-partners", "/donors-and-partners", "/"],
};
const ADMIN_PATHS: Record<ListKind, string[]> = {
  project: ["/admin/projects"],
  document: ["/admin/reports"],
  tender: ["/admin/tenders"],
  album: ["/admin/gallery"],
  partner: ["/admin/partners"],
};

function refresh(kind: ListKind) {
  [...PUBLIC_PATHS[kind], ...ADMIN_PATHS[kind]].forEach((path) => revalidatePath(path));
  revalidatePath("/admin");
}

function ok(kind: ListKind, message: string): ActionState {
  refresh(kind);
  return { success: message };
}
function fail(message: string): ActionState {
  return { error: message };
}

function readKind(value: FormDataEntryValue | null): ListKind | null {
  const kind = String(value || "");
  return kind === "project" || kind === "document" || kind === "tender" || kind === "album" || kind === "partner" ? kind : null;
}

async function nextOrder(kind: ListKind): Promise<number> {
  const rows = await db
    .select({ max: sql<number>`coalesce(max(${contentItems.sortOrder}), -1)::int` })
    .from(contentItems)
    .where(and(eq(contentItems.type, kind), isNull(contentItems.deletedAt)));
  return Number(rows[0]?.max ?? -1) + 1;
}

/** Create or update one entry of a list (project, publication, tender or album). */
export async function saveListItemAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("content", "edit");
  if ("error" in guard) return fail(guard.error);

  const kind = readKind(formData.get("kind"));
  if (!kind) return fail("Unknown list.");

  const id = num(formData.get("id"));
  const title = str(formData.get("title"), 400);
  if (!title) return fail("Give it a title first.");

  const summary = str(formData.get("summary"), 4000);
  const body = str(formData.get("body"), 20000);
  const image = str(formData.get("image"), 2000);
  const category = str(formData.get("category"), 120);
  const region = str(formData.get("region"), 120);
  const url = str(formData.get("url"), 2000);
  const date = str(formData.get("date"), 120);
  const closing = str(formData.get("closing"), 120);
  const href = str(formData.get("href"), 600);
  const status = str(formData.get("status"), 60);
  const enabled = bool(formData.get("enabled"));
  const sortOrder = num(formData.get("sortOrder"));
  const imagesRaw = str(formData.get("images"), 20000);
  const images = imagesRaw
    .split(/[\n,]/)
    .map((line) => line.trim())
    .filter((line) => /^https?:\/\//i.test(line) || line.startsWith("/"));

  const data: Record<string, unknown> = { enabled, url, date, issued: date, closing, href, status, images, count: images.length };
  const slug = slugify(title).slice(0, 220) || `${kind}-${Date.now().toString(36)}`;

  if (id) {
    const existing = await db.select().from(contentItems).where(eq(contentItems.id, id)).limit(1);
    if (!existing[0] || existing[0].type !== kind) return fail("That entry no longer exists.");
    await db
      .update(contentItems)
      .set({
        title,
        slug,
        summary,
        body,
        imageUrl: image,
        category,
        region,
        status: enabled ? "published" : "draft",
        data,
        ...(sortOrder === null ? {} : { sortOrder }),
        updatedBy: guard.username,
      })
      .where(eq(contentItems.id, id));
    await audit({ user: guard, action: `${kind}.updated`, module: "content", recordId: id, meta: { title } });
    return ok(kind, `“${title}” saved.`);
  }

  const createGuard = await actionGuard("content", "create");
  if ("error" in createGuard) return fail(createGuard.error);

  const [row] = await db
    .insert(contentItems)
    .values({
      type: kind,
      title,
      slug,
      summary,
      body,
      imageUrl: image,
      category,
      region,
      status: enabled ? "published" : "draft",
      data,
      sortOrder: sortOrder ?? (await nextOrder(kind)),
      createdBy: guard.id,
      updatedBy: guard.username,
      publishedAt: new Date(),
    })
    .returning();
  await audit({ user: guard, action: `${kind}.created`, module: "content", recordId: row?.id, meta: { title } });
  return ok(kind, `“${title}” added.`);
}

export async function deleteListItemAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("content", "delete");
  if ("error" in guard) return;
  const kind = readKind(formData.get("kind"));
  const id = num(formData.get("id"));
  if (!kind || !id) return;
  await db.update(contentItems).set({ deletedAt: new Date() }).where(eq(contentItems.id, id));
  await audit({ user: guard, action: `${kind}.deleted`, module: "content", recordId: id });
  refresh(kind);
}

export async function toggleListItemAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("content", "edit");
  if ("error" in guard) return;
  const kind = readKind(formData.get("kind"));
  const id = num(formData.get("id"));
  if (!kind || !id) return;
  const rows = await db.select().from(contentItems).where(eq(contentItems.id, id)).limit(1);
  const row = rows[0];
  if (!row) return;
  const data = (row.data ?? {}) as Record<string, unknown>;
  const enabled = data.enabled === false;
  await db
    .update(contentItems)
    .set({ status: enabled ? "published" : "draft", data: { ...data, enabled } })
    .where(eq(contentItems.id, id));
  await audit({ user: guard, action: enabled ? `${kind}.shown` : `${kind}.hidden`, module: "content", recordId: id });
  refresh(kind);
}

export async function moveListItemAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("content", "edit");
  if ("error" in guard) return;
  const kind = readKind(formData.get("kind"));
  const id = num(formData.get("id"));
  const direction = str(formData.get("direction"), 10);
  if (!kind || !id || !direction) return;

  const rows = await db
    .select()
    .from(contentItems)
    .where(and(eq(contentItems.type, kind), isNull(contentItems.deletedAt)))
    .orderBy(contentItems.sortOrder, contentItems.id);
  const index = rows.findIndex((r) => r.id === id);
  if (index < 0) return;
  const ordered = rows.map((r, i) => ({ id: r.id, order: i }));
  if (direction === "up" && index > 0) [ordered[index - 1].order, ordered[index].order] = [ordered[index].order, ordered[index - 1].order];
  else if (direction === "down" && index < ordered.length - 1) [ordered[index + 1].order, ordered[index].order] = [ordered[index].order, ordered[index + 1].order];
  else return;
  for (const entry of ordered) await db.update(contentItems).set({ sortOrder: entry.order }).where(eq(contentItems.id, entry.id));
  await audit({ user: guard, action: `${kind}.moved_${direction}`, module: "content", recordId: id });
  refresh(kind);
}

export async function bulkListAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("content", "edit");
  if ("error" in guard) return;
  const kind = readKind(formData.get("kind"));
  const action = str(formData.get("bulkAction"), 20);
  const ids = formData.getAll("selected").map((v) => Number(v)).filter((n) => Number.isFinite(n));
  if (!kind || ids.length === 0 || !action) return;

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
  await audit({ user: guard, action: `${kind}.bulk_${action}`, module: "content", meta: { count: ids.length } });
  refresh(kind);
}

/** Copies the copy that ships with the site into the database, so it can be edited. */
export async function importListAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("content", "create");
  if ("error" in guard) return fail(guard.error);
  const kind = readKind(formData.get("kind"));
  if (!kind) return fail("Unknown list.");

  const existing = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(contentItems)
    .where(and(eq(contentItems.type, kind), isNull(contentItems.deletedAt)));
  if ((existing[0]?.count ?? 0) > 0) return ok(kind, "These are already imported — nothing was added.");

  let created = 0;

  if (kind === "document") {
    for (const item of PUBLICATIONS) {
      await db.insert(contentItems).values({
        type: "document",
        title: item.title.slice(0, 220),
        slug: slugify(item.title).slice(0, 220),
        summary: "",
        body: "",
        imageUrl: item.image,
        category: item.category,
        region: "",
        status: "published",
        data: { enabled: true, url: item.fileUrl, date: item.date },
        sortOrder: created,
        createdBy: guard.id,
        updatedBy: guard.username,
        publishedAt: new Date(),
      });
      created += 1;
    }
  } else if (kind === "tender") {
    for (const item of TENDERS) {
      await db.insert(contentItems).values({
        type: "tender",
        title: item.title.slice(0, 220),
        slug: slugify(item.title).slice(0, 220),
        summary: "",
        body: "",
        imageUrl: "",
        category: "Tender",
        region: "",
        status: "published",
        data: { enabled: true, url: item.fileUrl, issued: item.issued, date: item.issued, closing: item.closing },
        sortOrder: created,
        createdBy: guard.id,
        updatedBy: guard.username,
        publishedAt: new Date(),
      });
      created += 1;
    }
  } else if (kind === "album") {
    for (const item of PHOTO_ALBUMS) {
      await db.insert(contentItems).values({
        type: "album",
        title: item.title.slice(0, 220),
        slug: slugify(item.title).slice(0, 220),
        summary: "",
        body: "",
        imageUrl: item.cover,
        category: "Photo gallery",
        region: "",
        status: "published",
        data: { enabled: true, images: item.images, count: item.count },
        sortOrder: created,
        createdBy: guard.id,
        updatedBy: guard.username,
        publishedAt: new Date(),
      });
      created += 1;
    }
  } else if (kind === "partner") {
    for (const item of PARTNERS) {
      await db.insert(contentItems).values({
        type: "partner",
        title: item.name.slice(0, 220),
        slug: slugify(item.name).slice(0, 220),
        summary: "",
        body: "",
        imageUrl: item.logo,
        category: item.category,
        region: "",
        status: "published",
        data: { enabled: true, url: item.href },
        sortOrder: created,
        createdBy: guard.id,
        updatedBy: guard.username,
        publishedAt: new Date(),
      });
      created += 1;
    }
  } else if (kind === "project") {
    for (const item of PROJECTS) {
      await db.insert(contentItems).values({
        type: "project",
        title: item.title.slice(0, 220),
        slug: slugify(item.title).slice(0, 220),
        summary: item.summary,
        body: "",
        imageUrl: item.image,
        category: item.theme,
        region: item.country,
        status: "published",
        data: { enabled: true, href: item.href, status: item.status },
        sortOrder: created,
        createdBy: guard.id,
        updatedBy: guard.username,
        publishedAt: new Date(),
      });
      created += 1;
    }
  }

  await audit({ user: guard, action: `${kind}.imported`, module: "content", meta: { created } });
  if (created === 0) return ok(kind, "There was nothing to import from the current website.");
  return ok(kind, `${created} item${created === 1 ? "" : "s"} imported from the current website. You can now edit each one.`);
}

/** Puts one list back to the copy that ships with the site. */
export async function restoreListAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("content", "edit");
  if ("error" in guard) return fail(guard.error);
  const kind = readKind(formData.get("kind"));
  const type = str(formData.get("type"), 40) || kind || "";
  if (!type) return fail("Unknown list.");

  const created = await restoreOriginalList(type, guard.username);
  await audit({ user: guard, action: `${type}.restored`, module: "content", meta: { created } });
  if (kind) refresh(kind);
  revalidatePath("/admin");
  return { success: `The original content is back — ${created} item${created === 1 ? "" : "s"} restored.` };
}
