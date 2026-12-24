import type { Metadata } from "next";
import { SectionTitle } from "@/components/ui";
import { CtaBand, PageBanner } from "@/components/site-blocks";
import { VideoSection } from "@/components/home-client";
import { GALLERY_BANNERS } from "@/content/extra";
import { SitePagination, paginate, readPage } from "@/components/pagination";
import { getSiteContent } from "@/lib/site-content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Video Gallery",
  description: "Films and webinars from the Sustainable Agriculture Foundation.",
};

/** Our Impact → Video Gallery. Uses the films managed in Site content → Videos. */
export default async function VideoGalleryPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const [{ page: pageParam }, content] = await Promise.all([searchParams, getSiteContent()]);
  const allVideos = content.home.videos.items.filter((video) => video.enabled && video.youtube);
  const videos = paginate(allVideos, readPage(pageParam), 4);

  return (
    <>
      <PageBanner title="Video Gallery" path="/video-gallery" image={GALLERY_BANNERS.video} crumbs={[{ label: "video gallery" }]} />
      <section className="py-[50px] md:py-[100px]">
        <div className="site-container">
          <SectionTitle className="mb-3">Video Gallery</SectionTitle>
          <p data-aos="fade-up" className="mb-8 max-w-[740px] text-base leading-[26px] text-gray-600">
            Films, field stories and webinars. Every film can be changed in the admin under Site content → Videos.
          </p>
          {videos.total > 0 ? (
            <>
              <VideoSection videos={videos.rows} />
              <SitePagination
                page={videos.page}
                pages={videos.pages}
                basePath="/video-gallery"
                total={videos.total}
                perPage={videos.perPage}
                noun="film"
                nounPlural="films"
              />
            </>
          ) : (
            <p className="text-base text-gray-600">No films have been added yet.</p>
          )}
        </div>
      </section>
      <CtaBand />
    </>
  );
}
