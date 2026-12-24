import type { Metadata } from "next";
import { DonationForm } from "@/components/forms";
import { ButtonLink, SectionTitle } from "@/components/ui";
import { PageBanner } from "@/components/site-blocks";
import { home } from "@/content/ref";
import { getFaqs, getThematicAreas } from "@/lib/admin/collections";
import { MEDIA } from "@/lib/img";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Donation",
  description: "You can help. Contribute to the Sustainable Agriculture Foundation today.",
};

export default async function DonationPage() {
  const faqs = await getFaqs();
  const areas = await getThematicAreas();
  const why = faqs.find((f) => /why should i donate/i.test(f.question));
  const used = faqs.find((f) => /how will my donation/i.test(f.question));

  return (
    <>
      <PageBanner title="Donation" path="/donation" image={`${MEDIA}/2025/02/donors-and-partners.jpg`} crumbs={[{ label: "donation" }]} />

      <section className="bg-surface py-[50px] md:py-[100px]">
        <div className="site-container">
          <div className="flex w-full flex-col gap-10 xl:flex-row xl:items-start xl:justify-between xl:gap-[60px]">
            <div className="flex flex-col xl:w-[48%]">
              <SectionTitle className="mb-5 normal-case">You Can Help—Contribute Today!</SectionTitle>
              {why ? (
                <div data-aos="fade-up" className="mb-5 md:mb-[30px]">
                  <h3 className="mb-[10px] text-xl font-semibold leading-[32px] text-gray-800 md:text-2xl md:leading-[36px]">
                    {why.question}
                  </h3>
                  <p className="text-base font-normal leading-[26px] text-gray-600">{why.answer}</p>
                </div>
              ) : null}
              {used ? (
                <div data-aos="fade-up" className="mb-5 md:mb-[30px]">
                  <h3 className="mb-[10px] text-xl font-semibold leading-[32px] text-gray-800 md:text-2xl md:leading-[36px]">
                    {used.question}
                  </h3>
                  <p className="text-base font-normal leading-[26px] text-gray-600">{used.answer}</p>
                </div>
              ) : null}
              <div data-aos="fade-up" className="mt-[10px] grid grid-cols-2 gap-5">
                {home.counters.slice(0, 2).map((c) => (
                  <div key={c.details} className="flex flex-col gap-2">
                    <div className="flex items-center gap-4">
                      <div className="h-[50px] w-1.5 rounded-l-full bg-green-600" />
                      <p className="text-[38px] font-semibold leading-[50px] text-gray-800">
                        {c.number}
                        {c.suffix}
                      </p>
                    </div>
                    <p className="text-sm font-normal leading-[22px] text-gray-600">{c.details}</p>
                  </div>
                ))}
              </div>
              <div data-aos="fade-up" className="mt-[30px]">
                <ButtonLink href="/donors-and-partners">Donors &amp; Partners</ButtonLink>
              </div>
            </div>
            <div data-aos="fade-up" className="w-full xl:w-[48%]">
              <DonationForm areas={areas.map((a) => a.title)} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
