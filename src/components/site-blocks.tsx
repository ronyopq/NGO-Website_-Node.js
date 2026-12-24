import Link from "next/link";
import { ButtonLink, ChevronRight } from "@/components/ui";
import { opt } from "@/lib/img";
import { getSiteContent } from "@/lib/site-content";
import { getSettings } from "@/lib/admin/settings";

/**
 * Server-rendered page furniture that reads the editable site content, so the
 * call-to-action band and every page banner can be rewritten from the admin.
 *
 * The markup is a byte-for-byte copy of the original `ui.tsx` components, so
 * the public design does not move; only the strings, images and visibility
 * flags now come from the database.
 */

const DEFAULT_CTA_IMAGE = "https://dashboard.susagfoundation.org/wp-content/uploads/2025/02/cta-banner.jpg";

export async function CtaBand({ title, label, href, image }: { title?: string; label?: string; href?: string; image?: string } = {}) {
  const [content, config] = await Promise.all([getSiteContent(), getSettings()]);
  const navigation = config.navigation as unknown as Record<string, unknown>;
  if (navigation.enableCtaBand === false) return null;

  const cta = content.home.cta as typeof content.home.cta & { image?: string };
  const explicit = title !== undefined || label !== undefined || href !== undefined;
  if (!cta.enabled && !explicit) return null;

  const finalTitle = title ?? cta.title;
  const finalLabel = label ?? cta.label;
  const finalHref = href ?? cta.href;
  const finalImage = image ?? cta.image ?? DEFAULT_CTA_IMAGE;

  return (
    <section className="relative">
      <div className="relative flex flex-col items-center justify-center gap-[30px] bg-green-800/90 px-[15px] py-[50px] text-center md:py-[100px]">
        {finalTitle ? (
          <h2
            data-aos="fade-up"
            className="max-w-[600px] text-[26px] font-semibold leading-[34px] text-surface md:text-[32px] md:font-bold md:leading-[42px]"
          >
            {finalTitle}
          </h2>
        ) : null}
        {finalLabel ? (
          <div data-aos="fade-up">
            <ButtonLink href={finalHref || "/contact-us"} variant="solid">
              {finalLabel}
            </ButtonLink>
          </div>
        ) : null}
      </div>
      {finalImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img alt="" loading="lazy" src={opt(finalImage, 1920)} className="absolute inset-0 -z-10 h-full w-full object-cover" />
      ) : null}
    </section>
  );
}

/**
 * Page banner with an optional per-route override saved in admin → Site Content
 * → Page banners. `path` is the route the override is stored under.
 */
export async function PageBanner({
  title,
  image,
  crumbs,
  path,
}: {
  title: string;
  image?: string;
  crumbs: { label: string; href?: string }[];
  path?: string;
}) {
  const content = await getSiteContent();
  const key = path ? (path === "/" ? "/" : path.replace(/\/+$/, "")) : "";
  const override = key ? content.pages?.[key] : undefined;
  const finalTitle = override?.title || title;
  const finalImage = override?.image || image || content.identity.defaultBanner;

  // The same trail the visitor can see, offered to search engines as well, so
  // the page shows its place in the site in search results.
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? content.identity.websiteUrl ?? "https://www.susagfoundation.org").replace(/\/$/, "");
  // The visible trail is lower-cased in the markup and title-cased by CSS;
  // search engines read the raw string, so it is title-cased here instead.
  const titleCase = (value: string) => value.replace(/\b([a-z])/g, (match) => match.toUpperCase());
  const trail = [{ label: "Home", href: "/" }, ...crumbs.map((crumb) => ({ label: titleCase(crumb.label), href: crumb.href ?? path ?? "" }))].filter(
    (crumb) => crumb.label,
  );
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.label,
      ...(crumb.href ? { item: `${base}${crumb.href.startsWith("/") ? crumb.href : `/${crumb.href}`}` } : {}),
    })),
  };

  return (
    <section className="relative h-[254px] w-full md:h-[368px] hxl:h-[441px]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <div className="z-0 flex h-full w-full bg-green-900/90 pt-[68px] hxl:pt-[141px]">
        <div className="relative flex h-[186px] grow flex-col items-center justify-center md:h-[312px] hxl:h-[300px]">
          <div data-aos="fade-right" className="site-container absolute top-[10px] md:top-[15px]">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-row flex-nowrap gap-1.5 text-xs font-normal capitalize leading-[28px] text-white md:text-sm md:leading-[22px]">
                <li className="flex shrink-0 items-center gap-1.5 transition-all duration-300 hover:underline">
                  <Link href="/">Home</Link>
                  <ChevronRight className="h-4 w-4 stroke-white" />
                </li>
                {crumbs.map((crumb, i) => {
                  const last = i === crumbs.length - 1;
                  return (
                    <li
                      key={crumb.label}
                      className={`flex items-center gap-1.5 transition-all duration-300 ${
                        last ? "min-w-0 text-white/80" : "shrink-0 text-inherit hover:underline"
                      }`}
                    >
                      {crumb.href && !last ? (
                        <Link href={crumb.href}>{crumb.label}</Link>
                      ) : (
                        <span className="block truncate">{crumb.label}</span>
                      )}
                      {!last ? <ChevronRight className="h-4 w-4 stroke-white" /> : null}
                    </li>
                  );
                })}
              </ol>
            </nav>
          </div>
          <div className="site-container">
            <h1
              data-aos="fade-up"
              className="text-center text-4xl font-semibold capitalize leading-[44px] text-white md:text-[70px] md:leading-[90px]"
            >
              {finalTitle}
            </h1>
            {override?.intro ? (
              <p data-aos="fade-up" className="mt-2 text-center text-sm leading-[22px] text-white/85 md:text-base">
                {override.intro}
              </p>
            ) : null}
          </div>
        </div>
      </div>
      {finalImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img alt="" src={opt(finalImage, 1920)} className="absolute inset-0 -z-10 h-full w-full object-cover" />
      ) : null}
    </section>
  );
}
