import { and, desc, eq, ilike, isNull, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { contentItems, revisions, stories, workflowItems, type ContentItem } from "@/db/schema";

export type ContentQuery = {
  type?: string;
  status?: string;
  search?: string;
  departmentId?: number | null;
  page?: number;
  perPage?: number;
  trash?: boolean;
};

export async function listContent(query: ContentQuery): Promise<{ rows: ContentItem[]; total: number; page: number; perPage: number; pages: number }> {
  const perPage = Math.min(Math.max(query.perPage ?? 20, 5), 100);
  const page = Math.max(query.page ?? 1, 1);
  const filters: SQL[] = [];
  if (query.trash) filters.push(sql`${contentItems.deletedAt} is not null`);
  else filters.push(isNull(contentItems.deletedAt));
  if (query.type) filters.push(eq(contentItems.type, query.type));
  if (query.status && query.status !== "all") filters.push(eq(contentItems.status, query.status));
  if (query.departmentId) filters.push(eq(contentItems.departmentId, query.departmentId));
  if (query.search) {
    const term = `%${query.search}%`;
    const search = or(ilike(contentItems.title, term), ilike(contentItems.summary, term));
    if (search) filters.push(search);
  }
  const where = and(...filters);
  const [rows, totals] = await Promise.all([
    db
      .select()
      .from(contentItems)
      .where(where)
      .orderBy(desc(contentItems.createdAt))
      .limit(perPage)
      .offset((page - 1) * perPage),
    db.select({ count: sql<number>`count(*)::int` }).from(contentItems).where(where),
  ]);
  const total = totals[0]?.count ?? 0;
  return { rows, total, page, perPage, pages: Math.max(1, Math.ceil(total / perPage)) };
}

export async function listStories(search?: string, page = 1, perPage = 20, status?: string) {
  const filters: SQL[] = [];
  // Trashed posts live behind their own filter, like WordPress.
  if (status === "trash") filters.push(sql`${stories.deletedAt} is not null`);
  else filters.push(isNull(stories.deletedAt));
  if (search) {
    const term = `%${search}%`;
    const match = or(ilike(stories.title, term), ilike(stories.excerpt, term));
    if (match) filters.push(match);
  }
  if (status === "published") filters.push(eq(stories.published, true));
  else if (status === "draft") filters.push(eq(stories.published, false));
  const where = filters.length > 0 ? and(...filters) : undefined;
  const [rows, totals] = await Promise.all([
    db.select().from(stories).where(where).orderBy(desc(stories.publishedAt)).limit(perPage).offset((page - 1) * perPage),
    db.select({ count: sql<number>`count(*)::int` }).from(stories).where(where),
  ]);
  const total = totals[0]?.count ?? 0;
  return { rows, total, page, perPage, pages: Math.max(1, Math.ceil(total / perPage)) };
}

/** Counts behind the WordPress "All (12) | Published (10) | Draft (2)" filter links. */
export async function storyStatusCounts(): Promise<{ all: number; published: number; draft: number; trash: number }> {
  const rows = await db.execute<{ all: number; published: number; draft: number; trash: number }>(sql`
    select
      (select count(*) from stories where deleted_at is null)::int as all,
      (select count(*) from stories where published = true and deleted_at is null)::int as published,
      (select count(*) from stories where published = false and deleted_at is null)::int as draft,
      (select count(*) from stories where deleted_at is not null)::int as trash
  `);
  const row = rows.rows[0];
  return {
    all: Number(row?.all ?? 0),
    published: Number(row?.published ?? 0),
    draft: Number(row?.draft ?? 0),
    trash: Number(row?.trash ?? 0),
  };
}

export async function saveRevision(input: {
  entityType: string;
  entityId: number;
  entityLabel: string;
  data: Record<string, unknown>;
  user?: { id: number; username: string } | null;
  note?: string;
}) {
  await db.insert(revisions).values({
    entityType: input.entityType,
    entityId: input.entityId,
    entityLabel: input.entityLabel.slice(0, 220),
    data: input.data,
    userId: input.user?.id ?? null,
    username: input.user?.username ?? "system",
    note: input.note ?? null,
  });
}

export async function listRevisions(entityType: string, entityId: number, limit = 10) {
  return db
    .select()
    .from(revisions)
    .where(and(eq(revisions.entityType, entityType), eq(revisions.entityId, entityId)))
    .orderBy(desc(revisions.createdAt))
    .limit(limit);
}

/** Queues a content record for approval instead of publishing it directly. */
export async function submitForApproval(input: {
  entityType: string;
  entityId: number;
  title: string;
  user: { id: number; username: string };
  publishAt?: Date | null;
}) {
  await db.insert(workflowItems).values({
    entityType: input.entityType,
    entityId: input.entityId,
    title: input.title.slice(0, 220),
    status: "submitted",
    submittedBy: input.user.id,
    submittedByName: input.user.username,
    scheduledAt: input.publishAt ?? null,
    history: [{ status: "submitted", by: input.user.username, at: new Date().toISOString() }],
  });
}

/**
 * Applies any scheduled publishing that is now due. Called on the approvals
 * screen so schedules take effect without a separate cron process.
 */
export async function applyScheduledPublishing(user: { id: number; username: string } | null): Promise<number> {
  const due = await db
    .select()
    .from(workflowItems)
    .where(and(eq(workflowItems.status, "approved"), sql`${workflowItems.scheduledAt} is not null and ${workflowItems.scheduledAt} <= now()`))
    .limit(20);
  let published = 0;
  for (const item of due) {
    if (item.entityType === "story") {
      await db.update(stories).set({ published: true, publishedAt: new Date() }).where(eq(stories.id, item.entityId));
    } else {
      await db.update(contentItems).set({ status: "published", publishedAt: new Date() }).where(eq(contentItems.id, item.entityId));
    }
    const history = Array.isArray(item.history) ? [...(item.history as unknown[])] : [];
    history.push({ status: "published", by: "scheduler", at: new Date().toISOString() });
    await db
      .update(workflowItems)
      .set({ status: "published", publishedAt: new Date(), history })
      .where(eq(workflowItems.id, item.id));
    published += 1;
  }
  return published;
}
