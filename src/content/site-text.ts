/**
 * The small pieces of wording that appear all over the public website.
 *
 * Everything here is the copy that ships with the site. An administrator can
 * rewrite any of it under admin → Site content → Site text; until they do, the
 * website renders exactly this text.
 */

export type SiteText = {
  /* Our Leadership */
  leadershipBannerTitle: string;
  leadershipTeamHeading: string;
  leadershipTeamIntro: string;
  leadershipJoinHeading: string;
  leadershipJoinText: string;
  leadershipJoinButton: string;

  /* Global Presence & countries */
  countryWhatWeDo: string;
  countryWhereElse: string;
  countryLeadershipTitle: string;
  countryProjectsTitle: string;

  /* Projects */
  projectsTitle: string;
  projectsEmptyText: string;
  projectsEmptyHeading: string;

  /* Reports & publications */
  reportsTitle: string;
  reportsHeading: string;
  reportsEmptyText: string;
  reportsDownloadLabel: string;

  /* Tenders */
  tendersTitle: string;
  tendersHeading: string;
  tendersEmptyText: string;
  tendersDownloadLabel: string;

  /* Photo gallery */
  galleryTitle: string;
  galleryEmptyText: string;
  galleryPhotosLabel: string;

  /* Impact stories & blogs */
  storiesTitle: string;
  storiesHeading: string;
  storiesEmptyText: string;

  /* Video gallery */
  videosTitle: string;
  videosEmptyText: string;

  /* Donors & partners */
  partnersHeading: string;
  partnersIntro: string;
  partnersEmptyText: string;

  /* Shared bands and buttons */
  ctaTitle: string;
  ctaLabel: string;
  ctaHref: string;
  contactBandTitle: string;
  contactBandLabel: string;
  donateBandTitle: string;
  donateBandLabel: string;
};

export const DEFAULT_SITE_TEXT: SiteText = {
  leadershipBannerTitle: "Our Leadership",
  leadershipTeamHeading: "Our Team",
  leadershipTeamIntro: "We inspire sustainable growth from the ground up.",
  leadershipJoinHeading: "Want to work with us?",
  leadershipJoinText: "Join a team that works alongside smallholder farmers across Asia and Africa.",
  leadershipJoinButton: "See open positions",

  countryWhatWeDo: "What we do in",
  countryWhereElse: "Where else we work",
  countryLeadershipTitle: "Our Leadership",
  countryProjectsTitle: "Projects & programs",

  projectsTitle: "Projects & programs",
  projectsEmptyHeading: "There are currently no projects to display.",
  projectsEmptyText: "There are currently no projects to display. Stay tuned for exciting updates coming soon!",

  reportsTitle: "Reports & Publications",
  reportsHeading: "Featured Publications",
  reportsEmptyText: "No publications have been published yet.",
  reportsDownloadLabel: "Download PDF",

  tendersTitle: "EOI & Tender",
  tendersHeading: "Tender",
  tendersEmptyText: "There are no open tenders at the moment.",
  tendersDownloadLabel: "Download Tender",

  galleryTitle: "Photo Gallery",
  galleryEmptyText: "No albums have been published yet.",
  galleryPhotosLabel: "photos",

  storiesTitle: "Impact Stories",
  storiesHeading: "Impact Stories",
  storiesEmptyText: "No stories have been published yet.",

  videosTitle: "Video Gallery",
  videosEmptyText: "No videos have been published yet.",

  partnersHeading: "Our donors & partners",
  partnersIntro: "We work with organisations across Asia and Africa.",
  partnersEmptyText: "No partners are listed at the moment.",

  ctaTitle: "Feel free to reach out if you need, any further information.",
  ctaLabel: "Let's Get Started",
  ctaHref: "/contact-us",
  contactBandTitle: "Let's work together",
  contactBandLabel: "Contact us",
  donateBandTitle: "You Can Help—Contribute Today!",
  donateBandLabel: "Donate",
};

export type SiteTextField = { key: keyof SiteText; label: string; hint?: string; multiline?: boolean };

export const SITE_TEXT_GROUPS: { key: string; label: string; description: string; fields: SiteTextField[] }[] = [
  {
    key: "leadership",
    label: "Our Leadership",
    description: "About us → Our Leadership, and the country leadership pages.",
    fields: [
      { key: "leadershipBannerTitle", label: "Page title" },
      { key: "leadershipTeamHeading", label: "Team section heading" },
      { key: "leadershipTeamIntro", label: "Line under the heading", multiline: true },
      { key: "leadershipJoinHeading", label: "“Work with us” heading" },
      { key: "leadershipJoinText", label: "“Work with us” text", multiline: true },
      { key: "leadershipJoinButton", label: "“Work with us” button" },
      { key: "countryLeadershipTitle", label: "Country leadership page title" },
    ],
  },
  {
    key: "countries",
    label: "Global Presence",
    description: "The headings on each country office page.",
    fields: [
      { key: "countryWhatWeDo", label: "“What we do in …” — the words before the country name" },
      { key: "countryWhereElse", label: "“Where else we work”" },
      { key: "countryProjectsTitle", label: "Country projects page title" },
    ],
  },
  {
    key: "projects",
    label: "Projects & Programs",
    description: "The projects list and the message shown while there are no projects.",
    fields: [
      { key: "projectsTitle", label: "Page title" },
      { key: "projectsEmptyHeading", label: "Heading when empty" },
      { key: "projectsEmptyText", label: "Message when empty", multiline: true },
    ],
  },
  {
    key: "reports",
    label: "Reports & Publications",
    description: "The publications page.",
    fields: [
      { key: "reportsTitle", label: "Page title" },
      { key: "reportsHeading", label: "Section heading" },
      { key: "reportsDownloadLabel", label: "Download button label" },
      { key: "reportsEmptyText", label: "Message when empty", multiline: true },
    ],
  },
  {
    key: "tenders",
    label: "EOI & Tenders",
    description: "The tender page.",
    fields: [
      { key: "tendersTitle", label: "Page title" },
      { key: "tendersHeading", label: "Section heading" },
      { key: "tendersDownloadLabel", label: "Download button label" },
      { key: "tendersEmptyText", label: "Message when empty", multiline: true },
    ],
  },
  {
    key: "gallery",
    label: "Photo Gallery & Videos",
    description: "The gallery pages.",
    fields: [
      { key: "galleryTitle", label: "Photo gallery title" },
      { key: "galleryPhotosLabel", label: "Word after the photo count", hint: "e.g. “photos”" },
      { key: "galleryEmptyText", label: "Message when there are no albums", multiline: true },
      { key: "videosTitle", label: "Video gallery title" },
      { key: "videosEmptyText", label: "Message when there are no videos", multiline: true },
    ],
  },
  {
    key: "stories",
    label: "Impact Stories & Blogs",
    description: "The stories listing.",
    fields: [
      { key: "storiesTitle", label: "Page title" },
      { key: "storiesHeading", label: "Section heading" },
      { key: "storiesEmptyText", label: "Message when empty", multiline: true },
    ],
  },
  {
    key: "partners",
    label: "Donors & Partners",
    description: "The logo wall page.",
    fields: [
      { key: "partnersHeading", label: "Section heading" },
      { key: "partnersIntro", label: "Line under the heading", multiline: true },
      { key: "partnersEmptyText", label: "Message when empty", multiline: true },
    ],
  },
  {
    key: "bands",
    label: "Closing bands & buttons",
    description: "The coloured bands and buttons repeated across the website.",
    fields: [
      { key: "ctaTitle", label: "Call-to-action heading", multiline: true },
      { key: "ctaLabel", label: "Call-to-action button" },
      { key: "ctaHref", label: "Call-to-action link" },
      { key: "donateBandTitle", label: "Donate band heading" },
      { key: "donateBandLabel", label: "Donate band button" },
      { key: "contactBandTitle", label: "Contact band heading" },
      { key: "contactBandLabel", label: "Contact band button" },
    ],
  },
];
