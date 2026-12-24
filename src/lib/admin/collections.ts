import "server-only";
import { cache } from "react";
import { and, asc, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { contentItems, type ContentItem } from "@/db/schema";
import { faqs as refFaqs, thematic as refThematic } from "@/content/ref";
import { ensureSiteMaterialised, isMaterialised } from "@/lib/admin/materialise";

/**
 * Two more collections that ship in ref.json and can now be edited from the
 * admin: the frequently asked questions and the thematic areas.
 *
 * Both live in `content_items` (type "faq" and type "thematic"). Until an
 * administrator adds or imports anything, the website keeps rendering the
 * shipped copy, so nothing changes on its own.
 */

export type Faq = { id: number; question: string; answer: string; enabled: boolean; sortOrder: number };

export type ThematicBlock = { type: "p" | "h3" | "ul"; text?: string; items?: string[] };
export type ThematicArea = {
  id: number;
  slug: string;
  title: string;
  summary: string;
  image: string;
  blocks: ThematicBlock[];
  enabled: boolean;
  sortOrder: number;
};

/* ------------------------------------------------------------------ FAQ */

export const referenceFaqs = (): Faq[] =>
  refFaqs.map((faq, index) => ({ id: -(index + 1), question: faq.q, answer: faq.a, enabled: true, sortOrder: index }));

function toFaq(row: ContentItem): Faq {
  const data = (row.data ?? {}) as { enabled?: boolean };
  return {
    id: row.id,
    question: row.title,
    answer: row.body ?? "",
    enabled: data.enabled !== false && row.status !== "draft",
    sortOrder: row.sortOrder ?? 0,
  };
}

export const getFaqs = cache(async (): Promise<Faq[]> => {
  try {
    await ensureSiteMaterialised();
    const rows = await db
      .select()
      .from(contentItems)
      .where(and(eq(contentItems.type, "faq"), isNull(contentItems.deletedAt)))
      .orderBy(asc(contentItems.sortOrder), asc(contentItems.id));
    if (rows.length > 0 || (await isMaterialised())) return rows.map(toFaq).filter((f) => f.enabled && f.question);
  } catch (error) {
    console.error("getFaqs failed", error);
  }
  return referenceFaqs();
});

export async function listFaqsForAdmin(): Promise<Faq[]> {
  await ensureSiteMaterialised();
  const rows = await db
    .select()
    .from(contentItems)
    .where(and(eq(contentItems.type, "faq"), isNull(contentItems.deletedAt)))
    .orderBy(asc(contentItems.sortOrder), asc(contentItems.id));
  return rows.map(toFaq);
}

/* ------------------------------------------------------- Thematic areas */

export const referenceThematic = (): ThematicArea[] =>
  refThematic.areas.map((area, index) => ({
    id: -(index + 1),
    slug: area.slug,
    title: area.title,
    summary: "",
    image: area.image ?? "",
    blocks: (area.blocks ?? []) as ThematicBlock[],
    enabled: true,
    sortOrder: index,
  }));

function toArea(row: ContentItem): ThematicArea {
  const data = (row.data ?? {}) as { blocks?: ThematicBlock[]; enabled?: boolean };
  return {
    id: row.id,
    slug: row.slug ?? "",
    title: row.title,
    summary: row.summary ?? "",
    image: row.imageUrl ?? "",
    blocks: Array.isArray(data.blocks) ? data.blocks : [],
    enabled: data.enabled !== false && row.status !== "draft",
    sortOrder: row.sortOrder ?? 0,
  };
}

export const getThematicAreas = cache(async (): Promise<ThematicArea[]> => {
  try {
    await ensureSiteMaterialised();
    const rows = await db
      .select()
      .from(contentItems)
      .where(and(eq(contentItems.type, "thematic"), isNull(contentItems.deletedAt)))
      .orderBy(asc(contentItems.sortOrder), asc(contentItems.id));
    if (rows.length > 0 || (await isMaterialised())) return rows.map(toArea).filter((a) => a.enabled && a.slug);
  } catch (error) {
    console.error("getThematicAreas failed", error);
  }
  return referenceThematic();
});

export async function listThematicForAdmin(): Promise<ThematicArea[]> {
  await ensureSiteMaterialised();
  const rows = await db
    .select()
    .from(contentItems)
    .where(and(eq(contentItems.type, "thematic"), isNull(contentItems.deletedAt)))
    .orderBy(asc(contentItems.sortOrder), asc(contentItems.id));
  return rows.map(toArea);
}
