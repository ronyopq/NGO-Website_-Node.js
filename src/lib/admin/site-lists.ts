import "server-only";
import { cache } from "react";
import { and, asc, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { contentItems, type ContentItem } from "@/db/schema";
import {
  COUNTRIES,
  PHOTO_ALBUMS,
  PROJECTS,
  PUBLICATIONS,
  TENDERS,
  PARTNERS,
  type CountryOffice,
  type Partner,
  type PhotoAlbum,
  type Project,
  type Publication,
  type Tender,
} from "@/content/extra";
import { ensureSiteMaterialised, isMaterialised } from "@/lib/admin/materialise";

/**
 * The lists behind the rest of the main menu — projects, publications, tenders
 * and photo albums — stored in `content_items`.
 *
 * Each one falls back to the copy that ships in src/content/extra.ts, so the
 * website renders exactly like the reference site until an administrator adds
 * or imports something, and every list can be taken over with one click.
 */

export type ListKind = "project" | "document" | "tender" | "album" | "partner";

export type ListItem = {
  id: number;
  kind: ListKind;
  title: string;
  slug: string;
  summary: string;
  body: string;
  image: string;
  category: string;
  region: string;
  url: string;
  date: string;
  extra: Record<string, unknown>;
  enabled: boolean;
  sortOrder: number;
};

type ItemData = { url?: string; date?: string; enabled?: boolean; images?: string[]; count?: number; closing?: string; issued?: string; href?: string; status?: string };

function toItem(row: ContentItem, kind: ListKind): ListItem {
  const data = (row.data ?? {}) as ItemData;
  return {
    id: row.id,
    kind,
    title: row.title,
    slug: row.slug ?? "",
    summary: row.summary ?? "",
    body: row.body ?? "",
    image: row.imageUrl ?? "",
    category: row.category ?? "",
    region: row.region ?? "",
    url: data.url ?? "",
    date: data.date ?? data.issued ?? "",
    extra: (row.data ?? {}) as Record<string, unknown>,
    enabled: data.enabled !== false && row.status !== "draft",
    sortOrder: row.sortOrder ?? 0,
  };
}

async function readList(kind: ListKind): Promise<ListItem[]> {
  const rows = await db
    .select()
    .from(contentItems)
    .where(and(eq(contentItems.type, kind), isNull(contentItems.deletedAt)))
    .orderBy(asc(contentItems.sortOrder), asc(contentItems.id));
  return rows.map((row) => toItem(row, kind));
}

export async function listForAdmin(kind: ListKind): Promise<ListItem[]> {
  try {
    await ensureSiteMaterialised();
    return await readList(kind);
  } catch (error) {
    console.error(`listForAdmin(${kind}) failed`, error);
    return [];
  }
}

/** How many rows of each kind exist — used to decide whether to import. */
export async function countKind(kind: ListKind): Promise<number> {
  try {
    const rows = await readList(kind);
    return rows.length;
  } catch {
    return 0;
  }
}

/* ------------------------------------------------------------- projects */

export const getProjects = cache(async (): Promise<Project[]> => {
  try {
    await ensureSiteMaterialised();
    const rows = (await readList("project")).filter((r) => r.enabled);
    const total = (await readList("project")).length;
    if (total > 0 || (await isMaterialised())) {
      return rows.map((r) => ({
        title: r.title,
        country: r.region,
        theme: r.category,
        summary: r.summary,
        image: r.image,
        href: String((r.extra as ItemData).href || r.url || ""),
        status: String((r.extra as ItemData).status || "Ongoing"),
      }));
    }
  } catch (error) {
    console.error("getProjects failed", error);
  }
  return PROJECTS;
});

/* --------------------------------------------------------- publications */

export const getPublications = cache(async (): Promise<Publication[]> => {
  try {
    await ensureSiteMaterialised();
    const rows = (await readList("document")).filter((r) => r.enabled);
    const total = (await readList("document")).length;
    if (total > 0 || (await isMaterialised())) {
      return rows.map((r) => ({
        title: r.title,
        category: r.category || "Report",
        date: r.date,
        image: r.image,
        fileUrl: r.url,
      }));
    }
  } catch (error) {
    console.error("getPublications failed", error);
  }
  return PUBLICATIONS;
});

/* ------------------------------------------------------------- tenders */

export const getTenders = cache(async (): Promise<Tender[]> => {
  try {
    await ensureSiteMaterialised();
    const rows = (await readList("tender")).filter((r) => r.enabled);
    const total = (await readList("tender")).length;
    if (total > 0 || (await isMaterialised())) {
      return rows.map((r) => {
        const data = r.extra as ItemData;
        return {
          title: r.title,
          issued: String(data.issued || r.date || ""),
          closing: String(data.closing || ""),
          fileUrl: r.url,
          closed: Boolean(data.closing && isPast(String(data.closing))),
        };
      });
    }
  } catch (error) {
    console.error("getTenders failed", error);
  }
  return TENDERS;
});

/** "4th of January 2027" → true once that date has passed. */
function isPast(value: string): boolean {
  const cleaned = value.replace(/(\d+)(st|nd|rd|th)/gi, "$1").replace(/\bof\b/gi, " ");
  const time = Date.parse(cleaned);
  return Number.isFinite(time) ? time < Date.now() : false;
}

/* --------------------------------------------------------- photo albums */

export const getPhotoAlbums = cache(async (): Promise<PhotoAlbum[]> => {
  try {
    await ensureSiteMaterialised();
    const rows = (await readList("album")).filter((r) => r.enabled);
    const total = (await readList("album")).length;
    if (total > 0 || (await isMaterialised())) {
      return rows.map((r) => {
        const data = r.extra as ItemData;
        const images = Array.isArray(data.images) ? data.images : [];
        return {
          title: r.title,
          count: Number(data.count ?? images.length) || images.length,
          cover: r.image || images[0] || "",
          images: images.length > 0 ? images : r.image ? [r.image] : [],
        };
      });
    }
  } catch (error) {
    console.error("getPhotoAlbums failed", error);
  }
  return PHOTO_ALBUMS;
});

/* ------------------------------------------------------------- partners */

export const getPartners = cache(async (): Promise<Partner[]> => {
  try {
    await ensureSiteMaterialised();
    const all = await readList("partner");
    const rows = all.filter((r) => r.enabled);
    if (all.length > 0 || (await isMaterialised())) {
      return rows.map((r) => ({ name: r.title, logo: r.image, href: r.url, category: r.category || "Partner" }));
    }
  } catch (error) {
    console.error("getPartners failed", error);
  }
  return PARTNERS;
});

/* ------------------------------------------------------------ countries */

export const getCountries = cache(async (): Promise<CountryOffice[]> => {
  return COUNTRIES;
});
