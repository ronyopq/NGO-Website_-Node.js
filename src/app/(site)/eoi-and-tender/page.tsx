import type { Metadata } from "next";
import { SectionTitle } from "@/components/ui";
import { CtaBand, PageBanner } from "@/components/site-blocks";
import { GALLERY_BANNERS } from "@/content/extra";
import { SitePagination, paginate, readPage } from "@/components/pagination";
import { getTenders } from "@/lib/admin/site-lists";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "EOI & Tender",
  description: "Open tenders and expressions of interest from the Sustainable Agriculture Foundation.",
};

/** Get Involved → EOI and Tender. Driven by admin → EOI & tenders. */
export default async function TenderPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const [{ page: pageParam }, allTenders] = await Promise.all([searchParams, getTenders()]);
  const tenders = paginate(allTenders, readPage(pageParam), 6);

  return (
    <>
      <PageBanner title="EOI & Tender" path="/eoi-and-tender" image={GALLERY_BANNERS.tender} crumbs={[{ label: "eoi & tender" }]} />

      <section className="py-[50px] md:py-[100px]">
        <div className="site-container !max-w-[1100px]">
          <SectionTitle className="mb-8">Tender</SectionTitle>

          <ul className="flex flex-col gap-4">
            {tenders.rows.map((tender, index) => (
              <li
                key={`${tender.title}-${index}`}
                data-aos="fade-up"
                data-aos-delay={String(Math.min(index, 6) * 50)}
                className="rounded-[12px] border border-gray-50 bg-white p-5 shadow-sm transition-all duration-500 hover:shadow-lg md:p-6"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0">
                    <h3 className="mb-2 text-lg font-semibold leading-[27px] text-gray-800 md:text-xl md:leading-[30px]">{tender.title}</h3>
                    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600">
                      <span>
                        <strong className="font-semibold text-gray-800">Date of Issue:</strong> {tender.issued}
                      </span>
                      <span>
                        <strong className="font-semibold text-gray-800">Closing Date:</strong> {tender.closing}
                      </span>
                    </p>
                  </div>
                  <div className="shrink-0">
                    {tender.fileUrl ? (
                      <a
                        href={tender.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="site-btn inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-300 hover:bg-red-900"
                      >
                        Download Tender
                      </a>
                    ) : null}
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <SitePagination
            page={tenders.page}
            pages={tenders.pages}
            basePath="/eoi-and-tender"
            total={tenders.total}
            perPage={tenders.perPage}
            noun="notice"
            nounPlural="notices"
          />
        </div>
      </section>

      <CtaBand />
    </>
  );
}
