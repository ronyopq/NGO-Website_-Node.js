import type { MetadataRoute } from "next";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { thematic } from "@/content/ref";
import { snapshots } from "@/lib/snapshots";
import { getAdvanced, getSettings } from "@/lib/admin/settings";

export const dynamic = "force-dynamic";

const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** Static pages plus every published, non-trashed article. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  try {
    const [config, advanced] = await Promise.all([getSettings(), getAdvanced()]);
    if ((config.seo as unknown as Record<string, unknown>).showSitemap === false) return [];
    if (!advanced.sitemapEnabled) return [];
  } catch {
    /* keep generating the sitemap */
  }

  const storyPaths: string[] = [];
  try {
    const rows = await db.execute<{ slug: string; published_at: Date }>(sql`
      select slug, published_at from stories
      where published = true and deleted_at is null
      order by published_at desc limit 500
    `);
    rows.rows.forEach((row) => storyPaths.push(`/blogs-and-articles/${row.slug}`));
  } catch {
    /* the site is still usable without the article URLs */
  }

  const paths = [
    "",
    ...snapshots.map((s) => `/${s.path}`),
    "/about-us/our-leadership",
    "/blogs-and-articles",
    "/faq",
    "/donation",
    "/contact-us",
    "/projects-and-programs",
    "/reports-and-publications",
    "/impact-stories",
    "/photo-gallery",
    "/video-gallery",
    "/eoi-and-tender",
    "/donors-and-partners",
    "/bangladesh",
    "/kenya",
    "/switzerland/our-leadership",
    "/switzerland/contact-us",
    "/bangladesh/our-leadership",
    "/bangladesh/projects-and-programs",
    "/bangladesh/contact-us",
    "/kenya/our-leadership",
    "/kenya/projects-and-programs",
    "/kenya/contact-us",
    ...thematic.areas.map((a) => `/thematic-areas/${a.slug}`),
    ...storyPaths,
  ];

  return Array.from(new Set(paths)).map((p) => ({
    url: `${base}${p}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: p === "" ? 1 : p.startsWith("/blogs-and-articles/") ? 0.6 : 0.7,
  }));
}
