import type { MetadataRoute } from "next";
import { getSettings } from "@/lib/admin/settings";

const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** Honours admin → Settings → Search Engines (indexing on/off, sitemap on/off). */
export default async function robots(): Promise<MetadataRoute.Robots> {
  let allowIndexing = true;
  let showSitemap = true;
  try {
    const config = await getSettings();
    const seo = config.seo as unknown as Record<string, unknown>;
    allowIndexing = seo.allowIndexing !== false;
    showSitemap = seo.showSitemap !== false;
  } catch {
    /* fall back to the shipped behaviour */
  }

  if (!allowIndexing) {
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }

  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }],
    ...(showSitemap ? { sitemap: `${base}/sitemap.xml` } : {}),
  };
}
