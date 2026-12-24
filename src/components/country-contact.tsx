import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ContactForm } from "@/components/forms";
import { SectionTitle } from "@/components/ui";
import { CtaBand, PageBanner } from "@/components/site-blocks";
import { getCountry, type CountrySlug } from "@/content/extra";

/** Global Presence → a country → Contact Us. */
export async function countryContactMetadata(slug: CountrySlug): Promise<Metadata> {
  const country = getCountry(slug);
  return {
    title: country ? `Contact Us – ${country.name}` : "Contact Us",
    description: country ? `Contact the Sustainable Agriculture Foundation office in ${country.name}.` : undefined,
  };
}

export function CountryContact({ slug }: { slug: CountrySlug }) {
  const country = getCountry(slug);
  if (!country) notFound();

  return (
    <>
      <PageBanner
        title="Contact Us"
        path={`/${slug}/contact-us`}
        image={country.banner}
        crumbs={[
          { label: "global presence", href: "/global-presence" },
          { label: country.name, href: `/${slug}` },
          { label: "contact us" },
        ]}
      />

      <section className="py-[50px] md:py-[90px]">
        <div className="site-container">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_1.2fr] lg:gap-[60px]">
            <div>
              <p data-aos="fade-up" className="mb-2 text-sm font-semibold uppercase tracking-[0.08em] text-red-600">
                {country.role}
              </p>
              <SectionTitle className="mb-5">{country.name} office</SectionTitle>

              <dl data-aos="fade-up" className="flex flex-col gap-5">
                <div className="rounded-[12px] border border-gray-50 bg-white p-5">
                  <dt className="mb-1 text-xs font-semibold uppercase tracking-[0.08em] text-gray-400">Address</dt>
                  <dd className="text-base leading-[26px] text-gray-800">{country.address}</dd>
                </div>
                <div className="rounded-[12px] border border-gray-50 bg-white p-5">
                  <dt className="mb-1 text-xs font-semibold uppercase tracking-[0.08em] text-gray-400">Telephone</dt>
                  <dd className="text-base leading-[26px] text-gray-800">
                    <a href={`tel:${country.phone.replace(/\s+/g, "")}`} className="transition-colors duration-300 hover:text-red-600">
                      {country.phone}
                    </a>
                  </dd>
                </div>
                <div className="rounded-[12px] border border-gray-50 bg-white p-5">
                  <dt className="mb-1 text-xs font-semibold uppercase tracking-[0.08em] text-gray-400">Email</dt>
                  <dd className="text-base leading-[26px] text-gray-800">
                    <a href={`mailto:${country.email}`} className="transition-colors duration-300 hover:text-red-600">
                      {country.email}
                    </a>
                  </dd>
                </div>
                <div className="rounded-[12px] border border-gray-50 bg-white p-5">
                  <dt className="mb-1 text-xs font-semibold uppercase tracking-[0.08em] text-gray-400">Office hours</dt>
                  <dd className="text-base leading-[26px] text-gray-800">{country.hours}</dd>
                </div>
              </dl>
            </div>

            <div>
              <SectionTitle className="mb-4">Send us a message</SectionTitle>
              <p data-aos="fade-up" className="mb-[30px] text-base font-normal leading-[26px] text-gray-600 md:mb-10">
                Whether you are a farmer, donor, partner, researcher or stakeholder, our team in {country.name} is ready to help.
              </p>
              <div data-aos="fade-up">
                <ContactForm />
              </div>
            </div>
          </div>
        </div>
      </section>

      <CtaBand title="You Can Help—Contribute Today!" label="Donate" href="/donation" />
    </>
  );
}
