import { eq } from "drizzle-orm";
import { db } from "@/db";
import { pageViews, stories } from "@/db/schema";
import posts from "@/content/posts.json";

type SeedPost = {
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  category: string;
  country: string;
  imageUrl: string;
  author: string;
  publishedAt: string;
};

const MARKER = "__seeded_blog_posts__";
let attempted: Promise<void> | null = null;

async function run(): Promise<void> {
  const marker = await db.select({ id: pageViews.id }).from(pageViews).where(eq(pageViews.path, MARKER)).limit(1);
  if (marker.length > 0) return;

  const existing = await db.select({ id: stories.id }).from(stories).limit(1);
  if (existing.length === 0) {
    const rows = (posts as SeedPost[]).map((p) => ({
      slug: p.slug,
      title: p.title,
      excerpt: p.excerpt,
      body: p.body,
      category: p.category,
      country: p.country,
      imageUrl: p.imageUrl,
      author: p.author,
      publishedAt: new Date(`${p.publishedAt}T09:00:00Z`),
    }));
    if (rows.length > 0) {
      await db.insert(stories).values(rows).onConflictDoNothing({ target: stories.slug });
    }
  }
  await db.insert(pageViews).values({ path: MARKER, views: 0 });
}

/**
 * Seeds the blog once on a fresh database. A marker row makes sure posts that
 * an editor deletes later are never re-created.
 */
export function ensureSeed(): Promise<void> {
  if (!attempted) {
    attempted = run().catch((error) => {
      console.error("ensureSeed failed", error);
      attempted = null;
    });
  }
  return attempted;
}
