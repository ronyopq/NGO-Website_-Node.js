import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import type { ReactNode } from "react";
import { AosInit } from "@/components/aos-init";
import { SmoothScroll } from "@/components/smooth-scroll";
import { getSettings } from "@/lib/admin/settings";
import { getSiteContent } from "@/lib/site-content";
import { getMaintenance } from "@/lib/maintenance";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins-face",
  display: "swap",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
});

/** Title, description, share image and robots rules all come from admin → Settings → SEO. */
export async function generateMetadata(): Promise<Metadata> {
  let seo: Record<string, unknown> = {};
  let identity: Record<string, string> = {};
  try {
    const [config, content] = await Promise.all([getSettings(), getSiteContent()]);
    seo = config.seo as unknown as Record<string, unknown>;
    identity = content.identity as unknown as Record<string, string>;
  } catch {
    /* fall through to the shipped defaults */
  }
  const defaultTitle = String(seo.defaultTitle || identity.siteName || "Sustainable Agriculture Foundation");
  const description = String(
    seo.description ||
      "The Sustainable Agriculture Foundation (SAF), formerly the Syngenta Foundation for Sustainable Agriculture, builds on a 45-year legacy as a Swiss-based not-for-profit delivering demand-led innovations in agriculture.",
  );
  // While the maintenance screen is up, keep the temporary page out of search
  // results so the site is not replaced by an outage page.
  let maintenanceNoIndex = false;
  try {
    const maintenance = await getMaintenance();
    maintenanceNoIndex = maintenance.enabled && maintenance.noIndex;
  } catch {
    maintenanceNoIndex = false;
  }

  const ogImage = String(seo.ogImage || identity.ogImage || "");
  const keywords = String(seo.keywords || "");
  const twitter = String(seo.twitterHandle || "");

  return {
    title: {
      default: defaultTitle,
      template: String(seo.titleTemplate || "%s - Sustainable Agriculture Foundation"),
    },
    description,
    keywords: keywords ? keywords.split(",").map((k) => k.trim()).filter(Boolean) : undefined,
    icons: identity.favicon ? { icon: identity.favicon } : undefined,
    robots:
      seo.allowIndexing === false || maintenanceNoIndex
        ? { index: false, follow: false, ...(maintenanceNoIndex ? { nocache: true } : {}) }
        : undefined,
    openGraph: {
      title: defaultTitle,
      description,
      type: "website",
      ...(ogImage ? { images: [{ url: ogImage }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      ...(twitter ? { site: twitter } : {}),
    },
    verification: seo.googleSiteVerification ? { google: String(seo.googleSiteVerification) } : undefined,
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  let analyticsId = "";
  let headHtml = "";
  let bodyEndHtml = "";
  let customCss = "";
  let bodyClass = "relative font-poppins antialiased";
  let lang = "en";
  try {
    const config = await getSettings();
    analyticsId = String((config.seo as unknown as Record<string, unknown>).googleAnalyticsId || "");
    const design = config.design as unknown as Record<string, string>;
    if (design.bodyFont && design.bodyFont !== "Poppins") bodyClass = "relative antialiased";
    const advanced = config.advanced as unknown as Record<string, unknown>;
    headHtml = String(advanced?.headCode || "");
    bodyEndHtml = String(advanced?.bodyEndCode || "");
    customCss = String(advanced?.customCss || "");
    const reading = config.reading as unknown as Record<string, unknown>;
    lang = String(reading?.language || "en");
  } catch {
    /* keep the shipped defaults */
  }

  return (
    <html lang={lang} className={poppins.variable} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('aos-ready')",
          }}
        />
        <noscript>
          <style>{"[data-aos]{opacity:1!important;transform:none!important}"}</style>
        </noscript>
        {analyticsId ? (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(analyticsId)}`} />
            <script
              dangerouslySetInnerHTML={{
                __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config',${JSON.stringify(analyticsId)});`,
              }}
            />
          </>
        ) : null}
        {customCss ? <style id="saf-custom-css" dangerouslySetInnerHTML={{ __html: customCss }} /> : null}
        {headHtml ? <div hidden dangerouslySetInnerHTML={{ __html: headHtml }} /> : null}
      </head>
      <body className={bodyClass}>
        {children}
        <SmoothScroll />
        {bodyEndHtml ? <div hidden dangerouslySetInnerHTML={{ __html: bodyEndHtml }} /> : null}
        <AosInit />
      </body>
    </html>
  );
}
