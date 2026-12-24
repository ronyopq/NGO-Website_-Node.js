import "server-only";
import { and, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { contentItems, stories } from "@/db/schema";
import { snapshots } from "@/lib/snapshots";
import { COUNTRIES, COUNTRY_LEADERSHIP } from "@/content/extra";

/**
 * A complete inventory of the public website: every page, every list and every
 * setting, with the number of items it currently holds and a direct link to the
 * screen where it is edited.
 *
 * This is what makes "the site shows something but the admin does not" visible
 * at a glance instead of a surprise.
 */

export type SiteMapEntry = {
  label: string;
  /** Where it appears on the public site. */
  href: string;
  /** Where it is edited in the admin. */
  adminHref: string;
  adminLabel: string;
  /** How many items it currently holds, when it is a list. */
  count?: number;
  /** "list" | "page" | "settings" */
  kind: "list" | "page" | "settings";
  note?: string;
};

export type SiteMapGroup = {
  key: string;
  label: string;
  description: string;
  entries: SiteMapEntry[];
};

async function countType(type: string): Promise<number> {
  try {
    const rows = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(contentItems)
      .where(and(eq(contentItems.type, type), isNull(contentItems.deletedAt)));
    return Number(rows[0]?.count ?? 0);
  } catch {
    return 0;
  }
}

async function countStories(): Promise<number> {
  try {
    // The shipped articles are written into the database the first time they
    // are needed, so the count here is the number visitors actually see.
    const { ensureSeed } = await import("@/lib/seed");
    await ensureSeed();
    const rows = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(stories)
      .where(sql`${stories.deletedAt} is null`);
    return Number(rows[0]?.count ?? 0);
  } catch {
    return 0;
  }
}

export async function buildSiteMap(): Promise<SiteMapGroup[]> {
  const [team, thematic, faqs, documents, tenders, albums, projects, partners, posts] = await Promise.all([
    countType("team"),
    countType("thematic"),
    countType("faq"),
    countType("document"),
    countType("tender"),
    countType("album"),
    countType("project"),
    countType("partner"),
    countStories(),
  ]);

  const interiorPages: SiteMapEntry[] = snapshots
    .filter((s) => s.path !== "contact-us" && s.path !== "donors-and-partners")
    .map((s) => ({
      label: s.title,
      href: `/${s.path}`,
      adminHref: `/admin/pages?page=${encodeURIComponent(`/${s.path}`)}`,
      adminLabel: "Pages",
      kind: "page" as const,
    }));

  const countryPages: SiteMapEntry[] = COUNTRIES.flatMap((country) => [
    { label: `${country.name} — overview`, href: `/${country.slug}`, adminHref: `/admin/pages?page=${encodeURIComponent(`/${country.slug}`)}`, adminLabel: "Pages", kind: "page" as const },
    {
      label: `${country.name} — leadership`,
      href: `/${country.slug}/our-leadership`,
      adminHref: "/admin/team",
      adminLabel: "Team",
      kind: "list" as const,
      count: COUNTRY_LEADERSHIP[country.slug].groups.reduce((n, g) => n + g.people.length, 0),
      note: "Set each person's country and board in Team",
    },
    { label: `${country.name} — projects`, href: `/${country.slug}/projects-and-programs`, adminHref: "/admin/projects", adminLabel: "Projects", kind: "list" as const, count: projects },
    { label: `${country.name} — contact`, href: `/${country.slug}/contact-us`, adminHref: `/admin/pages?page=${encodeURIComponent(`/${country.slug}/contact-us`)}`, adminLabel: "Pages", kind: "page" as const },
  ]);

  return [
    {
      key: "homepage",
      label: "Homepage",
      description: "Every section of the front page — hero, presence, our work, about, vision and mission, impact, director’s note, videos, SDGs, partners, blogs and the closing band.",
      entries: [
        { label: "Homepage sections", href: "/", adminHref: "/admin/site-content", adminLabel: "Site content → Homepage", kind: "settings" },
        { label: "Colours, fonts & spacing", href: "/", adminHref: "/admin/design", adminLabel: "Appearance → Design", kind: "settings" },
        { label: "Header & footer", href: "/", adminHref: "/admin/site-content?section=header", adminLabel: "Site content → Header / Footer", kind: "settings" },
        { label: "Menus", href: "/", adminHref: "/admin/menus", adminLabel: "Appearance → Menus", kind: "settings" },
      ],
    },
    {
      key: "lists",
      label: "Lists shown on the website",
      description: "Everything the website shows as a list. The number is how many items the public page is rendering right now — the same number you see in the admin screen.",
      entries: [
        { label: "Our Leadership (team)", href: "/about-us/our-leadership", adminHref: "/admin/team", adminLabel: "Team", kind: "list", count: team },
        { label: "Donors & Partners", href: "/donors-and-partners", adminHref: "/admin/partners", adminLabel: "Donors & Partners", kind: "list", count: partners },
        { label: "Thematic Areas", href: "/thematic-areas", adminHref: "/admin/thematic", adminLabel: "Thematic Areas", kind: "list", count: thematic },
        { label: "FAQ", href: "/faq", adminHref: "/admin/faqs", adminLabel: "FAQs", kind: "list", count: faqs },
        { label: "Reports & Publications", href: "/reports-and-publications", adminHref: "/admin/reports", adminLabel: "Reports & Publications", kind: "list", count: documents },
        { label: "EOI & Tenders", href: "/eoi-and-tender", adminHref: "/admin/tenders", adminLabel: "EOI & Tenders", kind: "list", count: tenders },
        { label: "Photo Gallery", href: "/photo-gallery", adminHref: "/admin/gallery", adminLabel: "Photo Gallery", kind: "list", count: albums },
        { label: "Projects & Programs", href: "/projects-and-programs", adminHref: "/admin/projects", adminLabel: "Projects", kind: "list", count: projects, note: projects === 0 ? "The public page shows the “coming soon” message while this is empty" : undefined },
        { label: "Blogs, Articles & Impact Stories", href: "/blogs-and-articles", adminHref: "/admin/content?tab=posts", adminLabel: "Content → All Posts", kind: "list", count: posts },
      ],
    },
    {
      key: "countries",
      label: "Global Presence",
      description: "The country offices and the pages that hang off them.",
      entries: [{ label: "Global Presence", href: "/global-presence", adminHref: `/admin/pages?page=${encodeURIComponent("/global-presence")}`, adminLabel: "Pages", kind: "page" }, ...countryPages],
    },
    {
      key: "pages",
      label: "Interior pages",
      description: "Pages whose wording and pictures can be rewritten in full, with a live preview and a “restore the original” button.",
      entries: [
        ...interiorPages,
        { label: "Video Gallery", href: "/video-gallery", adminHref: "/admin/site-content?section=home.videos", adminLabel: "Site content → Videos", kind: "settings" },
        { label: "Impact Stories", href: "/impact-stories", adminHref: "/admin/content?tab=posts", adminLabel: "Content → All Posts", kind: "list", count: posts },
        { label: "Contact Us", href: "/contact-us", adminHref: "/admin/website", adminLabel: "Website → Contact & legal", kind: "settings" },
        { label: "Donation", href: "/donation", adminHref: "/admin/site-content", adminLabel: "Site content", kind: "settings" },
      ],
    },
    {
      key: "identity",
      label: "Organisation & settings",
      description: "The details that appear on every page, plus the engine room.",
      entries: [
        { label: "Name, logo, address, phone, copyright", href: "/", adminHref: "/admin/website", adminLabel: "Website identity", kind: "settings" },
        { label: "Social links", href: "/", adminHref: "/admin/site-content?section=social", adminLabel: "Site content → Social links", kind: "settings" },
        { label: "Search engines & sharing image", href: "/", adminHref: "/admin/site-content?section=seo", adminLabel: "Site content → Search engines", kind: "settings" },
        { label: "Analytics & visits", href: "/", adminHref: "/admin/analytics", adminLabel: "Analytics", kind: "settings" },
        { label: "Media library", href: "/", adminHref: "/admin/media", adminLabel: "Media", kind: "settings" },
      ],
    },
  ];
}
