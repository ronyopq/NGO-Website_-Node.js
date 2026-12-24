import Link from "next/link";
import { ChevronDown, ChevronRight, SocialIcon } from "@/components/ui";
import { href, nav, site } from "@/content/ref";
import { getSettings } from "@/lib/admin/settings";

function Socials() {
  return (
    <div className="flex items-center justify-normal gap-1">
      {site.social.map((s) => (
        <a
          key={s.label}
          href={s.href}
          target="_blank"
          rel="noreferrer"
          aria-label={s.label}
          className="flex h-[38px] w-[38px] items-center justify-center rounded-full bg-transparent transition-all duration-300 hover:bg-[#FFFFFF1A]"
        >
          <SocialIcon name={s.label} className="h-5 w-5" />
        </a>
      ))}
    </div>
  );
}

export async function SiteFooter() {
  let identity = null;
  let footerConfig: Record<string, string | boolean> | null = null;
  try {
    const config = await getSettings();
    identity = config.identity as unknown as Record<string, string>;
    footerConfig = config.footer as unknown as Record<string, string | boolean>;
  } catch {
    identity = null;
  }
  const copyright = (footerConfig?.copyrightText as string) || `© ${new Date().getFullYear()} Sustainable Agriculture Foundation. All rights reserved.`;
  return (
    <footer className="bg-surface-dark pb-6 pt-10 md:pb-0">
      <div className="site-container !max-w-full !px-5 xl:!px-[32px]">
        <div className="flex w-full flex-col">
          <div className="flex flex-col border-b border-white/10 pb-5 md:flex-row md:items-center md:justify-between md:pb-[25px]">
            <Link href="/" aria-label={site.name}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt={site.name}
                loading="lazy"
                width={283}
                height={62}
                src={site.logoFooter}
                className="mb-5 h-auto w-[200px] object-contain md:mb-0 md:w-[283px]"
              />
            </Link>
            <div className="mb-[30px] md:hidden">
              <Socials />
            </div>
            <div className="flex flex-col gap-[10px] md:items-end">
              <p className="text-base font-normal leading-[26px] tracking-[3%] text-white md:font-medium">
                You Can Help—Contribute Today!
              </p>
              <Link
                href="/donation"
                className="flex w-fit flex-row items-center gap-2 rounded-full bg-red-600 stroke-white px-6 py-[13px] text-sm font-semibold leading-[22px] text-white transition-all duration-300 hover:bg-red-900 md:py-[15px] md:text-base md:leading-[24px]"
              >
                <span>Donate</span>
                <ChevronRight />
              </Link>
            </div>
          </div>

          <div className="mt-[30px] w-full md:mt-10">
            {/* Mobile accordions */}
            <div className="w-full md:hidden">
              {nav.map((group) => (
                <details key={group.title} className="group border-b border-white/10">
                  <summary className="flex list-none items-center justify-between py-[15px] text-left text-lg font-medium leading-[28px] text-white">
                    {group.title}
                    <ChevronDown className="h-4 w-4 transition duration-200 group-open:rotate-180" />
                  </summary>
                  <div className="flex flex-col gap-3 pb-4 text-sm leading-[22px] text-white/80">
                    {group.children.map((child) =>
                      child.children.length > 0 ? (
                        <div key={child.title} className="flex flex-col gap-2">
                          <span className="capitalize text-white">{child.title}</span>
                          {child.children.map((nested) => (
                            <Link
                              key={nested.href}
                              href={href(nested.href)}
                              className="pl-3 capitalize hover:underline"
                            >
                              {nested.title}
                            </Link>
                          ))}
                        </div>
                      ) : (
                        <Link key={child.title} href={href(child.href)} className="capitalize hover:underline">
                          {child.title}
                        </Link>
                      ),
                    )}
                  </div>
                </details>
              ))}
            </div>

            {/* Desktop columns */}
            <div className="mb-[60px] hidden gap-[60px] gap-y-10 md:grid md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {nav.map((group) => (
                <div key={group.title} className="flex flex-col gap-5 text-white">
                  <h6 className="text-base font-semibold capitalize leading-[24px] tracking-[3%]">
                    {group.title}
                  </h6>
                  <div className="flex flex-col gap-4 text-sm font-normal leading-[22px] text-white/80">
                    {group.children.map((child) =>
                      child.children.length > 0 ? (
                        <details key={child.title} className="group">
                          <summary className="flex list-none items-center justify-between text-left text-sm font-normal capitalize leading-[22px]">
                            <span>{child.title}</span>
                            <ChevronDown className="h-4 w-4 transition duration-200 group-open:rotate-180" />
                          </summary>
                          <div className="mt-3 flex flex-col gap-3 border-l border-white/10 pl-3">
                            {child.children.map((nested) => (
                              <Link
                                key={nested.href}
                                href={href(nested.href)}
                                className="capitalize hover:underline"
                              >
                                {nested.title}
                              </Link>
                            ))}
                          </div>
                        </details>
                      ) : (
                        <Link
                          key={child.title}
                          href={href(child.href)}
                          target={child.href.startsWith("http") ? "_blank" : undefined}
                          className="capitalize hover:underline"
                        >
                          {child.title}
                        </Link>
                      ),
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden flex-row items-center justify-end gap-2 border-b border-white/10 pb-6 text-sm font-normal leading-[22px] tracking-[3%] text-white md:flex">
              <p>Follow Us</p>
              <Socials />
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-3 text-sm font-normal leading-[22px] text-white md:my-6 md:mt-6 md:flex-row md:items-center md:justify-between">
            <p>{copyright.split("—")[0].trim() || `© ${new Date().getFullYear()}`}</p>
            <Link href="/admin" className="text-white/60 transition-all duration-300 hover:text-white">
              Partner portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
