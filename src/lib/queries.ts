import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { ensureSeed } from "@/lib/seed";
import {
  donations,
  messages,
  pageViews,
  stories,
  subscribers,
  type Donation,
  type Message,
  type Story,
  type Subscriber,
} from "@/db/schema";

export async function getStories(limit = 12): Promise<Story[]> {
  try {
    await ensureSeed();
    return await db
      .select()
      .from(stories)
      .where(and(eq(stories.published, true), sql`${stories.deletedAt} is null`))
      .orderBy(desc(stories.publishedAt))
      .limit(limit);
  } catch (error) {
    console.error("getStories failed", error);
    return [];
  }
}

/**
 * The articles either side of this one, newest first, so an article page can
 * offer “previous” and “next” without the visitor going back to the list.
 */
export async function getStoryNeighbours(slug: string): Promise<{ newer: Story | null; older: Story | null }> {
  try {
    await ensureSeed();
    const rows = await db
      .select()
      .from(stories)
      .where(and(eq(stories.published, true), sql`${stories.deletedAt} is null`))
      .orderBy(desc(stories.publishedAt))
      .limit(500);
    const index = rows.findIndex((row) => row.slug === slug);
    if (index === -1) return { newer: null, older: null };
    return { newer: rows[index - 1] ?? null, older: rows[index + 1] ?? null };
  } catch (error) {
    console.error("getStoryNeighbours failed", error);
    return { newer: null, older: null };
  }
}

export async function getStoryBySlug(slug: string): Promise<Story | null> {
  try {
    await ensureSeed();
    const rows = await db
      .select()
      .from(stories)
      .where(and(eq(stories.slug, slug), sql`${stories.deletedAt} is null`))
      .limit(1);
    return rows[0] ?? null;
  } catch (error) {
    console.error("getStoryBySlug failed", error);
    return null;
  }
}

export async function getRelatedStories(slug: string, limit = 3): Promise<Story[]> {
  try {
    const rows = await db
      .select()
      .from(stories)
      .where(and(eq(stories.published, true), sql`${stories.deletedAt} is null`, sql`${stories.slug} <> ${slug}`))
      .orderBy(desc(stories.publishedAt))
      .limit(limit);
    return rows;
  } catch (error) {
    console.error("getRelatedStories failed", error);
    return [];
  }
}

export type AdminData = {
  stories: Story[];
  donations: Donation[];
  messages: Message[];
  subscribers: Subscriber[];
  totals: {
    pledged: number;
    donationCount: number;
    messageCount: number;
    subscriberCount: number;
    storyCount: number;
  };
};

export async function getAdminData(): Promise<AdminData> {
  const empty: AdminData = {
    stories: [],
    donations: [],
    messages: [],
    subscribers: [],
    totals: { pledged: 0, donationCount: 0, messageCount: 0, subscriberCount: 0, storyCount: 0 },
  };

  try {
    const [storyRows, donationRows, messageRows, subscriberRows] = await Promise.all([
      db.select().from(stories).where(sql`${stories.deletedAt} is null`).orderBy(desc(stories.createdAt)).limit(50),
      db.select().from(donations).orderBy(desc(donations.createdAt)).limit(50),
      db.select().from(messages).orderBy(desc(messages.createdAt)).limit(50),
      db.select().from(subscribers).orderBy(desc(subscribers.createdAt)).limit(50),
    ]);

    const pledged = donationRows.reduce((sum, d) => sum + Number(d.amount), 0);

    return {
      stories: storyRows,
      donations: donationRows,
      messages: messageRows,
      subscribers: subscriberRows,
      totals: {
        pledged,
        donationCount: donationRows.length,
        messageCount: messageRows.length,
        subscriberCount: subscriberRows.length,
        storyCount: storyRows.length,
      },
    };
  } catch (error) {
    console.error("getAdminData failed", error);
    return empty;
  }
}

export async function trackView(path: string): Promise<void> {
  try {
    await db.insert(pageViews).values({ path }).onConflictDoNothing();
  } catch {
    // Page view tracking is best-effort only.
  }
}
