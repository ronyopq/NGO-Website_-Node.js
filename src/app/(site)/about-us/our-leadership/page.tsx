import type { Metadata } from "next";
import { SectionTitle } from "@/components/ui";
import { CtaBand, PageBanner } from "@/components/site-blocks";
import { members } from "@/content/ref";
import { opt } from "@/lib/img";

export const metadata: Metadata = {
  title: "Our Leadership",
  description: "Meet the people of the Sustainable Agriculture Foundation.",
};

export default function LeadershipPage() {
  const people = members.filter((m) => m.image);

  return (
    <>
      <PageBanner
        title="Our Leadership"
        path="/about-us/our-leadership"
        crumbs={[{ label: "about us", href: "/about-us" }, { label: "our leadership" }]}
      />

      <section className="bg-surface py-[50px] md:py-[100px]">
        <div className="site-container">
          <SectionTitle className="mb-5">Our Team</SectionTitle>
          <p data-aos="fade-up" className="max-w-[740px] text-base font-normal leading-[26px] text-gray-600">
            We inspire sustainable growth from the ground up.
          </p>
          <div className="mt-[30px] grid w-full grid-cols-1 gap-5 sm:grid-cols-2 md:mt-[50px] md:gap-[30px] lg:grid-cols-3 xl:grid-cols-4">
            {people.map((person) => (
              <details
                key={person.slug}
                data-aos="fade-up"
                className="group flex w-full flex-col rounded-[4px] bg-white shadow-sm shadow-gray-50"
              >
                <summary className="list-none">
                  <div className="overflow-hidden rounded-t-[4px] bg-surface">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      alt={person.name}
                      loading="lazy"
                      src={opt(person.image, 640)}
                      className="aspect-[4/5] w-full object-cover object-top transition-all duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex items-start justify-between gap-3 p-4 md:p-5">
                    <h4 className="break-words text-lg font-semibold leading-[28px] text-gray-800 md:text-xl md:leading-[32px]">
                      {person.name}
                    </h4>
                    <span className="mt-1 shrink-0 text-sm font-semibold leading-[22px] text-red-600 group-open:hidden">
                      Bio +
                    </span>
                    <span className="mt-1 hidden shrink-0 text-sm font-semibold leading-[22px] text-red-600 group-open:inline">
                      Close –
                    </span>
                  </div>
                </summary>
                <p className="break-words px-4 pb-5 text-sm font-normal leading-[22px] text-gray-600 md:px-5">
                  {person.bio.replace(/\s*\[…\]\s*$/, "…")}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
