import type { Metadata } from "next";
import Link from "next/link";
import { SectionTitle } from "@/components/ui";
import { CtaBand, PageBanner } from "@/components/site-blocks";
import { opt } from "@/lib/img";
import { SitePagination, paginate, readPage } from "@/components/pagination";
import { getPartners } from "@/lib/admin/site-lists";
import { PARTNER_PAGE_COPY } from "@/content/extra";
import { getPageOverride } from "@/lib/admin/pages";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const override = await getPageOverride("/donors-and-partners");
  return {
    title: override.title || PARTNER_PAGE_COPY.title,
    description: PARTNER_PAGE_COPY.paragraphs[0],
  };
}

/**
 * Our Work → Donors & Partners.
 *
 * The logo wall comes from admin → Donors & Partners, so every donor and
 * partner on this page can be added, renamed, reordered, linked or hidden
 * without touching any code.
 */
export default async function PartnersPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const [{ page: pageParam }, allPartners, override] = await Promise.all([searchParams, getPartners(), getPageOverride("/donors-and-partners")]);
  const partners = paginate(allPartners, readPage(pageParam), 20);
  const types = Array.from(new Set(allPartners.map((p) => p.category).filter(Boolean)));
  const title = override.title || PARTNER_PAGE_COPY.title;

  return (
    <>
      <PageBanner title={title} path="/donors-and-partners" image={override.image || PARTNER_PAGE_COPY.banner} crumbs={[{ label: "donors & partners" }]} />

      <section className="py-[50px] md:py-[90px]">
        <div className="site-container">
          <div className="mx-auto max-w-[860px] text-center">
            <SectionTitle className="mb-5 text-center">{PARTNER_PAGE_COPY.heading}</SectionTitle>
            {PARTNER_PAGE_COPY.paragraphs.map((paragraph, index) => (
              <p key={index} data-aos="fade-up" className="mb-4 text-base leading-[27px] text-gray-600">
                {paragraph}
              </p>
            ))}
            <div data-aos="fade-up" className="mt-6">
              <Link
                href={PARTNER_PAGE_COPY.ctaHref}
                className="site-btn inline-flex items-center gap-2 rounded-full bg-red-600 px-7 py-3 text-sm font-semibold text-white transition-colors duration-300 hover:bg-red-900 md:py-[15px] md:text-base"
              >
                {PARTNER_PAGE_COPY.ctaLabel}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-surface py-[50px] md:py-[90px]">
        <div className="site-container">
          <SectionTitle className="mb-3">Our donors &amp; partners</SectionTitle>
          <p data-aos="fade-up" className="mb-8 max-w-[720px] text-base leading-[26px] text-gray-600">
            {partners.total} organisations work with us across Asia and Africa
            {types.length > 1 ? ` — ${types.join(", ")}.` : "."}
          </p>

          {partners.total === 0 ? (
            <p className="text-base leading-[26px] text-gray-600">
              No partners are listed at the moment. They can be added in the admin under Content → Donors &amp; Partners.
            </p>
          ) : (
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-6 lg:grid-cols-4 xl:grid-cols-5">
              {partners.rows.map((partner, index) => {
                const inner = (
                  <>
                    {partner.logo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        alt={partner.name}
                        loading="lazy"
                        src={opt(partner.logo, 384)}
                        className="max-h-[92px] w-auto max-w-full object-contain transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <span className="text-sm font-semibold text-gray-800">{partner.name}</span>
                    )}
                    <span className="pointer-events-none absolute inset-x-2 bottom-2 truncate text-center text-xs font-medium text-gray-600 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                      {partner.name}
                    </span>
                  </>
                );
                return (
                  <li key={`${partner.name}-${index}`} data-aos="fade-up" data-aos-delay={String(Math.min(index, 8) * 40)}>
                    {partner.href ? (
                      <a
                        href={partner.href}
                        target="_blank"
                        rel="noreferrer"
                        title={partner.name}
                        className="group relative flex h-[130px] items-center justify-center rounded-[12px] bg-white p-5 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl md:h-[150px]"
                      >
                        {inner}
                      </a>
                    ) : (
                      <div
                        title={partner.name}
                        className="group relative flex h-[130px] items-center justify-center rounded-[12px] bg-white p-5 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl md:h-[150px]"
                      >
                        {inner}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          <SitePagination
            page={partners.page}
            pages={partners.pages}
            basePath="/donors-and-partners"
            total={partners.total}
            perPage={partners.perPage}
            noun="organisation"
            nounPlural="organisations"
          />
        </div>
      </section>

      <CtaBand title="You Can Help—Contribute Today!" label="Donate" href="/donation" />
    </>
  );
}
