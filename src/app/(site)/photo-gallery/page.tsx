import type { Metadata } from "next";
import { SectionTitle } from "@/components/ui";
import { CtaBand, PageBanner } from "@/components/site-blocks";
import { PhotoGallery } from "@/components/photo-gallery";
import { GALLERY_BANNERS } from "@/content/extra";
import { getPhotoAlbums } from "@/lib/admin/site-lists";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Photo Gallery",
  description: "Photographs of the work of the Sustainable Agriculture Foundation across Asia and Africa.",
};

/** Our Impact → Photo Gallery. Driven by admin → Photo gallery. */
export default async function PhotoGalleryPage() {
  const albums = await getPhotoAlbums();

  return (
    <>
      <PageBanner title="Photo Gallery" path="/photo-gallery" image={GALLERY_BANNERS.photo} crumbs={[{ label: "photo gallery" }]} />
      <section className="py-[50px] md:py-[100px]">
        <div className="site-container">
          <SectionTitle className="mb-3">Photo Gallery</SectionTitle>
          <p data-aos="fade-up" className="mb-8 max-w-[740px] text-base leading-[26px] text-gray-600">
            Farmers’ hubs, training days, field visits and events across Bangladesh, Kenya and beyond.
          </p>
          <PhotoGallery albums={albums} />
        </div>
      </section>
      <CtaBand />
    </>
  );
}
