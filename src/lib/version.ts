/**
 * The single source of truth for the application version.
 *
 * Bumped by hand alongside meaningful changes and shown in the admin footer,
 * on the System Health screen and in the public site footer (optional, can be
 * switched off in Site Content → Footer).
 *
 * Format: MAJOR.MINOR.PATCH — see CHANGELOG below for what each release meant.
 */

export const APP_VERSION = "2.1.0";
export const APP_VERSION_DATE = "2026-12-24";

export type Release = { version: string; date: string; title: string; notes: string[] };

/** Newest first. Shown under Dashboard → At a Glance and Tools → Version. */
export const CHANGELOG: Release[] = [
  {
    version: "2.1.0",
    date: "2026-12-24",
    title: "The rest of the main menu, a modern team page, smooth scrolling and a refined admin",
    notes: [
      "Every page of the main menu now exists: Projects & Programs, Reports & Publications, Impact Stories, Photo Gallery, Video Gallery, EOI & Tender, plus the Bangladesh, Kenya and Switzerland country pages with their own leadership, projects and contact pages — previously these redirected elsewhere",
      "New admin managers for Team, Projects, Thematic Areas, Reports & Publications, EOI & Tenders, Photo Gallery and FAQs — every list on the public site is now editable",
      "New Pages screen: any interior page can be rewritten in full, with a live preview, and restored to the original at any time",
      "Our Leadership rebuilt: featured leaders with full biographies, a modern card grid with country filters, search and a biography dialog, plus country, board and role for every person",
      "Smooth momentum scrolling and richer scroll animations, with parallax and staggered reveals, on the public website",
      "Menu redesign: animated underline, staggered mega menu with caption plates, scroll-aware header and an animated mobile drawer",
      "Images are resized and compressed in the browser before upload, with configurable limits under Settings → Performance",
      "Admin UI pass: real input borders on every field, a consistent type and spacing scale, tighter gaps, sized buttons and a proper dark theme",
      "Application version number shown in the admin footer and on the System Health screen, with release notes",
    ],
  },
  {
    version: "2.0.0",
    date: "2026-12-24",
    title: "Full site control, Media Library, menus and a mobile-first admin",
    notes: [
      "Every word, image and list on the public website is editable from Site Content",
      "Design editor with colours, fonts, spacing, custom CSS and a live preview",
      "WordPress-style Media Library with upload, edit, replace, usage report and delete",
      "Menu manager with four locations, nesting, reordering and per-item on/off switches",
      "Mobile-first admin: drawer menu, bottom tab bar and card-style tables",
      "WordPress trash, restore, quick edit, duplicate and revision restore for posts",
    ],
  },
  {
    version: "1.0.0",
    date: "2026-12-24",
    title: "WordPress-style admin and first production deployment",
    notes: [
      "Administration area redesigned to look and behave like wp-admin",
      "Deployed to Vercel with a Supabase PostgreSQL database",
      "Role-based permissions, audit log, approval workflow and analytics",
    ],
  },
];

/** "2.1.0" → "v2.1.0 (24 Dec 2026)" */
export function versionLabel(): string {
  const date = new Date(APP_VERSION_DATE);
  const formatted = Number.isNaN(date.getTime())
    ? APP_VERSION_DATE
    : date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  return `v${APP_VERSION} · ${formatted}`;
}
