import type { Metadata } from "next";
import { ChevronDown, SectionTitle } from "@/components/ui";
import { CtaBand, PageBanner } from "@/components/site-blocks";
import { getFaqs } from "@/lib/admin/collections";
import { MEDIA } from "@/lib/img";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Frequently asked questions about the Sustainable Agriculture Foundation (SAF).",
};

export default async function FaqPage() {
  const faqs = await getFaqs();
  return (
    <>
      <PageBanner title="FAQ" path="/faq" image={`${MEDIA}/2025/02/donors-and-partners.jpg`} crumbs={[{ label: "faq" }]} />
      <section className="py-[50px] md:py-[100px]">
        <div className="site-container !max-w-[1190px]">
          <SectionTitle>Frequently Asked Questions (FAQ)</SectionTitle>
          <div data-aos="fade-up" className="mt-10 w-full border-t border-gray-50">
            {faqs.map((faq, i) => (
              <details key={faq.question} className="group border-b border-gray-50" open={i === 0}>
                <summary className="flex list-none items-center justify-between gap-4 py-[25px] text-left text-lg font-medium leading-[28px] text-gray-800 transition-all group-open:py-[15px] md:text-[22px] md:leading-[32px]">
                  {faq.question}
                  <ChevronDown className="h-4 w-4 shrink-0 transition-transform duration-200 group-open:rotate-180" />
                </summary>
                <div className="pb-[25px] pt-0 text-base font-normal leading-[26px] text-gray-600">{faq.answer}</div>
              </details>
            ))}
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
