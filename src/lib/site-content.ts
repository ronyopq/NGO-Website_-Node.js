import "server-only";
import { cache } from "react";
import { getSettings } from "@/lib/admin/settings";
import { home as refHome, site as refSite, faqs as refFaqs, members as refMembers, thematic as refThematic, nav as refNav } from "@/content/ref";

/**
 * The editable content model behind the public website.
 *
 * Every string, image, list and toggle the site renders lives here. The values
 * in `DEFAULT_SITE_CONTENT` are exactly what the site shipped with, so an empty
 * database renders a pixel-identical site; anything saved under the `content`
 * settings key (admin → Site Content) is deep-merged on top.
 */

export type WithEnabled<T> = T & { enabled: boolean };

export type SiteContent = {
  identity: {
    siteName: string;
    tagline: string;
    description: string;
    logo: string;
    logoFooter: string;
    favicon: string;
    ogImage: string;
    email: string;
    phone: string;
    address: string;
    officeHours: string;
    copyright: string;
    websiteUrl: string;
    heroVideo: string;
    defaultBanner: string;
  };
  social: WithEnabled<{ label: string; href: string }>[];
  header: {
    showTopBar: boolean;
    showSearch: boolean;
    showSocial: boolean;
    contactLabel: string;
    contactHref: string;
    showContactButton: boolean;
    hideTopBarOnScroll: boolean;
  };
  footer: {
    enabled: boolean;
    headline: string;
    donateLabel: string;
    donateHref: string;
    aboutText: string;
    showSocial: boolean;
    showMenus: boolean;
    showNewsletter: boolean;
    newsletterTitle: string;
    copyrightText: string;
    creditText: string;
    /** Show the application version number next to the copyright line. */
    showVersion: boolean;
    /** Slim one-band footer instead of the tall column layout. */
    compact: boolean;
  };
  home: {
    hero: WithEnabled<{ title: string; subtitle: string; videoUrl: string; imageUrl: string; donateLabel: string; donateHref: string }>;
    presence: WithEnabled<{ title: string; mapImage: string; currentLabel: string; previousLabel: string; countries: WithEnabled<{ name: string; flag: string; href: string }>[] }>;
    work: WithEnabled<{ title: string; backgroundImage: string; learnMoreLabel: string; cards: WithEnabled<{ title: string; text: string; image: string; href: string }>[] }>;
    about: WithEnabled<{ title: string; text: string; buttonLabel: string; buttonHref: string }>;
    vision: WithEnabled<{ image: string; cards: WithEnabled<{ title: string; text: string }>[] }>;
    impact: WithEnabled<{ title: string; counters: WithEnabled<{ number: number; suffix: string; details: string }>[] }>;
    director: WithEnabled<{ name: string; role: string; quote: string; image: string }>;
    videos: WithEnabled<{ title: string; items: WithEnabled<{ youtube: string; thumb: string; title: string }>[] }>;
    sdgs: WithEnabled<{ title: string; items: WithEnabled<{ number: string; title: string; text: string; icon: string; image: string; color: string }>[] }>;
    partners: WithEnabled<{ title: string; buttonLabel: string; buttonHref: string; items: WithEnabled<{ name: string; image: string; href: string }>[] }>;
    blogs: WithEnabled<{ title: string; buttonLabel: string; buttonHref: string; emptyText: string }>;
    cta: WithEnabled<{ title: string; label: string; href: string; image: string }>;
  };
  pages: Record<string, { title?: string; image?: string; intro?: string; html?: string; ctaEnabled?: boolean }>;
  seo: {
    titleTemplate: string;
    defaultTitle: string;
    description: string;
    keywords: string;
    ogImage: string;
    twitterHandle: string;
    allowIndexing: boolean;
  };
};

const MEDIA_BASE = "https://dashboard.susagfoundation.org/wp-content/uploads";

export const DEFAULT_SITE_CONTENT: SiteContent = {
  identity: {
    siteName: "Sustainable Agriculture Foundation",
    tagline: "Our 45-year legacy as a Swiss-based Foundation",
    description:
      "The Sustainable Agriculture Foundation (SAF), formerly the Syngenta Foundation for Sustainable Agriculture, builds on a 45-year legacy as a Swiss-based not-for-profit delivering demand-led innovations in agriculture.",
    logo: `${MEDIA_BASE}/2025/02/saf-logo.svg`,
    logoFooter: `${MEDIA_BASE}/2025/02/saf-logo-footer.svg`,
    favicon: "/icon.svg",
    ogImage: `${MEDIA_BASE}/2025/02/who-we-are-scaled.jpg`,
    email: "info@susagfoundation.org",
    phone: "+41 61 323 23 23",
    address: "Basel, Switzerland",
    officeHours: "Monday – Friday, 09:00 – 17:00 CET",
    copyright: `© ${new Date().getFullYear()} Sustainable Agriculture Foundation. All rights reserved.`,
    websiteUrl: "https://www.susagfoundation.org",
    heroVideo: `${MEDIA_BASE}/2025/02/hero-banner.mp4`,
    defaultBanner: `${MEDIA_BASE}/2025/02/who-we-are-scaled.jpg`,
  },
  social: refSite.social.map((s) => ({ label: s.label, href: s.href, enabled: true })),
  header: {
    showTopBar: true,
    showSearch: true,
    showSocial: true,
    contactLabel: "Contact Us",
    contactHref: "/contact-us",
    showContactButton: true,
    hideTopBarOnScroll: true,
  },
  footer: {
    enabled: true,
    headline: "You Can Help—Contribute Today!",
    donateLabel: "Donate",
    donateHref: "/donation",
    aboutText:
      "The Sustainable Agriculture Foundation (SAF) delivers demand-led innovations in agriculture, ensuring sustainable market access for smallholder farmers.",
    showSocial: true,
    showMenus: true,
    showNewsletter: false,
    newsletterTitle: "Subscribe to our newsletter",
    copyrightText: `© ${new Date().getFullYear()} Sustainable Agriculture Foundation. All rights reserved.`,
    creditText: "",
    showVersion: true,
    compact: true,
  },
  home: {
    hero: {
      enabled: true,
      title: "Our 45-year legacy as a Swiss-based Foundation",
      subtitle: "Recent transition is from Syngenta Foundation for Sustainable Agriculture",
      videoUrl: `${MEDIA_BASE}/2025/02/hero-banner.mp4`,
      imageUrl: "",
      donateLabel: "Donate",
      donateHref: "/donation",
    },
    presence: {
      // Removed from the homepage. The dedicated /global-presence page is
      // still in the main menu and is unaffected.
      enabled: false,
      title: "Our Global Presence",
      mapImage: "/images/world-map.svg",
      currentLabel: "Current Countries",
      previousLabel: "Previously Covered Countries",
      countries: refSite.countries.map((c) => ({ name: c.name, flag: c.flag, href: "/global-presence", enabled: true })),
    },
    work: {
      enabled: true,
      title: "Our work",
      backgroundImage: `${MEDIA_BASE}/2025/02/bacground-cover.jpg`,
      learnMoreLabel: "Learn more",
      cards: refHome.ourWork.map((c) => ({ title: c.title, text: c.text, image: c.image, href: c.href, enabled: true })),
    },
    about: {
      enabled: true,
      title: "About SAF",
      text: "The Sustainable Agriculture Foundation (SAF), formerly known as the Syngenta Foundation for Sustainable Agriculture (SFSA), boasts a remarkable 45-year legacy as a Swiss-based not-for-profit organization. SAF delivers demand-led innovations in agriculture, ensuring sustainable market access. It spearheaded groundbreaking projects across agriculture, climate change, risk mitigation, carbon offset, nutrition, and rural economic development. These initiatives have positively impacted over millions of smallholder farmers through strategic collaborations with local, regional, and international partners.",
      buttonLabel: "Learn More About SAF",
      buttonHref: "/about-us/who-we-are",
    },
    vision: {
      enabled: true,
      image: `${MEDIA_BASE}/2025/02/mission-vision-banner-scaled.jpeg`,
      cards: [
        { title: "Our Vision", text: "A world where smallholders, communities, and nature thrive together", enabled: true },
        {
          title: "Our Mission",
          text: "Scaling up collective action on markets and innovations so that farming can better serve smallholder families, rural communities, and nature",
          enabled: true,
        },
        {
          title: "Our Values",
          text: "Passion | Innovation | Integrity | Respect and Growth for All | Collaborative Spirit | Reliability",
          enabled: true,
        },
      ],
    },
    impact: {
      enabled: true,
      title: "Our Impact",
      counters: refHome.counters.map((c) => ({ number: c.number, suffix: c.suffix, details: c.details, enabled: true })),
    },
    director: {
      enabled: true,
      name: "Simon Winter",
      role: "Executive Director – Sustainable Agriculture Foundations International Association",
      quote:
        "Our Foundation network is accelerating support for first-mile entrepreneurs, helping under-served, pre-commercial smallholders access needed innovations and fully engage in market systems. We place a strong emphasis on empowering women as both entrepreneurs and farmers. Looking ahead, we aim to expand the range of climate-smart innovations and the scale at which they can enhance smallholders’ diversification, productivity, and resilience.",
      image: `${MEDIA_BASE}/2025/02/directors-avatar.png`,
    },
    videos: {
      enabled: true,
      title: "How Sustainable Farming Transforms",
      items: refHome.videos.map((v) => ({ youtube: v.youtube, thumb: v.thumb, title: v.title, enabled: true })),
    },
    sdgs: {
      enabled: true,
      title: "Our contribution to the SDGs",
      items: refHome.sdgs.map((s) => ({ ...s, enabled: true })),
    },
    partners: {
      enabled: true,
      title: "Our Partners",
      buttonLabel: "Explore all partners",
      buttonHref: "/donors-and-partners",
      items: refHome.partners.map((logo, index) => ({ name: `Partner ${index + 1}`, image: logo, href: "/donors-and-partners", enabled: true })),
    },
    blogs: {
      enabled: true,
      title: "Blogs & Insights",
      buttonLabel: "View all",
      buttonHref: "/blogs-and-articles",
      emptyText: "No posts have been published yet. Sign in to the partner portal to publish the first article.",
    },
    cta: {
      enabled: true,
      title: "Feel free to reach out if you need, any further information.",
      label: "Let's Get Started",
      href: "/contact-us",
      image: `${MEDIA_BASE}/2025/02/cta-banner.jpg`,
    },
  },
  pages: {},
  seo: {
    titleTemplate: "%s - Sustainable Agriculture Foundation",
    defaultTitle: "Sustainable Agriculture Foundation",
    description:
      "The Sustainable Agriculture Foundation (SAF), formerly the Syngenta Foundation for Sustainable Agriculture, builds on a 45-year legacy as a Swiss-based not-for-profit delivering demand-led innovations in agriculture.",
    keywords: "SAF, sustainable agriculture, smallholder farmers, NGO, Switzerland, Bangladesh, Kenya",
    ogImage: `${MEDIA_BASE}/2025/02/who-we-are-scaled.jpg`,
    twitterHandle: "",
    allowIndexing: true,
  },
};

/** Deep merge that keeps arrays as whole values and ignores undefined. */
function deepMerge<T>(base: T, patch: unknown): T {
  if (patch === null || patch === undefined) return base;
  if (Array.isArray(patch)) return patch as unknown as T;
  if (typeof patch !== "object" || typeof base !== "object" || base === null || Array.isArray(base)) return patch as T;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [key, value] of Object.entries(patch as Record<string, unknown>)) {
    if (value === undefined) continue;
    out[key] = deepMerge((base as Record<string, unknown>)[key], value);
  }
  return out as T;
}

/** The site content the public website renders. Cached per request. */
export const getSiteContent = cache(async (): Promise<SiteContent> => {
  try {
    const config = await getSettings();
    const stored = (config as unknown as Record<string, unknown>).content;
    return deepMerge(DEFAULT_SITE_CONTENT, stored);
  } catch (error) {
    console.error("getSiteContent failed", error);
    return DEFAULT_SITE_CONTENT;
  }
});

/** Banner overrides for one route, keyed by path (`/faq`, `/about-us/who-we-are`). */
export async function getPageContent(
  path: string,
): Promise<{ title?: string; image?: string; intro?: string; html?: string; ctaEnabled?: boolean }> {
  const content = await getSiteContent();
  const key = path === "/" ? "/" : path.replace(/\/+$/, "");
  return content.pages?.[key] ?? {};
}

export type { PublicMenuItem } from "@/lib/admin/menus";

/** Collections that still ship in ref.json, exposed for the editors. */
export const referenceCollections = {
  faqs: refFaqs,
  members: refMembers,
  thematic: refThematic,
  nav: refNav,
};
