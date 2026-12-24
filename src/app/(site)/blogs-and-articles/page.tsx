import type { Metadata } from "next";
import Link from "next/link";
import { SubscribeForm } from "@/components/forms";
import { BlogCard } from "@/components/home-client";
import { SectionTitle } from "@/components/ui";
import { PageBanner } from "@/components/site-blocks";
import { SitePagination, paginate, readPage } from "@/components/pagination";
import { formatDate } from "@/lib/img";
import { getReading } from "@/lib/admin/settings";
import { getStories } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Blogs and Articles",
  description: "Blogs, insights and news from the Sustainable Agriculture Foundation.",
};

export default async function BlogsPage({
  searchParams,
}: {
  searchParams: Promise<{ region?: string; q?: string; page?: string }>;
}) {
  const { region, q, page: pageParam } = await searchParams;
  const [stories, reading] = await Promise.all([getStories(500), getReading()]);

  const regions = Array.from(new Set(stories.map((s) => s.country))).sort();
  const activeRegion = region && regions.includes(region) ? region : null;
  const query = (q ?? "").trim().slice(0, 80);
  const needle = query.toLowerCase();

  const filtered = stories.filter((s) => {
    if (activeRegion && s.country !== activeRegion) return false;
    if (needle && !`${s.title} ${s.excerpt}`.toLowerCase().includes(needle)) return false;
    return true;
  });

  // One page of results. The region and the search term stay in the address, so
  // paging never drops the visitor back to an unfiltered list.
  const { rows, total, pages, page, perPage } = paginate(filtered, readPage(pageParam), reading.postsPerPage);
  const pagerParams = { region: activeRegion ?? "", q: query };

  const chip = (selected: boolean) =>
    `rounded-full border px-5 py-[9px] text-sm font-semibold leading-[22px] transition-all duration-300 ${
      selected
        ? "border-red-600 bg-red-600 text-white"
        : "border-gray-50 bg-white text-gray-600 hover:border-red-600 hover:text-red-600"
    }`;

  return (
    <>
      <PageBanner
        title="Blogs and Articles"
        path="/blogs-and-articles"
        crumbs={[{ label: "our impact", href: "/our-impact" }, { label: "blogs and articles" }]}
      />

      <section className="bg-surface py-[50px] md:py-[80px]">
        <div className="site-container">
          <div className="flex flex-col gap-5 border-b border-gray-50 pb-[30px] lg:flex-row lg:items-center lg:justify-between">
            <SectionTitle>Blogs &amp; Insights</SectionTitle>
            <form
              action="/blogs-and-articles"
              method="get"
              data-aos="fade-up"
              className="flex w-full items-center gap-2 lg:max-w-[420px]"
            >
              {activeRegion ? <input type="hidden" name="region" value={activeRegion} /> : null}
              <input
                type="search"
                name="q"
                defaultValue={query}
                placeholder="Search articles"
                aria-label="Search articles"
                className="w-full rounded-full border border-gray-50 bg-white px-5 py-[11px] text-sm leading-[22px] text-gray-800 outline-hidden transition-all duration-300 placeholder:text-gray-400/60 focus:border-green-600"
              />
              <button
                type="submit"
                className="shrink-0 rounded-full bg-red-600 px-6 py-[11px] text-sm font-semibold leading-[22px] text-white transition-all duration-300 hover:bg-red-900"
              >
                Search
              </button>
            </form>
          </div>

          <div data-aos="fade-up" className="mt-[30px] flex flex-wrap items-center gap-[10px]">
            <Link href={query ? `/blogs-and-articles?q=${encodeURIComponent(query)}` : "/blogs-and-articles"} className={chip(!activeRegion)}>
              All
            </Link>
            {regions.map((r) => (
              <Link
                key={r}
                href={`/blogs-and-articles?region=${encodeURIComponent(r)}${query ? `&q=${encodeURIComponent(query)}` : ""}`}
                className={chip(activeRegion === r)}
              >
                {r}
              </Link>
            ))}
          </div>

          {query ? (
            <p className="mt-5 text-sm leading-[22px] text-gray-400">
              {filtered.length} result{filtered.length === 1 ? "" : "s"} for “{query}”.{" "}
              <Link href="/blogs-and-articles" className="font-semibold text-red-600 hover:underline">
                Clear search
              </Link>
            </p>
          ) : null}

          {filtered.length === 0 ? (
            <div className="mt-10 rounded-[8px] border border-gray-50 bg-white p-[30px] text-center">
              <h3 className="text-[22px] font-semibold leading-[32px] text-gray-800">No articles found</h3>
              <p className="mt-2 text-base leading-[26px] text-gray-600">
                Try a different search term or region.
              </p>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-x-[30px] gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {rows.map((s) => (
                <div key={s.id} data-aos="fade-up">
                  <BlogCard
                    post={{
                      slug: s.slug,
                      title: s.title,
                      image: s.imageUrl,
                      region: s.country,
                      date: formatDate(s.publishedAt),
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          <SitePagination
            page={page}
            pages={pages}
            basePath="/blogs-and-articles"
            params={pagerParams}
            total={total}
            perPage={perPage}
            noun="article"
            nounPlural="articles"
          />
        </div>
      </section>

      <section className="py-[50px] md:py-[80px]">
        <div className="site-container !max-w-[1000px]">
          <div
            data-aos="fade-up"
            className="flex flex-col gap-5 rounded-[16px] bg-surface p-5 md:p-[40px] lg:flex-row lg:items-center lg:justify-between lg:gap-10"
          >
            <div className="lg:max-w-[380px]">
              <h3 className="mb-[10px] text-[22px] font-semibold leading-[28px] text-red-600 md:text-[28px] md:leading-[38px]">
                Stay updated
              </h3>
              <p className="text-base font-normal leading-[26px] text-gray-600">
                Get new blogs, insights and reports from SAF in your inbox.
              </p>
            </div>
            <div className="w-full lg:max-w-[460px]">
              <SubscribeForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
