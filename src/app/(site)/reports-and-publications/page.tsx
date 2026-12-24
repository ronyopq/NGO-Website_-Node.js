import type { Metadata } from "next";
import { ChevronRight, SectionTitle } from "@/components/ui";
import { CtaBand, PageBanner } from "@/components/site-blocks";
import { opt } from "@/lib/img";
import { GALLERY_BANNERS } from "@/content/extra";
import { SitePagination, paginate, readPage } from "@/components/pagination";
import { getPublications } from "@/lib/admin/site-lists";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Reports & Publications",
  description: "Reports, studies and publications from the Sustainable Agriculture Foundation.",
};

/** Our Impact → Reports & Publications. Driven by admin → Reports & publications. */
export default async function ReportsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const [{ page: pageParam }, allPublications] = await Promise.all([searchParams, getPublications()]);
  const categories = Array.from(new Set(allPublications.map((p) => p.category).filter(Boolean)));
  const publications = paginate(allPublications, readPage(pageParam), 12);

  return (
    <>
      <PageBanner title="Reports & Publications" path="/reports-and-publications" image={GALLERY_BANNERS.reports} crumbs={[{ label: "reports & publications" }]} />

      <section className="py-[50px] md:py-[100px]">
        <div className="site-container">
          <SectionTitle className="mb-3">Featured Publications</SectionTitle>
          <p data-aos="fade-up" className="mb-8 max-w-[740px] text-base leading-[26px] text-gray-600">
            Research, case studies and reports written by our teams and partners.
            {categories.length > 0 ? ` Browse ${categories.slice(0, 6).join(", ")} and more.` : ""}
          </p>

          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {publications.rows.map((item, index) => (
              <li
                key={`${item.title}-${index}`}
                data-aos="fade-up"
                data-aos-delay={String(Math.min(index, 6) * 50)}
                className="group flex flex-col overflow-hidden rounded-[12px] bg-white shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="aspect-[16/10] overflow-hidden bg-surface">
                  {item.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      alt={item.title}
                      loading="lazy"
                      src={opt(item.image, 828)}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : null}
                </div>
                <div className="flex flex-1 flex-col p-5 md:p-6">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-red-600">{item.category}</p>
                  <h3 className="mb-2 text-lg font-semibold leading-[27px] text-gray-800">{item.title}</h3>
                  <p className="mb-4 text-sm text-gray-400">{item.date}</p>
                  {item.fileUrl ? (
                    <a
                      href={item.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-auto inline-flex w-fit items-center gap-2 border-b-2 border-red-600 pb-1 text-sm font-semibold text-gray-800 transition-colors duration-300 hover:text-red-600"
                    >
                      Download PDF <ChevronRight />
                    </a>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
          <SitePagination
            page={publications.page}
            pages={publications.pages}
            basePath="/reports-and-publications"
            total={publications.total}
            perPage={publications.perPage}
            noun="publication"
            nounPlural="publications"
          />
        </div>
      </section>

      <CtaBand />
    </>
  );
}
