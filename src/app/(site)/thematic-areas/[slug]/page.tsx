import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, SectionTitle } from "@/components/ui";
import { CtaBand, PageBanner } from "@/components/site-blocks";
import { getThematicAreas, referenceThematic } from "@/lib/admin/collections";
import { opt } from "@/lib/img";

export const dynamicParams = true;
export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return referenceThematic().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const areas = await getThematicAreas();
  const area = areas.find((a) => a.slug === slug);
  return { title: area?.title ?? "Thematic Areas" };
}

export default async function ThematicAreaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const areas = await getThematicAreas();
  const area = areas.find((a) => a.slug === slug);
  if (!area) notFound();

  const others = areas.filter((a) => a.slug !== slug).slice(0, 3);

  return (
    <>
      <PageBanner
        title={area.title}
        image={area.image || undefined}
        crumbs={[{ label: "thematic areas", href: "/thematic-areas" }, { label: area.title }]}
      />

      <section className="my-10 md:my-16 hxl:my-20" data-aos="fade-up">
        <div className="site-container !max-w-[1000px]">
          {area.image ? (
            <div className="mb-[30px] aspect-[330/182] w-full overflow-hidden rounded-[8px] shadow-xl md:mb-10 md:aspect-[850/470]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt={area.title} src={opt(area.image, 1200)} className="h-full w-full object-cover" />
            </div>
          ) : null}
          <div className="rich-content-container">
            <h2>{area.title}</h2>
            {area.blocks.map((block, i) => {
              if (block.type === "ul") {
                return (
                  <ul key={i}>
                    {(block.items ?? []).map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                );
              }
              if (block.type === "h3") return <h3 key={i}>{block.text}</h3>;
              return <p key={i}>{block.text}</p>;
            })}
          </div>
        </div>
      </section>

      <section className="relative bg-green-900 py-[50px] md:py-[100px]">
        <div className="site-container">
          <SectionTitle light className="text-center">
            Our work
          </SectionTitle>
          <div className="grid w-full grid-cols-1 gap-5 pt-10 sm:grid-cols-2 xl:grid-cols-3 xl:pt-[50px]">
            {others.map((other) => (
              <Link
                key={other.slug}
                href={`/thematic-areas/${other.slug}`}
                data-aos="fade-up"
                className="group relative block h-[380px] overflow-hidden rounded-[8px] shadow-xl shadow-gray-800/30 transition-all duration-300 hover:shadow-2xl"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  alt={other.title}
                  loading="lazy"
                  src={opt(other.image, 828)}
                  className="absolute inset-0 h-full w-full rounded-[8px] object-cover object-center transition-all duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 z-10 flex h-full w-full flex-col justify-end bg-gradient-to-t from-black to-transparent">
                  <div className="flex w-full flex-col gap-3 p-[30px] px-5 text-white lg:px-[30px]">
                    <h3 className="line-clamp-1 text-xl font-semibold leading-[32px] lg:text-2xl lg:leading-[36px]">
                      {other.title}
                    </h3>
                    <span className="flex w-fit flex-row items-center gap-2 border-b-2 border-b-white stroke-white pb-[10px] text-base font-semibold leading-[24px]">
                      <span>Learn more</span>
                      <ChevronRight />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
