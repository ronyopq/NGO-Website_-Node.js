import "server-only";
import { cache } from "react";
import { getSnapshot, snapshots } from "@/lib/snapshots";
import { getSiteContent, type SiteContent } from "@/lib/site-content";

/**
 * Every public page of the website, so an administrator can open any one of
 * them from admin → Pages and rewrite it.
 *
 * The body of the older interior pages ships as HTML in src/content/snapshots.
 * Whatever an administrator saves is stored under `pages[path].html` and wins
 * over the shipped copy — so nothing changes on the website until it is edited,
 * and a page can always be reset back to the original.
 */

export type PageEntry = {
  /** The route, always starting with a slash. */
  path: string;
  label: string;
  group: "Interior pages" | "Built-in pages";
  /** True when the page body itself can be rewritten here. */
  editableBody: boolean;
  builtInNote?: string;
  shippedTitle: string;
};

const BUILT_IN: PageEntry[] = [
  { path: "/", label: "Home", group: "Built-in pages", editableBody: false, builtInNote: "Edit every section in Site content → Homepage.", shippedTitle: "Home" },
  { path: "/about-us/our-leadership", label: "Our Leadership (Team)", group: "Built-in pages", editableBody: false, builtInNote: "Edit the people in Content → Team.", shippedTitle: "Our Leadership" },
  { path: "/blogs-and-articles", label: "Blogs & Articles", group: "Built-in pages", editableBody: false, builtInNote: "Manage the posts in Content → Posts.", shippedTitle: "Blogs & Articles" },
  { path: "/thematic-areas", label: "Thematic Areas", group: "Built-in pages", editableBody: false, builtInNote: "Edit the areas in Content → Thematic areas.", shippedTitle: "Thematic Areas" },
  { path: "/faq", label: "FAQ", group: "Built-in pages", editableBody: false, builtInNote: "Edit the questions in Content → FAQs.", shippedTitle: "FAQ" },
  { path: "/contact-us", label: "Contact Us", group: "Built-in pages", editableBody: false, builtInNote: "Edit the details in Website → Contact & legal.", shippedTitle: "Contact Us" },
  { path: "/donation", label: "Donation", group: "Built-in pages", editableBody: false, builtInNote: "Edit the details in Website → Contact & legal.", shippedTitle: "Donation" },
  { path: "/projects-and-programs", label: "Projects & Programs", group: "Built-in pages", editableBody: false, builtInNote: "Edit the projects in Content → Projects.", shippedTitle: "Projects & programs" },
  { path: "/reports-and-publications", label: "Reports & Publications", group: "Built-in pages", editableBody: false, builtInNote: "Edit the publications in Content → Reports & Publications.", shippedTitle: "Reports & Publications" },
  { path: "/impact-stories", label: "Impact Stories", group: "Built-in pages", editableBody: false, builtInNote: "Driven by Content → All Posts.", shippedTitle: "Impact Stories" },
  { path: "/photo-gallery", label: "Photo Gallery", group: "Built-in pages", editableBody: false, builtInNote: "Edit the albums in Content → Photo Gallery.", shippedTitle: "Photo Gallery" },
  { path: "/video-gallery", label: "Video Gallery", group: "Built-in pages", editableBody: false, builtInNote: "Edit the films in Site content → Videos.", shippedTitle: "Video Gallery" },
  { path: "/eoi-and-tender", label: "EOI & Tender", group: "Built-in pages", editableBody: false, builtInNote: "Edit the notices in Content → EOI & Tenders.", shippedTitle: "EOI & Tender" },
  { path: "/bangladesh", label: "Bangladesh", group: "Built-in pages", editableBody: false, builtInNote: "Country page — banners can be changed in Site content → Page banners.", shippedTitle: "Bangladesh" },
  { path: "/kenya", label: "Kenya (Africa)", group: "Built-in pages", editableBody: false, builtInNote: "Country page — banners can be changed in Site content → Page banners.", shippedTitle: "Kenya" },
  { path: "/bangladesh/our-leadership", label: "Bangladesh – Our Leadership", group: "Built-in pages", editableBody: false, builtInNote: "Edit the people in Content → Team (set their country to Bangladesh).", shippedTitle: "Our Leadership" },
  { path: "/kenya/our-leadership", label: "Kenya – Our Leadership", group: "Built-in pages", editableBody: false, builtInNote: "Edit the people in Content → Team (set their country to Kenya).", shippedTitle: "Our Leadership" },
  { path: "/switzerland/our-leadership", label: "Switzerland – Our Leadership", group: "Built-in pages", editableBody: false, builtInNote: "Edit the people in Content → Team (set their country to Switzerland).", shippedTitle: "Our Leadership" },
  { path: "/bangladesh/projects-and-programs", label: "Bangladesh – Projects & Programs", group: "Built-in pages", editableBody: false, builtInNote: "Edit the projects in Content → Projects (set the country to Bangladesh).", shippedTitle: "Projects & programs" },
  { path: "/kenya/projects-and-programs", label: "Kenya – Projects & Programs", group: "Built-in pages", editableBody: false, builtInNote: "Edit the projects in Content → Projects (set the country to Kenya).", shippedTitle: "Projects & programs" },
  { path: "/switzerland/contact-us", label: "Switzerland – Contact Us", group: "Built-in pages", editableBody: false, builtInNote: "Office details — banners in Site content → Page banners.", shippedTitle: "Contact Us" },
  { path: "/bangladesh/contact-us", label: "Bangladesh – Contact Us", group: "Built-in pages", editableBody: false, builtInNote: "Office details — banners in Site content → Page banners.", shippedTitle: "Contact Us" },
  { path: "/kenya/contact-us", label: "Kenya – Contact Us", group: "Built-in pages", editableBody: false, builtInNote: "Office details — banners in Site content → Page banners.", shippedTitle: "Contact Us" },
];

export function listSitePages(): PageEntry[] {
  const interior: PageEntry[] = snapshots.map((snapshot) => ({
    path: `/${snapshot.path}`,
    label: snapshot.title,
    group: "Interior pages" as const,
    editableBody: true,
    shippedTitle: snapshot.title,
  }));
  return [...interior, ...BUILT_IN].sort((a, b) => a.path.localeCompare(b.path));
}

export type PageOverride = {
  title?: string;
  image?: string;
  intro?: string;
  html?: string;
  ctaEnabled?: boolean;
};

/** The shipped body of a page, straight from the repository. */
export function shippedPageBody(path: string): string {
  const key = path.replace(/^\//, "");
  return getSnapshot(key)?.html ?? "";
}

export const getPageOverride = cache(async (path: string): Promise<PageOverride> => {
  const content = await getSiteContent();
  const key = path.startsWith("/") ? path : `/${path}`;
  return (content.pages?.[key] as PageOverride | undefined) ?? {};
});

/** The body the website should render: the saved copy when there is one. */
export async function getPageBody(path: string): Promise<{ html: string; edited: boolean }> {
  const override = await getPageOverride(path);
  const shipped = shippedPageBody(path);
  if (override.html && override.html.trim()) return { html: override.html, edited: true };
  return { html: shipped, edited: false };
}

export async function listPageStates(): Promise<
  { entry: PageEntry; override: PageOverride; edited: boolean }[]
> {
  const content: SiteContent = await getSiteContent();
  return listSitePages().map((entry) => {
    const override = (content.pages?.[entry.path] as PageOverride | undefined) ?? {};
    const edited = Boolean(
      (override.html && override.html.trim()) || override.title || override.image || override.intro || override.ctaEnabled === false,
    );
    return { entry, override, edited };
  });
}
