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
  },
  security: {
    passwordPolicy: { minLength: 10, requireUpper: true, requireNumber: true, requireSymbol: true },
    sessionHours: 8,
    maxFailedAttempts: 5,
    lockMinutes: 15,
    twoFactorRequired: false,
    allowNewRegistrations: false,
    forceLogoutMinutes: 0,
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
