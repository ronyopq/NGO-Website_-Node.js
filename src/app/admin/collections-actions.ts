"use server";

import { revalidatePath } from "next/cache";
import { and, eq, inArray, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { contentItems } from "@/db/schema";
import { actionGuard, audit } from "@/lib/admin/auth";
import { slugify } from "@/lib/auth";
import { referenceFaqs, referenceThematic, type ThematicBlock } from "@/lib/admin/collections";

export type ActionState = { error?: string; success?: string };

const str = (v: FormDataEntryValue | null, max = 8000) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const num = (v: FormDataEntryValue | null) => (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v)) ? Number(v) : null);
const bool = (v: FormDataEntryValue | null) => v === "on" || v === "true" || v === "1";

function ok(message: string, paths: string[]): ActionState {
  paths.forEach((p) => revalidatePath(p));
  return { success: message };
}
function fail(message: string): ActionState {
  return { error: message };
}

async function nextOrder(type: string): Promise<number> {
  const rows = await db
    .select({ max: sql<number>`coalesce(max(${contentItems.sortOrder}), -1)::int` })
    .from(contentItems)
    .where(and(eq(contentItems.type, type), isNull(contentItems.deletedAt)));
  return Number(rows[0]?.max ?? -1) + 1;
}

/* ================================================================== *
 * FAQ — Content → FAQs
 * ================================================================== */

const FAQ_PATHS = ["/admin/faqs", "/faq", "/"];

export async function saveFaqAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("content", "edit");
  if ("error" in guard) return fail(guard.error);

  const id = num(formData.get("id"));
  const question = str(formData.get("question"), 500);
  const answer = str(formData.get("answer"), 8000);
  const enabled = bool(formData.get("enabled"));
  const sortOrder = num(formData.get("sortOrder"));

  if (!question) return fail("Write the question first.");
  if (!answer) return fail("Write the answer as well.");

  if (id) {
    await db
      .update(contentItems)
      .set({
        title: question,
        body: answer,
        summary: answer.slice(0, 200),
        status: enabled ? "published" : "draft",
        data: { enabled },
        ...(sortOrder === null ? {} : { sortOrder }),
        updatedBy: guard.username,
      })
      .where(eq(contentItems.id, id));
    await audit({ user: guard, action: "faq.updated", module: "content", recordId: id, meta: { question } });
    return ok("Question saved.", FAQ_PATHS);
  }

  const createGuard = await actionGuard("content", "create");
  if ("error" in createGuard) return fail(createGuard.error);

  const [row] = await db
    .insert(contentItems)
    .values({
      type: "faq",
      title: question,
      slug: slugify(question).slice(0, 220) || `faq-${Date.now().toString(36)}`,
      summary: answer.slice(0, 200),
      body: answer,
      status: enabled ? "published" : "draft",
      data: { enabled },
      sortOrder: sortOrder ?? (await nextOrder("faq")),
      createdBy: guard.id,
      updatedBy: guard.username,
      publishedAt: new Date(),
    })
    .returning();
  await audit({ user: guard, action: "faq.created", module: "content", recordId: row?.id, meta: { question } });
  return ok("Question added.", FAQ_PATHS);
}

export async function deleteFaqAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("content", "delete");
  if ("error" in guard) return;
  const id = num(formData.get("id"));
  if (!id) return;
  await db.update(contentItems).set({ deletedAt: new Date() }).where(eq(contentItems.id, id));
  await audit({ user: guard, action: "faq.deleted", module: "content", recordId: id });
  FAQ_PATHS.forEach((p) => revalidatePath(p));
}

export async function toggleFaqAction(formData: FormData): Promise<void> {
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
    .set({ status: enabled ? "published" : "draft", data: { ...data, enabled } })
    .where(eq(contentItems.id, id));
  await audit({ user: guard, action: enabled ? "faq.shown" : "faq.hidden", module: "content", recordId: id });
  FAQ_PATHS.forEach((p) => revalidatePath(p));
}

export async function moveFaqAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("content", "edit");
  if ("error" in guard) return;
  const id = num(formData.get("id"));
  const direction = str(formData.get("direction"), 10);
  if (!id || !direction) return;
  await reorder("faq", id, direction);
  await audit({ user: guard, action: `faq.moved_${direction}`, module: "content", recordId: id });
  FAQ_PATHS.forEach((p) => revalidatePath(p));
}

export async function bulkFaqAction(formData: FormData): Promise<void> {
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
  await audit({ user: guard, action: `faq.bulk_${action}`, module: "content", meta: { count: ids.length } });
  FAQ_PATHS.forEach((p) => revalidatePath(p));
}

export async function importFaqsAction(): Promise<ActionState> {
  const guard = await actionGuard("content", "create");
  if ("error" in guard) return fail(guard.error);
  const existing = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(contentItems)
    .where(and(eq(contentItems.type, "faq"), isNull(contentItems.deletedAt)));
  if ((existing[0]?.count ?? 0) > 0) return ok("The questions are already imported — nothing was added.", FAQ_PATHS);

  let created = 0;
  for (const faq of referenceFaqs()) {
    await db.insert(contentItems).values({
      type: "faq",
      title: faq.question.slice(0, 220),
      slug: slugify(faq.question).slice(0, 220),
      summary: faq.answer.slice(0, 200),
      body: faq.answer,
      status: "published",
      data: { enabled: true },
      sortOrder: created,
      createdBy: guard.id,
      updatedBy: guard.username,
      publishedAt: new Date(),
    });
    created += 1;
  }
  await audit({ user: guard, action: "faq.imported", module: "content", meta: { created } });
  return ok(`${created} questions imported from the current FAQ page. You can now edit each of them.`, FAQ_PATHS);
}

/* ================================================================== *
 * Thematic areas — Content → Thematic areas
 * ================================================================== */

const THEMATIC_PATHS = ["/admin/thematic", "/thematic-areas", "/our-work", "/"];

/** Turns the plain-text editor format back into the blocks the site renders. */
function parseBlocks(raw: string): ThematicBlock[] {
  const blocks: ThematicBlock[] = [];
  for (const chunk of raw.split(/\n{2,}/)) {
    const text = chunk.trim();
    if (!text) continue;
    if (text.startsWith("### ")) blocks.push({ type: "h3", text: text.slice(4).trim() });
    else if (/^[-•*]\s+/m.test(text)) {
      const items = text
        .split("\n")
        .map((line) => line.replace(/^[-•*]\s+/, "").trim())
        .filter(Boolean);
      if (items.length > 0) blocks.push({ type: "ul", items });
    } else blocks.push({ type: "p", text });
  }
  return blocks;
}

export async function saveThematicAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("content", "edit");
  if ("error" in guard) return fail(guard.error);

  const id = num(formData.get("id"));
  const title = str(formData.get("title"), 220);
  const rawSlug = str(formData.get("slug"), 220);
  const summary = str(formData.get("summary"), 2000);
  const image = str(formData.get("image"), 2000);
  const body = str(formData.get("body"), 60000);
  const enabled = bool(formData.get("enabled"));
  const sortOrder = num(formData.get("sortOrder"));

  if (!title) return fail("Give the area a title.");
  const slug = slugify(rawSlug || title).slice(0, 220) || `area-${Date.now().toString(36)}`;
  const blocks = parseBlocks(body);
  const data = { blocks, enabled };

  if (id) {
    await db
      .update(contentItems)
      .set({
        title,
        slug,
        summary,
        body,
        imageUrl: image,
        status: enabled ? "published" : "draft",
        data,
        ...(sortOrder === null ? {} : { sortOrder }),
        updatedBy: guard.username,
      })
      .where(eq(contentItems.id, id));
    await audit({ user: guard, action: "thematic.updated", module: "content", recordId: id, meta: { title, slug } });
    return ok(`“${title}” saved.`, [...THEMATIC_PATHS, `/thematic-areas/${slug}`]);
  }

  const createGuard = await actionGuard("content", "create");
  if ("error" in createGuard) return fail(createGuard.error);

  const [row] = await db
    .insert(contentItems)
    .values({
      type: "thematic",
      title,
      slug,
      summary,
      body,
      imageUrl: image,
      status: enabled ? "published" : "draft",
      data,
      sortOrder: sortOrder ?? (await nextOrder("thematic")),
      createdBy: guard.id,
      updatedBy: guard.username,
      publishedAt: new Date(),
    })
    .returning();
  await audit({ user: guard, action: "thematic.created", module: "content", recordId: row?.id, meta: { title, slug } });
  return ok(`“${title}” added.`, [...THEMATIC_PATHS, `/thematic-areas/${slug}`]);
}

export async function deleteThematicAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("content", "delete");
  if ("error" in guard) return;
  const id = num(formData.get("id"));
  if (!id) return;
  await db.update(contentItems).set({ deletedAt: new Date() }).where(eq(contentItems.id, id));
  await audit({ user: guard, action: "thematic.deleted", module: "content", recordId: id });
  THEMATIC_PATHS.forEach((p) => revalidatePath(p));
}

export async function toggleThematicAction(formData: FormData): Promise<void> {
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
    .set({ status: enabled ? "published" : "draft", data: { ...data, enabled } })
    .where(eq(contentItems.id, id));
  await audit({ user: guard, action: enabled ? "thematic.shown" : "thematic.hidden", module: "content", recordId: id });
  THEMATIC_PATHS.forEach((p) => revalidatePath(p));
}

export async function moveThematicAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("content", "edit");
  if ("error" in guard) return;
  const id = num(formData.get("id"));
  const direction = str(formData.get("direction"), 10);
  if (!id || !direction) return;
  await reorder("thematic", id, direction);
  await audit({ user: guard, action: `thematic.moved_${direction}`, module: "content", recordId: id });
  THEMATIC_PATHS.forEach((p) => revalidatePath(p));
}

export async function importThematicAction(): Promise<ActionState> {
  const guard = await actionGuard("content", "create");
  if ("error" in guard) return fail(guard.error);
  const existing = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(contentItems)
    .where(and(eq(contentItems.type, "thematic"), isNull(contentItems.deletedAt)));
  if ((existing[0]?.count ?? 0) > 0) return ok("The thematic areas are already imported — nothing was added.", THEMATIC_PATHS);

  let created = 0;
  for (const area of referenceThematic()) {
    const body = blocksToText(area.blocks);
    await db.insert(contentItems).values({
      type: "thematic",
      title: area.title,
      slug: area.slug,
      summary: area.summary,
      body,
      imageUrl: area.image,
      status: "published",
      data: { blocks: area.blocks, enabled: true },
      sortOrder: created,
      createdBy: guard.id,
      updatedBy: guard.username,
      publishedAt: new Date(),
    });
    created += 1;
  }
  await audit({ user: guard, action: "thematic.imported", module: "content", meta: { created } });
  return ok(`${created} thematic areas imported from the current website. You can now edit each of them.`, THEMATIC_PATHS);
}

/** The reverse of parseBlocks, so the editor opens with readable text. */
function blocksToText(blocks: ThematicBlock[]): string {
  return blocks
    .map((block) => {
      if (block.type === "h3") return `### ${block.text ?? ""}`;
      if (block.type === "ul") return (block.items ?? []).map((item) => `- ${item}`).join("\n");
      return block.text ?? "";
    })
    .filter(Boolean)
    .join("\n\n");
}

/* ------------------------------------------------------------------ */

async function reorder(type: string, id: number, direction: string): Promise<void> {
  const rows = await db
    .select()
    .from(contentItems)
    .where(and(eq(contentItems.type, type), isNull(contentItems.deletedAt)))
    .orderBy(contentItems.sortOrder, contentItems.id);

  const index = rows.findIndex((r) => r.id === id);
  if (index < 0) return;
  const ordered = rows.map((r, i) => ({ id: r.id, order: i }));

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
}
