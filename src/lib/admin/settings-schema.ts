/**
 * The settings screen, described as data.
 *
 * Every group below becomes a card of fields in admin → Settings. Keeping the
 * description here rather than in the page means a new setting is one line, the
 * search box can look through all of them, and every field automatically gets a
 * "changed from default" marker and its own reset button.
 */

export type SettingFieldType = "text" | "email" | "url" | "number" | "toggle" | "select" | "textarea" | "time";

export type SettingField = {
  /** Key inside the settings group. */
  key: string;
  label: string;
  type: SettingFieldType;
  hint?: string;
  options?: { value: string; label: string }[];
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
  /** Shown in the summary at the top of the screen. */
  featured?: boolean;
};

export type SettingGroup = {
  /** The settings row this card writes to (see DEFAULT_SETTINGS). */
  group: string;
  title: string;
  description: string;
  /** The tab it belongs to. */
  tab: string;
  fields: SettingField[];
  /** Link to the screen that owns this area in more depth. */
  moreHref?: string;
  moreLabel?: string;
};

export type SettingTab = { key: string; label: string; description: string };

export const SETTING_TABS: SettingTab[] = [
  { key: "general", label: "General", description: "Identity, locale and how the website presents itself." },
  { key: "maintenance", label: "Maintenance mode", description: "Take the website offline for visitors, with a designed holding screen." },
  { key: "reading", label: "Reading & dates", description: "Dates, times, lists and what appears on articles." },
  { key: "media", label: "Media & uploads", description: "What happens to a picture between your computer and the media library." },
  { key: "seo", label: "Search & sharing", description: "How the website appears in search results and when a page is shared." },
  { key: "email", label: "Email & alerts", description: "Who gets told about what, and where the messages come from." },
  { key: "performance", label: "Performance", description: "Caching, pagination and loading behaviour." },
  { key: "security", label: "Security", description: "Passwords, sessions and sign-in protection." },
  { key: "privacy", label: "Privacy", description: "Consent, retention and what happens when data is erased." },
  { key: "advanced", label: "Advanced", description: "Custom code, indexing switches and diagnostics." },
];

export const SETTING_GROUPS: SettingGroup[] = [
  /* ------------------------------------------------------------ general */
  {
    group: "identity",
    title: "Website identity",
    description: "The name, logo and contact details used across the website and in outgoing email.",
    tab: "general",
    moreHref: "/admin/website",
    moreLabel: "Open the full identity editor",
    fields: [
      { key: "siteName", label: "Website name", type: "text", featured: true },
      { key: "siteTagline", label: "Tagline", type: "text" },
      { key: "organizationName", label: "Legal organisation name", type: "text" },
      { key: "organizationDescription", label: "Organisation description", type: "textarea", hint: "Used by search engines and in structured data." },
      { key: "email", label: "Public email address", type: "email", featured: true },
      { key: "phone", label: "Telephone", type: "text" },
      { key: "address", label: "Address", type: "text" },
      { key: "officeHours", label: "Office hours", type: "text" },
      { key: "registration", label: "Registration line", type: "text", hint: "Shown in the footer of legal pages." },
      { key: "copyright", label: "Copyright line", type: "text" },
      { key: "mapsQuery", label: "Map search term", type: "text", hint: "Used to centre the map on the contact page." },
    ],
  },

  /* ----------------------------------------------------------- reading */
  {
    group: "reading",
    title: "Dates, times and lists",
    description: "How the website formats dates and how much it shows at once.",
    tab: "reading",
    fields: [
      {
        key: "timezone",
        label: "Time zone",
        type: "select",
        featured: true,
        options: [
          { value: "Europe/Zurich", label: "Europe/Zurich (CET)" },
          { value: "Asia/Dhaka", label: "Asia/Dhaka (BST)" },
          { value: "Africa/Nairobi", label: "Africa/Nairobi (EAT)" },
          { value: "UTC", label: "UTC" },
          { value: "Europe/London", label: "Europe/London" },
          { value: "America/New_York", label: "America/New_York" },
        ],
      },
      {
        key: "dateFormat",
        label: "Date format",
        type: "select",
        options: [
          { value: "dd MMM yyyy", label: "24 Dec 2026" },
          { value: "dd/MM/yyyy", label: "24/12/2026" },
          { value: "MM/dd/yyyy", label: "12/24/2026" },
          { value: "yyyy-MM-dd", label: "2026-12-24" },
          { value: "MMMM d, yyyy", label: "December 24, 2026" },
        ],
      },
      {
        key: "timeFormat",
        label: "Time format",
        type: "select",
        options: [
          { value: "HH:mm", label: "24-hour (14:30)" },
          { value: "hh:mm a", label: "12-hour (2:30 pm)" },
        ],
      },
      {
        key: "weekStartsOn",
        label: "Week starts on",
        type: "select",
        options: [
          { value: "monday", label: "Monday" },
          { value: "sunday", label: "Sunday" },
        ],
      },
      {
        key: "language",
        label: "Website language",
        type: "select",
        options: [
          { value: "en", label: "English" },
          { value: "bn", label: "বাংলা (Bengali)" },
          { value: "de", label: "Deutsch (German)" },
          { value: "fr", label: "Français (French)" },
        ],
      },
      { key: "postsPerPage", label: "Articles per page", type: "number", min: 3, max: 60, featured: true },
      { key: "excerptLength", label: "Summary length (characters)", type: "number", min: 40, max: 600 },
      { key: "showAuthor", label: "Show the author on articles", type: "toggle" },
      { key: "showDate", label: "Show the publication date", type: "toggle" },
      { key: "showReadingTime", label: "Show the reading time", type: "toggle" },
      { key: "breadcrumbs", label: "Show the breadcrumb trail", type: "toggle" },
    ],
  },

  /* ------------------------------------------------------------- media */
  {
    group: "uploads",
    title: "Image uploads",
    description: "Every picture is resized and compressed in the browser before it is uploaded, so a photo straight off a phone camera arrives a fraction of its original size.",
    tab: "media",
    fields: [
      { key: "optimiseImages", label: "Optimise pictures on upload", type: "toggle", featured: true },
      { key: "maxImageEdge", label: "Longest edge (pixels)", type: "number", min: 600, max: 4000, step: 100, hint: "2000 px is sharp on any screen." },
      { key: "imageQuality", label: "Quality (%)", type: "number", min: 40, max: 100, step: 5, hint: "80–85 is the sweet spot: visibly identical, far smaller." },
      { key: "skipBelowKb", label: "Leave pictures under (KB) alone", type: "number", min: 0, max: 2048, step: 10 },
    ],
    moreHref: "/admin/media",
    moreLabel: "Open the media library",
  },

  /* --------------------------------------------------------------- seo */
  {
    group: "seo",
    title: "Search engines & social sharing",
    description: "How the website appears in Google and when somebody shares a page.",
    tab: "seo",
    moreHref: "/admin/site-content?section=seo",
    moreLabel: "Full SEO editor with preview",
    fields: [
      { key: "defaultTitle", label: "Default page title", type: "text", featured: true },
      { key: "titleTemplate", label: "Title pattern", type: "text", hint: "Use %s where the page title should go." },
      { key: "description", label: "Default description", type: "textarea", hint: "Around 150 characters reads best in search results." },
      { key: "keywords", label: "Keywords", type: "text", hint: "Comma separated." },
      { key: "ogImage", label: "Default share image", type: "url", hint: "1200 × 630 works everywhere." },
      { key: "twitterHandle", label: "X / Twitter handle", type: "text", placeholder: "@handle" },
      { key: "allowIndexing", label: "Allow search engines to index the site", type: "toggle", featured: true },
      { key: "googleSiteVerification", label: "Google Search Console verification", type: "text" },
      { key: "googleAnalyticsId", label: "Google Analytics ID", type: "text", placeholder: "G-XXXXXXXXXX" },
    ],
  },

  /* ------------------------------------------------------------- email */
  {
    group: "email",
    title: "Email & notification settings",
    description: "Used for alerts from the notification centre. SMTP credentials live under Integrations.",
    tab: "email",
    moreHref: "/admin/integrations",
    moreLabel: "Configure SMTP",
    fields: [
      { key: "fromName", label: "From name", type: "text", featured: true },
      { key: "fromEmail", label: "From email", type: "email", featured: true },
      { key: "adminAlertEmail", label: "Administrator alert email", type: "email" },
      { key: "notifyNewMessage", label: "Notify on a new contact message", type: "toggle" },
      { key: "notifyNewDonation", label: "Notify on a new donation", type: "toggle" },
      { key: "notifyBackup", label: "Notify when a backup finishes", type: "toggle" },
      { key: "notifySecurity", label: "Notify on security alerts", type: "toggle" },
      { key: "notifyNewUser", label: "Notify when a user is added", type: "toggle" },
      { key: "notifyFailedLogin", label: "Notify on a locked account", type: "toggle" },
      {
        key: "digestFrequency",
        label: "Summary email",
        type: "select",
        options: [
          { value: "off", label: "Never" },
          { value: "daily", label: "Once a day" },
          { value: "weekly", label: "Once a week" },
        ],
      },
      { key: "digestHour", label: "Send the summary at (hour, 0–23)", type: "number", min: 0, max: 23 },
    ],
  },

  /* ------------------------------------------------------- performance */
  {
    group: "performance",
    title: "Performance settings",
    description: "How much is cached and how lists are split up.",
    tab: "performance",
    fields: [
      { key: "cacheTtlMinutes", label: "Cache lifetime (minutes)", type: "number", min: 0, max: 1440, featured: true, hint: "0 disables caching." },
      { key: "paginateSize", label: "Admin list page size", type: "number", min: 5, max: 100 },
      { key: "lazyLoadImages", label: "Lazy-load images below the fold", type: "toggle" },
      { key: "preloadHero", label: "Preload the homepage hero image", type: "toggle" },
      { key: "compressResponses", label: "Compress responses", type: "toggle" },
      { key: "prefetchLinks", label: "Prefetch links in the admin", type: "toggle", hint: "Loads the next screen while you are still looking at this one." },
    ],
  },

  /* ---------------------------------------------------------- security */
  {
    group: "security",
    title: "Security configuration",
    description: "Password rules, sessions and sign-in protection. Enforced across the whole admin.",
    tab: "security",
    moreHref: "/admin/security",
    moreLabel: "Open the security centre",
    fields: [
      { key: "sessionHours", label: "Session lifetime (hours)", type: "number", min: 1, max: 168, featured: true },
      { key: "maxFailedAttempts", label: "Lock the account after (attempts)", type: "number", min: 3, max: 20 },
      { key: "lockMinutes", label: "Lock-out duration (minutes)", type: "number", min: 1, max: 1440 },
      { key: "forceLogoutMinutes", label: "Sign out after inactivity (minutes, 0 = never)", type: "number", min: 0, max: 720 },
      { key: "twoFactorRequired", label: "Require two-factor authentication for administrators", type: "toggle", featured: true },
      { key: "allowNewRegistrations", label: "Allow new accounts to be created from the sign-in page", type: "toggle" },
      { key: "auditRetentionDays", label: "Keep the audit log for (days)", type: "number", min: 30, max: 3650 },
    ],
  },

  /* ----------------------------------------------------------- privacy */
  {
    group: "privacy",
    title: "Privacy configuration",
    description: "Cookie consent, retention and what happens when somebody asks to be erased.",
    tab: "privacy",
    moreHref: "/admin/privacy",
    moreLabel: "Open the privacy module",
    fields: [
      { key: "cookieConsent", label: "Show a cookie notice", type: "toggle", featured: true },
      { key: "cookieMessage", label: "Cookie notice wording", type: "textarea" },
      { key: "privacyPolicyUrl", label: "Privacy policy address", type: "text" },
      { key: "dataRetentionMonths", label: "Keep contact messages for (months)", type: "number", min: 1, max: 120 },
      { key: "anonymiseOnErase", label: "Anonymise rather than delete on an erasure request", type: "toggle" },
      { key: "trackVisits", label: "Count page visits for the analytics screen", type: "toggle" },
    ],
  },

  /* ---------------------------------------------------------- advanced */
  {
    group: "advanced",
    title: "Custom code & diagnostics",
    description: "Injected into every page. Only add code you understand — a broken script can stop the website rendering.",
    tab: "advanced",
    fields: [
      { key: "headCode", label: "Code inside <head>", type: "textarea", hint: "Analytics, verification tags, fonts." },
      { key: "bodyEndCode", label: "Code before </body>", type: "textarea", hint: "Chat widgets and similar." },
      { key: "customCss", label: "Custom CSS", type: "textarea", hint: "Loaded last, so it wins over everything else." },
      { key: "robotsAllow", label: "Allow the whole site to be crawled (robots.txt)", type: "toggle", featured: true },
      { key: "sitemapEnabled", label: "Publish the XML sitemap", type: "toggle" },
      { key: "adminBar", label: "Show the admin toolbar when signed in on the website", type: "toggle" },
      { key: "publicErrorDetails", label: "Show detailed error messages to visitors", type: "toggle", hint: "Keep this off on a live website." },
    ],
  },
];

/** Fields of the maintenance screen — its own tab, since it has a live preview. */
export const MAINTENANCE_GROUP: SettingGroup = {
  group: "maintenance",
  title: "Maintenance screen",
  description: "Everything a visitor sees while the website is switched off.",
  tab: "maintenance",
  fields: [
    { key: "enabled", label: "Put the website into maintenance mode", type: "toggle", featured: true },
    { key: "title", label: "Headline", type: "text" },
    { key: "eyebrow", label: "Small label above the headline", type: "text" },
    { key: "message", label: "Message", type: "textarea" },
    { key: "autoDisableAt", label: "Reopen automatically at", type: "text", hint: "Format 2026-12-25T09:00 (UTC). Leave empty to reopen by hand." },
    { key: "showCountdown", label: "Show a live countdown to the reopening time", type: "toggle" },
    { key: "showProgress", label: "Show the moving progress bar", type: "toggle" },
    { key: "showLogo", label: "Show the logo", type: "toggle" },
    { key: "showContact", label: "Show a contact address", type: "toggle" },
    { key: "contactLabel", label: "Contact label", type: "text" },
    { key: "contactEmail", label: "Contact email", type: "email", hint: "Leave empty to use the main website address." },
    { key: "showSocial", label: "Show social icons", type: "toggle" },
    { key: "backgroundImage", label: "Background image", type: "url", hint: "Shown softly behind the screen." },
    { key: "accent", label: "Accent colour", type: "text", hint: "A hex colour such as #971512." },
    { key: "allowPaths", label: "Keep these addresses open", type: "text", hint: "Comma separated, e.g. /donation,/contact-us" },
    { key: "footnote", label: "Small print under the message", type: "text" },
    { key: "bypassSignedIn", label: "Signed-in administrators still see the real website", type: "toggle", featured: true },
    { key: "noIndex", label: "Ask search engines to ignore the page while it is up", type: "toggle" },
  ],
};

export const ALL_SETTING_GROUPS: SettingGroup[] = [MAINTENANCE_GROUP, ...SETTING_GROUPS];
