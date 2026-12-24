import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogCard } from "@/components/home-client";
import { ButtonLink, SectionTitle } from "@/components/ui";
import { PageBanner } from "@/components/site-blocks";
import { formatDate, opt } from "@/lib/img";
import { getRelatedStories, getStoryBySlug } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const story = await getStoryBySlug(slug);
  if (!story || !story.published) return { title: "Article not found" };
  return { title: story.title, description: story.excerpt.slice(0, 160) };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const story = await getStoryBySlug(slug);
  if (!story || !story.published) notFound();

  const related = await getRelatedStories(slug, 3);
  const paragraphs = story.body
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <>
      <PageBanner
        title="Blogs and Articles"
        crumbs={[
          { label: "blogs and articles", href: "/blogs-and-articles" },
          { label: story.title },
        ]}
      />

      <article className="my-10 md:my-16 hxl:my-20">
        <div className="site-container !max-w-[1000px]">
          <div
            data-aos="fade-up"
            className="mb-[10px] flex flex-row flex-wrap items-center gap-[10px] text-sm font-normal leading-[22px]"
          >
            <p className="text-green-700">{story.country}</p>
            <div className="h-[5px] w-[5px] rounded-full bg-gray-50" />
            <p className="text-gray-400">{formatDate(story.publishedAt)}</p>
            <div className="h-[5px] w-[5px] rounded-full bg-gray-50" />
            <p className="text-gray-400">{story.author}</p>
          </div>
          <h1
            data-aos="fade-up"
            className="mb-5 border-b border-gray-50 pb-5 text-[26px] font-semibold leading-[34px] text-gray-800 md:mb-6 md:pb-6 md:text-[32px] md:font-bold md:leading-[42px]"
          >
            {story.title}
          </h1>
          <div
            data-aos="fade-up"
            className="mb-[30px] aspect-[330/182] w-full overflow-hidden rounded-[8px] bg-surface shadow-xl md:mb-10 md:aspect-[850/470]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt={story.title} src={opt(story.imageUrl, 1200)} className="h-full w-full object-cover" />
          </div>
          <div className="rich-content-container" data-aos="fade-up">
            {paragraphs.map((para, i) => (
              <p key={i} className="whitespace-pre-line">
                {para}
              </p>
            ))}
          </div>
          <div className="mt-10 border-t border-gray-50 pt-[30px]">
            <ButtonLink href="/blogs-and-articles">All blogs and articles</ButtonLink>
          </div>
        </div>
      </article>

      {related.length > 0 ? (
        <section className="bg-surface py-[50px] md:py-[80px]">
          <div className="site-container">
            <SectionTitle>Related Articles</SectionTitle>
            <div className="mt-[30px] grid grid-cols-1 gap-x-[30px] gap-y-10 border-t border-gray-50 pt-10 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((s) => (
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
          </div>
        </section>
      ) : null}
    </>
  );
}
