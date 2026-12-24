import { and, desc, eq, ilike, isNull, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { media, type MediaItem } from "@/db/schema";
import { deleteStoredFile } from "@/lib/admin/storage";

export type MediaQuery = {
  search?: string;
  kind?: "all" | "image" | "document";
  folder?: string;
  page?: number;
  perPage?: number;
};

export async function listMedia(query: MediaQuery = {}): Promise<{ rows: MediaItem[]; total: number; page: number; pages: number }> {
  const perPage = Math.min(Math.max(query.perPage ?? 40, 8), 200);
  const page = Math.max(query.page ?? 1, 1);
  const filters: SQL[] = [];

  if (query.search) {
    const term = `%${query.search}%`;
    const match = or(ilike(media.filename, term), ilike(media.title, term), ilike(media.alt, term), ilike(media.caption, term));
    if (match) filters.push(match);
  }
  if (query.kind === "image") filters.push(ilike(media.mimeType, "image/%"));
  if (query.kind === "document") filters.push(sql`${media.mimeType} not like 'image/%'`);
  if (query.folder && query.folder !== "all") filters.push(eq(media.folder, query.folder));

  const where = filters.length > 0 ? and(...filters) : undefined;
  const [rows, totals] = await Promise.all([
    db.select().from(media).where(where).orderBy(desc(media.createdAt), desc(media.id)).limit(perPage).offset((page - 1) * perPage),
    db.select({ count: sql<number>`count(*)::int` }).from(media).where(where),
  ]);
  const total = totals[0]?.count ?? 0;
  return { rows, total, page, pages: Math.max(1, Math.ceil(total / perPage)) };
}

export async function getMedia(id: number): Promise<MediaItem | null> {
  const rows = await db.select().from(media).where(eq(media.id, id)).limit(1);
  return rows[0] ?? null;
}

/** Aggregate numbers shown above the WordPress media grid. */
export async function mediaStats(): Promise<{ total: number; images: number; documents: number; bytes: number; folders: string[] }> {
  const [totals, folders] = await Promise.all([
    db.execute<{ total: number; images: number; documents: number; bytes: number }>(sql`
      select
        count(*)::int as total,
        count(*) filter (where mime_type like 'image/%')::int as images,
        count(*) filter (where mime_type not like 'image/%')::int as documents,
        coalesce(sum(size), 0)::int as bytes
      from media
    `),
    db.selectDistinct({ folder: media.folder }).from(media),
  ]);
  const row = totals.rows[0];
  return {
    total: Number(row?.total ?? 0),
    images: Number(row?.images ?? 0),
    documents: Number(row?.documents ?? 0),
    bytes: Number(row?.bytes ?? 0),
    folders: folders.map((f) => f.folder).filter(Boolean).sort(),
  };
}

export async function deleteMedia(id: number): Promise<MediaItem | null> {
  const item = await getMedia(id);
  if (!item) return null;
  await deleteStoredFile({ provider: item.provider, storageKey: item.storageKey, mediaId: item.id });
  await db.delete(media).where(eq(media.id, id));
  return item;
}

/** Every place on the site that currently points at a media URL. */
export async function findMediaUsage(url: string): Promise<{ label: string; href: string }[]> {
  const usage: { label: string; href: string }[] = [];
  try {
    const [storyRows, itemRows] = await Promise.all([
      db.execute<{ id: number; title: string }>(sql`select id, title from stories where image_url = ${url} limit 20`),
      db.execute<{ id: number; title: string; type: string }>(sql`select id, title, type from content_items where image_url = ${url} and deleted_at is null limit 20`),
    ]);
    storyRows.rows.forEach((row) => usage.push({ label: `Post: ${row.title}`, href: `/admin/content?tab=posts&edit=${row.id}` }));
    itemRows.rows.forEach((row) => usage.push({ label: `${row.type}: ${row.title}`, href: `/admin/content?tab=${row.type}&edit=${row.id}` }));
  } catch {
    /* usage reporting is best-effort */
  }
  return usage;
}

/** Resolves a media id to its URL — used by the media picker fields. */
export async function mediaUrl(id: number): Promise<string | null> {
  const rows = await db.select({ url: media.url }).from(media).where(eq(media.id, id)).limit(1);
  return rows[0]?.url ?? null;
}

/** Recently uploaded images, for the "choose from library" pickers. */
export async function recentImages(limit = 60): Promise<MediaItem[]> {
  return db
    .select()
    .from(media)
    .where(and(ilike(media.mimeType, "image/%"), or(isNull(media.folder), sql`true`)))
    .orderBy(desc(media.createdAt), desc(media.id))
    .limit(limit);
}
