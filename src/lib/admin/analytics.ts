import { and, desc, gte, sql } from "drizzle-orm";
import { db } from "@/db";
import { contentItems, donations, loginAttempts, messages, pageViews, stories, subscribers, visitEvents } from "@/db/schema";

function daysAgo(days: number): Date {
  return new Date(Date.now() - days * 86_400_000);
}

export type AnalyticsSummary = Awaited<ReturnType<typeof getAnalyticsSummary>>;

export async function getAnalyticsSummary(days = 30) {
  const since = daysAgo(days);

  const [visits, perDay, topPaths, referrers, devices, countries] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` }).from(visitEvents).where(gte(visitEvents.createdAt, since)),
    db
      .select({ day: sql<string>`to_char(${visitEvents.createdAt}, 'YYYY-MM-DD')`, count: sql<number>`count(*)::int` })
      .from(visitEvents)
      .where(gte(visitEvents.createdAt, since))
      .groupBy(sql`1`)
      .orderBy(sql`1`),
    db
      .select({ path: visitEvents.path, count: sql<number>`count(*)::int` })
      .from(visitEvents)
      .where(gte(visitEvents.createdAt, since))
      .groupBy(visitEvents.path)
      .orderBy(desc(sql`count(*)`))
      .limit(10),
    db
      .select({ host: sql<string>`coalesce(${visitEvents.referrerHost}, 'Direct / none')`, count: sql<number>`count(*)::int` })
      .from(visitEvents)
      .where(gte(visitEvents.createdAt, since))
      .groupBy(sql`1`)
      .orderBy(desc(sql`count(*)`))
      .limit(8),
    db
      .select({ device: visitEvents.device, count: sql<number>`count(*)::int` })
      .from(visitEvents)
      .where(gte(visitEvents.createdAt, since))
      .groupBy(visitEvents.device)
      .orderBy(desc(sql`count(*)`)),
    db
      .select({ country: sql<string>`coalesce(${visitEvents.country}, 'Unknown')`, count: sql<number>`count(*)::int` })
      .from(visitEvents)
      .where(gte(visitEvents.createdAt, since))
      .groupBy(sql`1`)
      .orderBy(desc(sql`count(*)`))
      .limit(8),
  ]);

  const [postCount, draftCount, donationsAgg, donationMonthly, messageAgg, pendingMessages, subscriberAgg, logins, failedLogins] =
    await Promise.all([
      db.select({ count: sql<number>`count(*)::int` }).from(stories).where(sql`${stories.published} = true and ${stories.deletedAt} is null`),
      db.select({ count: sql<number>`count(*)::int` }).from(stories).where(sql`${stories.published} = false and ${stories.deletedAt} is null`),
      db
        .select({
          total: sql<string>`coalesce(sum(${donations.amount}), 0)`,
          count: sql<number>`count(*)::int`,
          monthly: sql<number>`count(*) filter (where ${donations.frequency} = 'monthly')::int`,
        })
        .from(donations),
      db
        .select({
          month: sql<string>`to_char(${donations.createdAt}, 'YYYY-MM')`,
          total: sql<string>`coalesce(sum(${donations.amount}), 0)`,
          count: sql<number>`count(*)::int`,
        })
        .from(donations)
        .groupBy(sql`1`)
        .orderBy(sql`1`)
        .limit(12),
      db.select({ count: sql<number>`count(*)::int` }).from(messages),
      db.select({ count: sql<number>`count(*)::int` }).from(messages).where(sql`${messages.handled} = false`),
      db.select({ count: sql<number>`count(*)::int` }).from(subscribers),
      db.select({ count: sql<number>`count(*)::int` }).from(loginAttempts).where(and(sql`${loginAttempts.success} = true`, gte(loginAttempts.createdAt, since))),
      db.select({ count: sql<number>`count(*)::int` }).from(loginAttempts).where(and(sql`${loginAttempts.success} = false`, gte(loginAttempts.createdAt, since))),
    ]);

  const [contentViews, contentItemCount, workflowPending] = await Promise.all([
    db.select({ path: pageViews.path, views: pageViews.views }).from(pageViews).orderBy(desc(pageViews.views)).limit(10),
    db.select({ count: sql<number>`count(*)::int` }).from(contentItems).where(sql`${contentItems.deletedAt} is null`),
    db.select({ count: sql<number>`count(*)::int` }).from(sql`workflow_items`).where(sql`status in ('submitted','under_review','changes_requested')`),
  ]);

  return {
    days,
    visits: visits[0]?.count ?? 0,
    perDay,
    topPaths,
    referrers,
    devices,
    countries,
    content: { published: postCount[0]?.count ?? 0, drafts: draftCount[0]?.count ?? 0, items: contentItemCount[0]?.count ?? 0 },
    donations: {
      total: Number(donationsAgg[0]?.total ?? 0),
      count: donationsAgg[0]?.count ?? 0,
      monthly: donationsAgg[0]?.monthly ?? 0,
      trend: donationMonthly,
    },
    messages: { total: messageAgg[0]?.count ?? 0, pending: pendingMessages[0]?.count ?? 0 },
    subscribers: subscriberAgg[0]?.count ?? 0,
    logins: { success: logins[0]?.count ?? 0, failed: failedLogins[0]?.count ?? 0 },
    contentViews,
    workflowPending: workflowPending[0]?.count ?? 0,
  };
}

export function toCsv(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return "";
  const headers = Object.keys(rows[0]);
  const escape = (value: unknown) => {
    if (value === null || value === undefined) return "";
    const text = value instanceof Date ? value.toISOString() : String(value);
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  return [headers.join(","), ...rows.map((row) => headers.map((h) => escape(row[h])).join(","))].join("\n");
}
