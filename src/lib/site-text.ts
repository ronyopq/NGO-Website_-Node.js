import "server-only";
import { cache } from "react";
import { DEFAULT_SITE_TEXT, SITE_TEXT_GROUPS, type SiteText } from "@/content/site-text";
import { getSetting } from "@/lib/admin/settings";

/**
 * Every sentence on the public website that is not part of a list, a page body
 * or the homepage sections: the small headings, the empty-state messages, the
 * button labels and the call-to-action bands.
 *
 * Shipped copy lives in src/content/site-text.ts. Anything saved in
 * admin → Site content → Site text wins, so the site is 100% editable without
 * any of it changing until somebody edits it.
 */

export const getSiteText = cache(async (): Promise<SiteText> => {
  try {
    const stored = await getSetting("siteText");
    if (stored && typeof stored === "object") {
      const merged: Record<string, string> = { ...(DEFAULT_SITE_TEXT as unknown as Record<string, string>) };
      for (const [key, value] of Object.entries(stored as Record<string, unknown>)) {
        // An empty string in storage means "use the shipped wording".
        if (typeof value === "string" && value.trim() !== "") merged[key] = value;
      }
      return merged as unknown as SiteText;
    }
  } catch (error) {
    console.error("getSiteText failed", error);
  }
  return DEFAULT_SITE_TEXT;
});

export { DEFAULT_SITE_TEXT, SITE_TEXT_GROUPS };
export type { SiteText };
