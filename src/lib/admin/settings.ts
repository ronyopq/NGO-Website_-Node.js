import { eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { settings } from "@/db/schema";

/** Website configuration defaults — identical to the live frontend, so nothing changes until an admin edits them. */
export const DEFAULT_SETTINGS = {
  identity: {
    siteName: "Sustainable Agriculture Foundation",
    siteTagline: "Our 45-year legacy as a Swiss-based Foundation",
    organizationName: "Sustainable Agriculture Foundations International Association (SAFIA)",
    organizationDescription:
      "SAF delivers demand-led innovations in agriculture, ensuring sustainable market access for smallholder farmers across Asia and Africa.",
    logoUrl: "https://dashboard.susagfoundation.org/wp-content/uploads/2025/02/saf-logo.svg",
    logoFooterUrl: "https://dashboard.susagfoundation.org/wp-content/uploads/2025/02/saf-logo-footer.svg",
    faviconUrl: "/icon.svg",
    address: "Basel, Switzerland",
    phone: "+41 61 323 23 23",
    email: "info@susagfoundation.org",
    officeHours: "Monday – Friday, 09:00 – 17:00 CET",
    registration: "Registered in Switzerland as a not-for-profit association.",
    copyright: `© ${new Date().getFullYear()}`,
    mapsQuery: "Basel, Switzerland",
  },
  appearance: {
    primaryColor: "#971512",
    secondaryColor: "#236C5A",
    accentColor: "#39B295",
    backgroundColor: "#FFFFFF",
    surfaceColor: "#FAF9F5",
    textColor: "#1C1917",
    headingColor: "#1C1917",
    borderColor: "#EBEAEA",
    headingFont: "Poppins",
    bodyFont: "Poppins",
    baseFontSize: "16px",
    containerWidth: "1440px",
    sectionSpacing: "100px",
    borderRadius: "8px",
  },
  header: {
    showTopBar: true,
    showSocialIcons: true,
    showSearch: true,
    stickyHeader: true,
    contactLabel: "Contact Us",
    contactHref: "/contact-us",
  },
  footer: {
    showNewsletter: true,
    donateLabel: "Donate",
    donateHref: "/donation",
    background: "#151312",
    copyrightText: `© ${new Date().getFullYear()} Sustainable Agriculture Foundation. All rights reserved.`,
  },
  homepage: {
    hero: true,
    globalPresence: true,
    ourWork: true,
    about: true,
    visionMission: true,
    impact: true,
    directorQuote: true,
    videos: true,
    sdgs: true,
    partners: true,
    blogs: true,
    cta: true,
  },
  email: {
    fromName: "Sustainable Agriculture Foundation",
    fromEmail: "no-reply@susagfoundation.org",
    adminAlertEmail: "info@susagfoundation.org",
    notifyNewMessage: true,
    notifyNewDonation: true,
    notifyBackup: true,
    notifySecurity: true,
    notifyNewUser: false,
    notifyFailedLogin: true,
    digestFrequency: "weekly",
    digestHour: 8,
  },
  security: {
    passwordPolicy: { minLength: 10, requireUpper: true, requireNumber: true, requireSymbol: true },
    sessionHours: 8,
    maxFailedAttempts: 5,
    lockMinutes: 15,
    twoFactorRequired: false,
    allowNewRegistrations: false,
    forceLogoutMinutes: 0,
    auditRetentionDays: 365,
  },
  backup: {
    schedule: "weekly",
    scheduleHour: 2,
    retainCount: 10,
    includeDatabase: true,
    includeContent: true,
    includeMedia: true,
    storageTarget: "local-private",
    remoteTarget: "",
  },
  performance: {
    cacheTtlMinutes: 10,
    lazyLoadImages: true,
    paginateSize: 20,
    preloadHero: true,
    compressResponses: true,
    prefetchLinks: true,
  },
  /** What happens to a picture between the phone and the media library. */
  uploads: {
    optimiseImages: true,
    maxImageEdge: 2000,
    imageQuality: 82,
    skipBelowKb: 180,
  },
  privacy: {
    privacyPolicyUrl: "/about-us",
    cookieConsent: false,
    cookieMessage: "We use cookies to improve your experience of our website.",
    dataRetentionMonths: 24,
    anonymiseOnErase: true,
    trackVisits: true,
  },
  /** Editable copy, images and lists for every public page (see src/lib/site-content.ts). */
  content: {} as Record<string, unknown>,
  /** Design tokens injected as CSS variables on the public website. */
  design: {
    primaryColor: "#971512",
    secondaryColor: "#236C5A",
    accentColor: "#39B295",
    backgroundColor: "#FFFFFF",
    surfaceColor: "#FAF9F5",
    textColor: "#1C1917",
    headingColor: "#1C1917",
    mutedColor: "#6B6560",
    borderColor: "#EBEAEA",
    headerBackground: "#FFFFFF",
    headerTextColor: "#1C1917",
    topBarBackground: "#151312",
    topBarTextColor: "#EDE9E4",
    footerBackground: "#151312",
    footerTextColor: "#D8D2CB",
    buttonTextColor: "#FFFFFF",
    linkColor: "#971512",
    headingFont: "Poppins",
    bodyFont: "Poppins",
    baseFontSize: "16px",
    headingWeight: "700",
    headingLetterSpacing: "-0.01em",
    lineHeight: "1.7",
    containerWidth: "1440px",
    sectionSpacing: "100px",
    headerHeight: "80px",
    logoHeight: "52px",
    borderRadius: "8px",
    buttonRadius: "9999px",
    buttonStyle: "pill",
    cardShadow: "soft",
    customCss: "",
    customHeadHtml: "",
  },
  /** Global navigation switches — the on/off side of menu management. */
  navigation: {
    enableHeader: true,
    enableTopBar: true,
    enablePrimaryMenu: true,
    enableSearch: true,
    enableDonateButton: true,
    donateLabel: "Donate",
    donateHref: "/donation",
    stickyHeader: true,
    enableFooter: true,
    enableFooterMenus: true,
    enableMobileMenu: true,
    enableBreadcrumbs: true,
    enableCtaBand: true,
  },
  /** Search engine and social sharing defaults for every public page. */
  seo: {
    titleTemplate: "%s - Sustainable Agriculture Foundation",
    defaultTitle: "Sustainable Agriculture Foundation",
    description:
      "The Sustainable Agriculture Foundation (SAF), formerly the Syngenta Foundation for Sustainable Agriculture, builds on a 45-year legacy as a Swiss-based not-for-profit delivering demand-led innovations in agriculture.",
    keywords: "SAF, sustainable agriculture, smallholder farmers, NGO, Switzerland, Bangladesh, Kenya",
    ogImage: "https://dashboard.susagfoundation.org/wp-content/uploads/2025/02/who-we-are-scaled.jpg",
    twitterHandle: "",
    googleAnalyticsId: "",
    googleSiteVerification: "",
    allowIndexing: true,
    showSitemap: true,
  },
  /** Public forms (contact, donation, newsletter). */
  forms: {
    contactEnabled: true,
    contactRecipient: "info@susagfoundation.org",
    contactSuccessMessage: "Thank you for contacting us. A member of the team will reply shortly.",
    donationEnabled: true,
    donationCurrency: "USD",
    donationAmounts: [25, 50, 100, 250, 500],
    donationSuccessMessage: "Thank you for your generosity. Your donation has been recorded.",
    newsletterEnabled: true,
    newsletterSuccessMessage: "You are subscribed. Thank you for staying in touch.",
    recaptchaEnabled: false,
  },
  system: {
    maintenanceMode: false,
    maintenanceMessage: "The website is temporarily unavailable for scheduled maintenance. Please try again shortly.",
    stopScheduledPublishing: false,
  },
  /**
   * Everything about the maintenance screen. Switching the mode on takes effect
   * on the very next page load of the public website — there is no cache to wait
   * for — and administrators who are signed in keep browsing the real site.
   */
  maintenance: {
    enabled: false,
    title: "We’ll be back shortly",
    message: "We are making a few improvements to the website and will be online again very soon. Thank you for your patience.",
    eyebrow: "Scheduled maintenance",
    /** ISO date-time. When set and the time passes, the site reopens by itself. */
    autoDisableAt: "",
    showCountdown: true,
    showContact: true,
    contactLabel: "Need to reach us?",
    contactEmail: "",
    showSocial: true,
    showLogo: true,
    showProgress: true,
    backgroundImage: "",
    accent: "#971512",
    /** Paths that stay open for everybody, comma separated — e.g. "/donation,/api/health". */
    allowPaths: "",
    /** Kept out of search results while the screen is up. */
    noIndex: true,
    /** Shown under the message, in small type. */
    footnote: "Administrators can still sign in and use the website normally.",
    bypassSignedIn: true,
  },
  /** Reading & locale — how dates, times and lists are presented. */
  reading: {
    timezone: "Europe/Zurich",
    dateFormat: "dd MMM yyyy",
    timeFormat: "HH:mm",
    weekStartsOn: "monday",
    language: "en",
    postsPerPage: 12,
    excerptLength: 180,
    showAuthor: true,
    showDate: true,
    showReadingTime: false,
    breadcrumbs: true,
  },
  /** Extras that make the site behave well in the wild. */
  advanced: {
    headCode: "",
    bodyEndCode: "",
    customCss: "",
    robotsAllow: true,
    sitemapEnabled: true,
    adminBar: true,
    publicErrorDetails: false,
    gracefulImages: true,
  },
  siteText: {
    leadershipTeamHeading: "",
  },
};

export type SettingsKey = keyof typeof DEFAULT_SETTINGS;

export type SettingsShape = {
  [K in SettingsKey]: (typeof DEFAULT_SETTINGS)[K] extends object
    ? Record<string, unknown> & (typeof DEFAULT_SETTINGS)[K]
    : (typeof DEFAULT_SETTINGS)[K];
};

function merge<T extends Record<string, unknown>>(base: T, patch: unknown): T {
  if (!patch || typeof patch !== "object") return base;
  const out: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(patch as Record<string, unknown>)) {
    if (v === undefined) continue;
    const current = out[k];
    if (current && typeof current === "object" && !Array.isArray(current) && v && typeof v === "object" && !Array.isArray(v)) {
      out[k] = merge(current as Record<string, unknown>, v);
    } else {
      out[k] = v;
    }
  }
  return out as T;
}

export async function getSettings(): Promise<SettingsShape> {
  const result = {} as SettingsShape;
  for (const key of Object.keys(DEFAULT_SETTINGS) as SettingsKey[]) {
    // @ts-expect-error dynamic assignment of defaults
    result[key] = { ...DEFAULT_SETTINGS[key] };
  }
  try {
    const rows = await db.select().from(settings);
    for (const row of rows) {
      const key = row.key as SettingsKey;
      if (!(key in DEFAULT_SETTINGS)) continue;
      // @ts-expect-error dynamic merge of stored values
      result[key] = merge(DEFAULT_SETTINGS[key] as Record<string, unknown>, row.value);
    }
  } catch (error) {
    console.error("getSettings failed", error);
  }
  return result;
}

export async function getSetting<K extends SettingsKey>(key: K): Promise<SettingsShape[K]> {
  const all = await getSettings();
  return all[key];
}

export async function saveSetting<K extends SettingsKey>(
  key: K,
  value: Partial<(typeof DEFAULT_SETTINGS)[K]>,
  updatedBy: string,
): Promise<void> {
  const merged = merge(DEFAULT_SETTINGS[key] as Record<string, unknown>, value);
  await db
    .insert(settings)
    .values({ key, value: merged, updatedBy, updatedAt: new Date() })
    .onConflictDoUpdate({ target: settings.key, set: { value: merged, updatedBy, updatedAt: new Date() } });
}

/**
 * The one place maintenance mode is switched on or off.
 *
 * There are two stored switches: `maintenance.enabled` (the real one, edited in
 * Settings → Maintenance mode) and the older `system.maintenanceMode` used by
 * the Security and System screens. They used to be able to disagree, and the
 * old one won — so a website could stay stuck behind the maintenance screen
 * even after the switch had been turned off. Every writer goes through here so
 * the two can never drift apart again.
 */
export async function setMaintenanceEnabled(
  enabled: boolean,
  updatedBy: string,
  extra?: Partial<Record<string, unknown>>,
): Promise<void> {
  const maintenance = (await getSetting("maintenance")) as unknown as Record<string, unknown>;
  await saveSetting("maintenance", { ...maintenance, ...(extra ?? {}), enabled } as never, updatedBy);
  const system = (await getSetting("system")) as unknown as Record<string, unknown>;
  await saveSetting("system", { ...system, maintenanceMode: enabled } as never, updatedBy);
}

export async function getSettingRow(key: string) {
  const rows = await db.select().from(settings).where(eq(settings.key, key)).limit(1);
  return rows[0] ?? null;
}

export async function deleteSetting(key: string) {
  await db.delete(settings).where(eq(settings.key, key));
}

export async function getSettingRows(keys: string[]) {
  if (keys.length === 0) return [];
  return db.select().from(settings).where(inArray(settings.key, keys));
}

/* -------------------------------------------------------------------- *
 * Small helpers so the public website actually obeys the settings screen
 * -------------------------------------------------------------------- */

/** Reading preferences, clamped and safe to use in any page. */
export async function getReading() {
  const config = await getSettings();
  const reading = (config.reading ?? {}) as unknown as Record<string, unknown>;
  const num = (key: string, fallback: number, min: number, max: number) => {
    const value = Number(reading[key]);
    if (!Number.isFinite(value)) return fallback;
    return Math.min(max, Math.max(min, Math.round(value)));
  };
  return {
    timezone: String(reading.timezone || "Europe/Zurich"),
    dateFormat: String(reading.dateFormat || "dd MMM yyyy"),
    timeFormat: String(reading.timeFormat || "HH:mm"),
    weekStartsOn: String(reading.weekStartsOn || "monday"),
    language: String(reading.language || "en"),
    postsPerPage: num("postsPerPage", 12, 3, 60),
    excerptLength: num("excerptLength", 180, 40, 600),
    showAuthor: reading.showAuthor !== false,
    showDate: reading.showDate !== false,
    showReadingTime: reading.showReadingTime === true,
    breadcrumbs: reading.breadcrumbs !== false,
  };
}

/** The advanced switches, for the public layout, robots and sitemap. */
export async function getAdvanced() {
  const config = await getSettings();
  const advanced = (config.advanced ?? {}) as unknown as Record<string, unknown>;
  return {
    headCode: String(advanced.headCode || ""),
    bodyEndCode: String(advanced.bodyEndCode || ""),
    customCss: String(advanced.customCss || ""),
    robotsAllow: advanced.robotsAllow !== false,
    sitemapEnabled: advanced.sitemapEnabled !== false,
    adminBar: advanced.adminBar !== false,
    publicErrorDetails: advanced.publicErrorDetails === true,
    gracefulImages: advanced.gracefulImages !== false,
  };
}

/** Formats a date the way the administrator asked for in Settings → Reading. */
export function formatDate(date: Date | string | null | undefined, format: string, timezone: string): string {
  if (!date) return "";
  const value = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(value.getTime())) return "";
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      month2digit: undefined,
      timeZone: timezone,
    } as Intl.DateTimeFormatOptions).formatToParts(value);
    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
    const day = get("day");
    const year = get("year");
    const shortMonth = get("month");
    const monthIndex = new Intl.DateTimeFormat("en-GB", { month: "numeric", timeZone: timezone }).formatToParts(value).find((p) => p.type === "month")?.value ?? "01";
    const longMonth = new Intl.DateTimeFormat("en-GB", { month: "long", timeZone: timezone }).formatToParts(value).find((p) => p.type === "month")?.value ?? shortMonth;

    switch (format) {
      case "dd/MM/yyyy":
        return `${day}/${monthIndex.padStart(2, "0")}/${year}`;
      case "MM/dd/yyyy":
        return `${monthIndex.padStart(2, "0")}/${day}/${year}`;
      case "yyyy-MM-dd":
        return `${year}-${monthIndex.padStart(2, "0")}-${day}`;
      case "MMMM d, yyyy":
        return `${longMonth} ${Number(day)}, ${year}`;
      default:
        return `${day} ${shortMonth} ${year}`;
    }
  } catch {
    return value.toISOString().slice(0, 10);
  }
}
