import type { MetadataRoute } from "next";
import { getAdvanced, getSettings } from "@/lib/admin/settings";
import { getMaintenance } from "@/lib/maintenance";

// Read on every request so that switching maintenance mode on, or turning
// indexing off in Settings, is reflected immediately.
export const dynamic = "force-dynamic";

const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** Honours admin → Settings → Search Engines (indexing on/off, sitemap on/off). */
export default async function robots(): Promise<MetadataRoute.Robots> {
  let allowIndexing = true;
  let showSitemap = true;
  try {
    const [config, advanced] = await Promise.all([getSettings(), getAdvanced()]);
    const seo = config.seo as unknown as Record<string, unknown>;
    allowIndexing = seo.allowIndexing !== false && advanced.robotsAllow;
    showSitemap = seo.showSitemap !== false && advanced.sitemapEnabled;
  } catch {
    /* fall back to the shipped behaviour */
  }

  // While the maintenance screen is up, ask crawlers to come back later.
  try {
    const maintenance = await getMaintenance();
    if (maintenance.enabled && maintenance.noIndex) {
      return { rules: [{ userAgent: "*", disallow: "/" }] };
    }
  } catch {
    /* ignore */
  }

  if (!allowIndexing) {
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }

  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }],
    ...(showSitemap ? { sitemap: `${base}/sitemap.xml` } : {}),
  };
}
