import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, SectionTitle } from "@/components/ui";
import { CtaBand, PageBanner } from "@/components/site-blocks";
import { SitePagination, paginate, readPage } from "@/components/pagination";
import { opt } from "@/lib/img";
import { GALLERY_BANNERS } from "@/content/extra";
import { getReading } from "@/lib/admin/settings";
import { getStories } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Impact Stories",
  description: "Stories of change from smallholder farmers and the teams who work with them.",
};

/** Our Impact → Impact Stories. Driven by the posts in admin → All Posts. */
export default async function ImpactStoriesPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const [{ page: pageParam }, allStories, reading] = await Promise.all([searchParams, getStories(500), getReading()]);
  const stories = paginate(allStories, readPage(pageParam), reading.postsPerPage);

  return (
    <>
      <PageBanner title="Impact Stories" path="/impact-stories" image={GALLERY_BANNERS.impact} crumbs={[{ label: "impact stories" }]} />

      <section className="py-[50px] md:py-[100px]">
        <div className="site-container">
          <SectionTitle className="mb-3">Impact Stories</SectionTitle>
          <p data-aos="fade-up" className="mb-8 max-w-[740px] text-base leading-[26px] text-gray-600">
            The people behind the numbers — farmers, entrepreneurs and teams across Bangladesh, Kenya and beyond.
          </p>

          {stories.total === 0 ? (
            <p className="text-base leading-[26px] text-gray-600">
              No stories have been published yet. Add one in the admin under Content → All Posts and it appears here and on the blog.
            </p>
          ) : (
            <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {stories.rows.map((story, index) => (
                <li
                  key={story.slug}
                  data-aos="fade-up"
                  data-aos-delay={String(Math.min(index, 6) * 60)}
                  className="group flex flex-col overflow-hidden rounded-[12px] bg-white shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl"
                >
                  <Link href={`/blogs-and-articles/${story.slug}`} className="aspect-[16/10] overflow-hidden bg-surface">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      alt={story.title}
                      loading="lazy"
                      src={opt(story.imageUrl, 828)}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col p-5 md:p-6">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-red-600">
                      {[story.category, story.country].filter(Boolean).join(" · ")}
                    </p>
                    <h3 className="mb-2 text-xl font-semibold leading-[30px] text-gray-800">
                      <Link href={`/blogs-and-articles/${story.slug}`} className="transition-colors duration-300 hover:text-red-600">
                        {story.title}
                      </Link>
                    </h3>
                    <p className="mb-4 line-clamp-3 text-sm leading-[22px] text-gray-600">{story.excerpt}</p>
                    <Link
                      href={`/blogs-and-articles/${story.slug}`}
                      className="mt-auto inline-flex w-fit items-center gap-2 border-b-2 border-red-600 pb-1 text-sm font-semibold text-gray-800 transition-colors duration-300 hover:text-red-600"
                    >
                      Read more <ChevronRight />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <SitePagination
            page={stories.page}
            pages={stories.pages}
            basePath="/impact-stories"
            total={stories.total}
            perPage={stories.perPage}
            noun="story"
            nounPlural="stories"
          />
        </div>
      </section>

      <CtaBand />
    </>
  );
}
