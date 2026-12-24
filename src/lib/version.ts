/**
 * The single source of truth for the application version.
 *
 * Bumped by hand alongside meaningful changes and shown in the admin footer,
 * on the System Health screen and in the public site footer (optional, can be
 * switched off in Site Content → Footer).
 *
 * Format: MAJOR.MINOR.PATCH — see CHANGELOG below for what each release meant.
 */

export const APP_VERSION = "2.5.0";
export const APP_VERSION_DATE = "2026-12-24";

export type Release = { version: string; date: string; title: string; notes: string[] };

/** Newest first. Shown under Dashboard → At a Glance and Tools → Version. */
export const CHANGELOG: Release[] = [
  {
    version: "2.5.0",
    date: "2026-12-24",
    title: "Page navigation everywhere — numbered pages and a proper trail, on the website and in the admin",
    notes: [
      "Numbered pagination on every list on the public website: Blogs & Articles, Impact Stories, Reports & Publications, EOI & Tender, Photo Gallery, Video Gallery, Donors & Partners and the leadership team grid. Each shows ‹ 1 2 3 … › with the current page highlighted, plus “Showing 1–12 of 46”. The page number lives in the address (?page=2), so a page can be bookmarked, shared and indexed by Google, and it works even with JavaScript switched off",
      "Breadcrumbs on every public page are now also described to search engines, so Google can show the trail in its results",
      "Skip-to-content link added for keyboard and screen-reader users — press Tab once on any page and jump straight past the menu",
      "Newer / older article cards at the bottom of every blog post, so readers can keep reading without going back to the list",
      "“On this page” jump links on long pages — currently the leadership page, which now jumps straight to Leadership or Our Team",
      "A breadcrumb trail now runs across the top of every admin screen (Dashboard › Website Management › Projects, and so on), showing exactly where you are; it follows the URL automatically and is tappable on a phone",
      "Pagination in the admin as well: Projects, Reports, Tenders, Gallery, Partners, Team, FAQs and Thematic Areas now page through long lists 20 at a time instead of loading everything at once, and Users, Notifications, Approvals and Backups do the same with the page number in the address",
      "Paging keeps its place: moving an item up or down, the position numbers and the “first item” protection all stay correct on page 2 and beyond, and the list scrolls itself back into view when you turn a page",
      "All of it works on a phone — the pagers wrap onto two lines instead of overflowing, and the breadcrumb trail scrolls sideways rather than pushing the layout apart",
    ],
  },
  {
    version: "2.4.2",
    date: "2026-12-24",
    title: "The original menu is back, and everything on the page now lines up",
    notes: [
      "The public menu has been put back exactly as it was in 2.3.0 — the earlier design was preferred. The mega menu, the sliding red underline, the mobile drawer and the search bar all behave as they did before",
      "Alignment fixed across the whole website. The header used to sit hard against the edges of the screen while every section of the page below sat inside a centred 1440px column, so the logo and the menu never lined up with the content — on a wide screen the logo was almost 300px to the left of the page. Header, hero, every section and the footer now share exactly the same left and right edge at every screen size",
      "The homepage headline now starts on the same line as the menu and the sections below it, instead of sitting at its own margin",
      "The menu sits centred in the header bar, with the logo on the left and the buttons on the right, in columns of equal width — so it stays centred instead of being pushed up against the Contact button",
      "Fixed the menu sliding sideways as you scrolled: the search button that appears in the main bar used to push everything along. Its place is now reserved, so nothing moves",
      "Fixed a small-screen detail: the header content and the page content were 5px apart on a phone; they now match exactly",
      "Fixed: switching the top bar off used to leave the desktop header with no search button at all. Search is now always reachable",
    ],
  },
  {
    version: "2.4.1",
    date: "2026-12-24",
    title: "Fixed: the website could stay stuck on the maintenance screen after the switch was turned off",
    notes: [
      "Fixed a fault where turning maintenance mode OFF in Settings → Maintenance mode left the public website behind the maintenance screen. The older switch on the Security and System screens was being combined with the new one using “or”, so once it had been switched on it kept the whole website hidden no matter what the real switch said",
      "There is now one authoritative switch. When the maintenance settings have been saved, they are the only thing that decides whether the website is up; the older switch is consulted only on a site that has never saved the new settings, so an upgrade cannot end a maintenance period early",
      "Switching maintenance mode on or off from ANY screen — Settings, Security, Site Health or the new dashboard — now keeps both stored switches in step, so they can never disagree again",
      "The dashboard, the settings centre, the Security screen and Site Health now all report the same state as the public website",
    ],
  },
  {
    version: "2.4.0",
    date: "2026-12-24",
    title: "A far more capable admin and a redesigned public menu",
    notes: [
      "Dashboard rebuilt around three questions: is the website healthy, what needs my attention, and where do I go next — with a live status strip, six real figures, a health list that links straight to the fix, quick actions and the recent audit trail",
      "Command palette (⌘K or Ctrl+K) everywhere in the admin: search every screen, every quick action and your content in one box, with arrow keys, Enter, and a “Recently used” list that remembers what you actually use",
      "Toast notifications replace the old top-of-page messages: confirmations and errors slide in at the bottom right, stack, carry a link to what changed and dismiss themselves",
      "Keyboard shortcuts throughout the admin: ⌘K or / to search, G then D/C/W/S to jump, N for a new article, ? for a shortcut card, Esc to close anything",
      "The sidebar can be filtered by typing, so a long menu becomes a short one in a second",
      "(The menu redesign that briefly shipped in 2.4.0 was taken back out in 2.4.2 at the client's request — the original menu is back.)",
    ],
  },
  {
    version: "2.3.0",
    date: "2026-12-24",
    title: "Modern maintenance mode, a slimmer header and footer, and a much richer settings centre",
    notes: [
      "Maintenance mode rebuilt: a designed full-screen holding page with the logo, a breathing accent, a live countdown to the reopening time, contact details and social links — all of it editable",
      "Switching maintenance mode on now takes effect on the very next page load, on every single page of the website. Previously about a dozen public pages were served from a copy baked at build time and never showed the maintenance screen",
      "Maintenance mode can reopen itself at a time you choose, can keep chosen addresses open, asks search engines to come back later, and never locks out a signed-in administrator",
      "Fixed a security hole in the maintenance gate: it used to let anybody past by setting a cookie with the right name. The session is now properly validated",
      "The top bar — and the social icons in it — fold away on a computer screen once you scroll down, so the sticky header stays slim. The search button moves into the main bar so nothing is lost",
      "The footer is now compact: logo, one line of links and the copyright, about a third of the height. The tall layout is still available with one switch",
      "“Our Global Presence” removed from the homepage",
      "Settings centre rebuilt: ten tabs and ninety settings with a search box that looks through all of them, a clear “changed” marker on anything that differs from its original value, a reset button per card, and settings import as well as export",
      "New setting groups: Maintenance mode, Reading & dates, and Advanced (custom CSS, head and body code, robots and sitemap switches) — and the new ones actually take effect on the public website",
    ],
  },
  {
    version: "2.2.0",
    date: "2026-12-24",
    title: "The admin now shows exactly what the website shows — nothing is hidden in the code any more",
    notes: [
      "The website's own content is written into the database automatically the first time the site or the admin is opened, so Team / Our Leadership, Donors & Partners, Thematic Areas, FAQs, Publications, Tenders, Photo Gallery, Projects and the menus are already listed in the admin instead of showing an empty screen with an Import button",
      "The database is now the single source of truth: whatever the admin lists is exactly what visitors see, and deleting the last item really does empty that section — nothing silently reappears",
      "New “Everything on your website” screen: every public page and every list with its live item count and a direct link to the admin screen that owns it",
      "New Donors & Partners manager and a rebuilt public Donors & Partners page driven by it — add a donor, upload a logo, set a link, reorder or hide any of the 50 partners",
      "New Website wording screen: every remaining hardcoded heading, empty-state message and button label can be rewritten, with a per-group “Restore original”",
      "Every content manager states plainly that the list is the website, with a live link to the public page and a “Restore the original” button",
      "Every admin screen now has a loading skeleton, so navigation shows the shape of the page instantly instead of freezing",
      "Admin navigation speeded up: menu links are prefetched in the background and on hover, and a slim progress bar confirms each click",
      "Visual polish across the admin: softer surfaces, a clearer active state in the sidebar, calmer tables, consistent buttons and gentle motion that respects reduced-motion settings",
    ],
  },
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
