import Link from "next/link";
import { ChevronRight, SocialIcon } from "@/components/ui";
import type { HeaderMenuItem } from "@/components/site-header";
import { APP_VERSION } from "@/lib/version";

export type FooterProps = {
  siteName: string;
  logoFooter: string;
  social: { label: string; href: string }[];
  columns: HeaderMenuItem[];
  content: {
    headline: string;
    donateLabel: string;
    donateHref: string;
    showDonate: boolean;
    showSocial: boolean;
    showMenus: boolean;
    aboutText: string;
    showAbout: boolean;
    copyrightText: string;
    creditText: string;
    showVersion: boolean;
    showNewsletter: boolean;
    newsletterTitle: string;
    /** The compact layout: one slim row of links instead of tall columns. */
    compact: boolean;
  };
};

function Socials({ social, small }: { social: { label: string; href: string }[]; small?: boolean }) {
  return (
    <div className="flex items-center gap-1">
      {social.map((s) => (
        <a
          key={s.label}
          href={s.href}
          target="_blank"
          rel="noreferrer"
          aria-label={s.label}
          className={`flex shrink-0 items-center justify-center rounded-full bg-transparent transition-all duration-300 hover:bg-[#FFFFFF1A] ${
            small ? "h-8 w-8" : "h-[38px] w-[38px]"
          }`}
        >
          <SocialIcon name={s.label} className={small ? "h-4 w-4" : "h-5 w-5"} />
        </a>
      ))}
    </div>
  );
}

function FootLink({ item, className }: { item: HeaderMenuItem; className?: string }) {
  const external = item.target === "_blank" || /^https?:\/\//i.test(item.href);
  if (external) {
    return (
      <a href={item.href} target="_blank" rel="noreferrer" className={className}>
        {item.label}
      </a>
    );
  }
  return (
    <Link href={item.href} className={className}>
      {item.label}
    </Link>
  );
}

/** Every link of the footer menu, flattened — used by the compact layout. */
function flattenLinks(columns: HeaderMenuItem[]): { label: string; href: string; target: string }[] {
  const out: { label: string; href: string; target: string }[] = [];
  for (const group of columns) {
    out.push({ label: group.label, href: group.href, target: group.target });
    for (const child of group.children) {
      out.push({ label: child.label, href: child.href, target: child.target });
      for (const nested of child.children) out.push({ label: nested.label, href: nested.href, target: nested.target });
    }
  }
  const seen = new Set<string>();
  return out.filter((item) => {
    const key = `${item.label}|${item.href}`;
    if (seen.has(key) || !item.label) return false;
    seen.add(key);
    return true;
  });
}

export function SiteFooter({ siteName, logoFooter, social, columns, content }: FooterProps) {
  const copyright = content.copyrightText || `© ${new Date().getFullYear()} ${siteName}. All rights reserved.`;
  const showSocial = content.showSocial && social.length > 0;
  const showColumns = content.showMenus && columns.length > 0;

  /* ---------------------------------------------------------------- *
   * Compact footer — logo, one line of links, one line of small print
   * ---------------------------------------------------------------- */
  if (content.compact) {
    const links = showColumns ? flattenLinks(columns).slice(0, 14) : [];
    return (
      <footer className="bg-surface-dark py-6 md:py-7">
        <div className="site-container !max-w-full !px-5 xl:!px-[32px]">
          {/* top row — logo · short blurb · donate */}
          <div className="flex flex-col gap-4 border-b border-white/10 pb-5 md:flex-row md:items-center md:justify-between md:gap-8">
            <Link href="/" aria-label={siteName} className="shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt={siteName} loading="lazy" width={200} height={44} src={logoFooter} className="h-auto w-[150px] object-contain md:w-[180px]" />
            </Link>
            {content.showAbout && content.aboutText ? (
              <p className="hidden max-w-[420px] text-[13px] leading-[20px] text-white/65 lg:block">{content.aboutText}</p>
            ) : null}
            <div className="flex flex-wrap items-center gap-4">
              {showSocial ? <Socials social={social} small /> : null}
              {content.showDonate ? (
                <Link
                  href={content.donateHref}
                  className="site-btn inline-flex items-center gap-1.5 rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-300 hover:bg-red-900"
                >
                  <span>{content.donateLabel}</span>
                  <ChevronRight className="h-4 w-4" />
                </Link>
              ) : null}
            </div>
          </div>

          {/* middle row — one flowing line of links */}
          {links.length > 0 ? (
            <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-5 gap-y-2 py-4 text-[13px] leading-[20px] text-white/75">
              {links.map((item) => (
                <FootLink key={`${item.label}-${item.href}`} item={item as HeaderMenuItem} className="capitalize transition-colors duration-200 hover:text-white hover:underline" />
              ))}
            </nav>
          ) : null}

          {/* bottom row — copyright */}
          <div className="flex flex-col gap-1.5 border-t border-white/10 pt-4 text-xs leading-[18px] text-white/55 sm:flex-row sm:items-center sm:justify-between">
            <p>
              {copyright}
              {content.creditText ? <span className="ml-2 text-white/45">{content.creditText}</span> : null}
              {content.showVersion ? (
                <span className="ml-2 text-white/40" title={`Website version ${APP_VERSION}`}>
                  v{APP_VERSION}
                </span>
              ) : null}
            </p>
            <Link href="/admin" className="text-white/45 transition-colors duration-300 hover:text-white">
              Partner portal
            </Link>
          </div>
        </div>
      </footer>
    );
  }

  /* ---------------------------------------------------------------- *
   * Full footer — the original, taller layout
   * ---------------------------------------------------------------- */
  return (
    <footer className="bg-surface-dark pb-6 pt-10 md:pb-0">
      <div className="site-container !max-w-full !px-5 xl:!px-[32px]">
        <div className="flex w-full flex-col">
          <div className="flex flex-col border-b border-white/10 pb-5 md:flex-row md:items-center md:justify-between md:pb-[25px]">
            <Link href="/" aria-label={siteName}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt={siteName}
                loading="lazy"
                width={283}
                height={62}
                src={logoFooter}
                className="mb-5 h-auto w-[200px] object-contain md:mb-0 md:w-[283px]"
              />
            </Link>
            {showSocial ? (
              <div className="mb-[30px] md:hidden">
                <Socials social={social} />
              </div>
            ) : null}
            {content.showDonate ? (
              <div className="flex flex-col gap-[10px] md:items-end">
                {content.headline ? (
                  <p className="text-base font-normal leading-[26px] tracking-[3%] text-white md:font-medium">{content.headline}</p>
                ) : null}
                <Link
                  href={content.donateHref}
                  className="site-btn flex w-fit flex-row items-center gap-2 rounded-full bg-red-600 stroke-white px-6 py-[13px] text-sm font-semibold leading-[22px] text-white transition-all duration-300 hover:bg-red-900 md:py-[15px] md:text-base md:leading-[24px]"
                >
                  <span>{content.donateLabel}</span>
                  <ChevronRight />
                </Link>
              </div>
            ) : null}
          </div>

          {showColumns || content.showAbout ? (
            <div className="mt-[30px] w-full md:mt-10">
              {showColumns ? (
                <div className="w-full md:hidden">
                  {columns.map((group) => (
                    <details key={`${group.id}-${group.label}`} className="group border-b border-white/10">
                      <summary className="flex list-none items-center justify-between py-[15px] text-left text-lg font-medium leading-[28px] text-white">
                        {group.label}
                      </summary>
                      <div className="flex flex-col gap-3 pb-4 text-sm leading-[22px] text-white/80">
                        {group.children.map((child) =>
                          child.children.length > 0 ? (
                            <div key={`${child.id}-${child.label}`} className="flex flex-col gap-2">
                              <span className="capitalize text-white">{child.label}</span>
                              {child.children.map((nested) => (
                                <FootLink key={`${nested.id}-${nested.label}`} item={nested} className="pl-3 capitalize hover:underline" />
                              ))}
                            </div>
                          ) : (
                            <FootLink key={`${child.id}-${child.label}`} item={child} className="capitalize hover:underline" />
                          ),
                        )}
                      </div>
                    </details>
                  ))}
                </div>
              ) : null}

              <div className="mb-[60px] hidden gap-[60px] gap-y-10 md:grid md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {content.showAbout && content.aboutText ? (
                  <div className="flex flex-col gap-5 text-white">
                    <h6 className="text-base font-semibold capitalize leading-[24px] tracking-[3%]">{siteName}</h6>
                    <p className="text-sm font-normal leading-[22px] text-white/80">{content.aboutText}</p>
                  </div>
                ) : null}
                {showColumns
                  ? columns.map((group) => (
                      <div key={`${group.id}-${group.label}`} className="flex flex-col gap-5 text-white">
                        <h6 className="text-base font-semibold capitalize leading-[24px] tracking-[3%]">
                          <FootLink item={group} className="hover:underline" />
                        </h6>
                        <div className="flex flex-col gap-4 text-sm font-normal leading-[22px] text-white/80">
                          {group.children.map((child) =>
                            child.children.length > 0 ? (
                              <details key={`${child.id}-${child.label}`} className="group">
                                <summary className="flex list-none items-center justify-between text-left text-sm font-normal capitalize leading-[22px]">
                                  <span>{child.label}</span>
                                </summary>
                                <div className="mt-3 flex flex-col gap-3 border-l border-white/10 pl-3">
                                  {child.children.map((nested) => (
                                    <FootLink key={`${nested.id}-${nested.label}`} item={nested} className="capitalize hover:underline" />
                                  ))}
                                </div>
                              </details>
                            ) : (
                              <FootLink key={`${child.id}-${child.label}`} item={child} className="capitalize hover:underline" />
                            ),
                          )}
                        </div>
                      </div>
                    ))
                  : null}
              </div>

              {showSocial ? (
                <div className="hidden flex-row items-center justify-end gap-2 border-b border-white/10 pb-6 text-sm font-normal leading-[22px] tracking-[3%] text-white md:flex">
                  <p>Follow Us</p>
                  <Socials social={social} />
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="mt-5 flex flex-col gap-3 text-sm font-normal leading-[22px] text-white md:my-6 md:mt-6 md:flex-row md:items-center md:justify-between">
            <p>
              {copyright}
              {content.creditText ? <span className="ml-2 text-white/60">{content.creditText}</span> : null}
              {content.showVersion ? (
                <span className="ml-2 text-white/50" title={`Website version ${APP_VERSION}`}>
                  v{APP_VERSION}
                </span>
              ) : null}
            </p>
            <Link href="/admin" className="text-white/60 transition-all duration-300 hover:text-white">
              Partner portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
