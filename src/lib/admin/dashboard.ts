import "server-only";
import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { auditLogs, contentItems, donations, messages, stories } from "@/db/schema";
import { ensureSiteMaterialised } from "@/lib/admin/materialise";
import { getMaintenance } from "@/lib/maintenance";
import { getSiteContent } from "@/lib/site-content";
import { APP_VERSION, versionLabel } from "@/lib/version";

/**
 * Everything the dashboard needs, gathered in one pass.
 *
 * The point of this module is that the dashboard answers three questions at a
 * glance: is the website healthy, what needs my attention, and what did the
 * team do recently.
 */

export type HealthItem = {
  key: string;
  label: string;
  detail: string;
  tone: "good" | "warn" | "bad" | "info";
  href: string;
  actionLabel: string;
};

export type DashStat = {
  key: string;
  label: string;
  value: number | string;
  hint: string;
  href: string;
  tone: "good" | "warn" | "bad" | "info" | "neutral";
};

export type ActivityItem = {
  id: number;
  action: string;
  module: string;
  who: string | null;
  when: string;
  href: string;
};

export async function getDashboardOverview() {
  try {
    await ensureSiteMaterialised();
  } catch {
    /* the dashboard must render even if the seed cannot run */
  }

  const countType = async (type: string) => {
    try {
      const rows = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(contentItems)
        .where(and(eq(contentItems.type, type), isNull(contentItems.deletedAt)));
      return Number(rows[0]?.count ?? 0);
    } catch {
      return 0;
    }
  };

  const safe = async <T,>(fn: () => Promise<T>, fallback: T): Promise<T> => {
    try {
      return await fn();
    } catch {
      return fallback;
    }
  };

  const [maintenance, content] = await Promise.all([getMaintenance(), getSiteContent()]);

  const [
    published,
    drafts,
    trashed,
    unreadMessages,
    donationsCount,
    team,
    partners,
    faqs,
    thematic,
    albums,
    documents,
    tenders,
    projects,
    activity,
  ] = await Promise.all([
    safe(async () => Number((await db.select({ c: sql<number>`count(*)::int` }).from(stories).where(and(eq(stories.published, true), isNull(stories.deletedAt))))[0]?.c ?? 0), 0),
    safe(async () => Number((await db.select({ c: sql<number>`count(*)::int` }).from(stories).where(and(eq(stories.published, false), isNull(stories.deletedAt))))[0]?.c ?? 0), 0),
    safe(async () => Number((await db.select({ c: sql<number>`count(*)::int` }).from(stories).where(sql`${stories.deletedAt} is not null`))[0]?.c ?? 0), 0),
    safe(async () => Number((await db.select({ c: sql<number>`count(*)::int` }).from(messages).where(eq(messages.handled, false)))[0]?.c ?? 0), 0),
    safe(async () => Number((await db.select({ c: sql<number>`count(*)::int` }).from(donations))[0]?.c ?? 0), 0),
    countType("team"),
    countType("partner"),
    countType("faq"),
    countType("thematic"),
    countType("album"),
    countType("document"),
    countType("tender"),
    countType("project"),
    safe(
      () =>
        db
          .select({
            id: auditLogs.id,
            action: auditLogs.action,
            module: auditLogs.module,
            who: auditLogs.username,
            when: auditLogs.createdAt,
          })
          .from(auditLogs)
          .orderBy(desc(auditLogs.createdAt))
          .limit(8),
      [] as { id: number; action: string; module: string; who: string | null; when: Date }[],
    ),
  ]);

  /* ------------------------------------------------------------ health */
  const health: HealthItem[] = [];

  health.push(
    maintenance.enabled
      ? {
          key: "maintenance",
          label: "The website is in maintenance mode",
          detail: "Visitors see the holding screen on every page. You are seeing the real site because you are signed in.",
          tone: "warn",
          href: "/admin/settings?tab=maintenance",
          actionLabel: "Turn it off",
        }
      : {
          key: "maintenance",
          label: "The website is live",
          detail: "Visitors see the website normally.",
          tone: "good",
          href: "/admin/settings?tab=maintenance",
          actionLabel: "Maintenance settings",
        },
  );

  if (unreadMessages > 0) {
    health.push({
      key: "messages",
      label: `${unreadMessages} unread message${unreadMessages === 1 ? "" : "s"}`,
      detail: "Sent through the contact form and not yet marked as handled.",
      tone: "warn",
      href: "/admin/content?tab=messages",
      actionLabel: "Read them",
    });
  }

  if (drafts > 0) {
    health.push({
      key: "drafts",
      label: `${drafts} draft article${drafts === 1 ? "" : "s"}`,
      detail: "Written but not published, so visitors cannot see them.",
      tone: "info",
      href: "/admin/content?tab=posts&status=draft",
      actionLabel: "Review drafts",
    });
  }

  if (trashed > 0) {
    health.push({
      key: "trash",
      label: `${trashed} item${trashed === 1 ? "" : "s"} in the trash`,
      detail: "Kept for now. Emptying the trash deletes them permanently.",
      tone: "info",
      href: "/admin/content?tab=trash",
      actionLabel: "Open the trash",
    });
  }

  const emptyLists = [
    { count: team, label: "Team / Our Leadership", href: "/admin/team" },
    { count: partners, label: "Donors & Partners", href: "/admin/partners" },
    { count: faqs, label: "FAQs", href: "/admin/faqs" },
    { count: thematic, label: "Thematic Areas", href: "/admin/thematic" },
    { count: albums, label: "Photo Gallery", href: "/admin/gallery" },
    { count: documents, label: "Reports & Publications", href: "/admin/reports" },
    { count: tenders, label: "EOI & Tenders", href: "/admin/tenders" },
  ].filter((entry) => entry.count === 0);

  for (const entry of emptyLists) {
    health.push({
      key: `empty-${entry.label}`,
      label: `${entry.label} is empty`,
      detail: "The matching section of the public website shows nothing.",
      tone: "bad",
      href: entry.href,
      actionLabel: "Add something",
    });
  }

  if (health.every((item) => item.tone === "good")) {
    health.push({
      key: "all-good",
      label: "Nothing needs your attention",
      detail: "No unread messages, no drafts waiting and every section of the website has content.",
      tone: "good",
      href: "/admin/site-map",
      actionLabel: "See the whole site",
    });
  }

  /* ------------------------------------------------------------- stats */
  const stats: DashStat[] = [
    { key: "published", label: "Published articles", value: published, hint: drafts > 0 ? `${drafts} draft${drafts === 1 ? "" : "s"} waiting` : "Nothing in draft", href: "/admin/content?tab=posts", tone: "info" },
    { key: "team", label: "People on the site", value: team, hint: "Our Leadership and the country pages", href: "/admin/team", tone: team > 0 ? "good" : "warn" },
    { key: "partners", label: "Donors & Partners", value: partners, hint: "Logos on the partners page", href: "/admin/partners", tone: partners > 0 ? "good" : "warn" },
    { key: "messages", label: "Unread messages", value: unreadMessages, hint: unreadMessages === 0 ? "All caught up" : "Waiting for a reply", href: "/admin/content?tab=messages", tone: unreadMessages > 0 ? "warn" : "good" },
    { key: "donations", label: "Donation pledges", value: donationsCount, hint: "Recorded through the website", href: "/admin/content?tab=donation", tone: "neutral" },
    { key: "media", label: "Photo albums", value: albums, hint: "On the gallery page", href: "/admin/gallery", tone: albums > 0 ? "good" : "warn" },
  ];

  const activityItems: ActivityItem[] = activity.map((row) => ({
    id: row.id,
    action: row.action,
    module: row.module,
    who: row.who,
    when: new Date(row.when).toISOString(),
    href: `/admin/audit`,
  }));

  return {
    siteName: content.identity.siteName,
    maintenance,
    stats,
    health,
    activity: activityItems,
    version: APP_VERSION,
    versionLabel: versionLabel(),
    projects,
    contentTotal: team + partners + faqs + thematic + albums + documents + tenders + projects + published,
  };
}
