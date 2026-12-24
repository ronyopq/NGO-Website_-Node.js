import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ChevronRight, SectionTitle } from "@/components/ui";
import { CtaBand, PageBanner } from "@/components/site-blocks";
import { opt } from "@/lib/img";
import { COUNTRIES, getCountry } from "@/content/extra";
import { getSiteText } from "@/lib/site-text";

/**
 * Global Presence → a country office (Bangladesh, Kenya).
 *
 * The same layout the reference site uses: banner, headline, introduction, the
 * four things the office works on, and links to its leadership, projects and
 * contact details.
 */
export async function countryMetadata(slug: string): Promise<Metadata> {
  const country = getCountry(slug);
  return {
    title: country ? `${country.name} – ${country.role}` : "Global Presence",
    description: country?.intro[0],
  };
}

export function generateCountryParams() {
  return COUNTRIES.filter((c) => c.slug !== "switzerland").map((c) => ({ country: c.slug }));
}

export async function CountryPage({ slug }: { slug: string }) {
  const country = getCountry(slug);
  if (!country) notFound();
  const text = await getSiteText();

  const others = COUNTRIES.filter((c) => c.slug !== country.slug);

  return (
    <>
      <PageBanner
        title={country.name}
        path={`/${country.slug}`}
        image={country.banner}
        crumbs={[{ label: "global presence", href: "/global-presence" }, { label: country.name }]}
      />

      <section className="py-[50px] md:py-[90px]">
        <div className="site-container">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-[60px]">
            <div>
              <p data-aos="fade-up" className="mb-3 text-sm font-semibold uppercase tracking-[0.08em] text-red-600">
                {country.role}
              </p>
              <SectionTitle className="mb-5">{country.headline}</SectionTitle>
              <div data-aos="fade-up" className="space-y-4 text-base leading-[27px] text-gray-600">
                {country.intro.map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
              </div>
              <div data-aos="fade-up" className="mt-7 flex flex-wrap gap-3">
                <Link
                  href={`/${country.slug}/our-leadership`}
                  className="site-btn inline-flex items-center gap-2 rounded-full bg-red-600 px-6 py-3 text-sm font-semibold text-white transition-colors duration-300 hover:bg-red-900 md:py-[14px] md:text-base"
                >
                  Our leadership <ChevronRight />
                </Link>
                <Link
                  href={`/${country.slug}/projects-and-programs`}
                  className="site-btn inline-flex items-center gap-2 rounded-full border border-gray-50 px-6 py-3 text-sm font-semibold text-gray-800 transition-colors duration-300 hover:border-red-600 hover:text-red-600 md:py-[14px] md:text-base"
                >
                  Projects &amp; programs <ChevronRight />
                </Link>
                <Link
                  href={`/${country.slug}/contact-us`}
                  className="site-btn inline-flex items-center gap-2 rounded-full border border-gray-50 px-6 py-3 text-sm font-semibold text-gray-800 transition-colors duration-300 hover:border-red-600 hover:text-red-600 md:py-[14px] md:text-base"
                >
                  Contact us <ChevronRight />
                </Link>
              </div>
            </div>

            <div data-aos="fade-left" className="overflow-hidden rounded-[12px] shadow-xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt={country.name} src={opt(country.image, 1200)} className="h-full w-full object-cover" />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-surface py-[50px] md:py-[90px]">
        <div className="site-container">
          <SectionTitle className="mb-8">{text.countryWhatWeDo} {country.name}</SectionTitle>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {country.highlights.map((item, index) => (
              <article
                key={item.title}
                data-aos="fade-up"
                data-aos-delay={String(index * 80)}
                className="saf-lift rounded-[12px] bg-white p-5 shadow-sm md:p-6"
              >
                <span className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-red-600/10 text-sm font-semibold text-red-600">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mb-2 text-lg font-semibold leading-[26px] text-gray-800">{item.title}</h3>
                <p className="text-sm leading-[22px] text-gray-600">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-[50px] md:py-[90px]">
        <div className="site-container">
          <SectionTitle className="mb-8">{text.countryWhereElse}</SectionTitle>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {others.map((other) => (
              <Link
                key={other.slug}
                href={`/${other.slug}`}
                data-aos="fade-up"
                className="group relative block h-[300px] overflow-hidden rounded-[12px] shadow-lg transition-shadow duration-500 hover:shadow-2xl"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  alt={other.name}
                  loading="lazy"
                  src={opt(other.image, 828)}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-[0.08em] text-white/80">{other.role}</p>
                  <h3 className="mb-2 text-2xl font-semibold leading-[32px]">{other.name}</h3>
                  <span className="inline-flex items-center gap-2 text-sm font-semibold">
                    Visit <ChevronRight />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CtaBand href={`/${country.slug}/contact-us`} />
    </>
  );
}
