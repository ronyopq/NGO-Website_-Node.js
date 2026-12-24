import type { Metadata } from "next";
import { ContactForm } from "@/components/forms";
import { SectionTitle } from "@/components/ui";
import { CtaBand, PageBanner } from "@/components/site-blocks";
import { getSnapshot } from "@/lib/snapshots";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Contact the Sustainable Agriculture Foundation offices in Switzerland, Bangladesh and Kenya.",
};

export default function ContactPage() {
  const snapshot = getSnapshot("contact-us");

  return (
    <>
      {snapshot ? (
        <div dangerouslySetInnerHTML={{ __html: snapshot.html }} />
      ) : (
        <PageBanner title="Contact Us" path="/contact-us" crumbs={[{ label: "contact us" }]} />
      )}

      <section className="py-[50px] md:py-[100px]">
        <div className="site-container !max-w-[1000px]">
          <SectionTitle className="mb-5">Send us a message</SectionTitle>
          <p data-aos="fade-up" className="mb-[30px] text-base font-normal leading-[26px] text-gray-600 md:mb-10">
            We’d love to hear from you. Whether you are a farmer, donor, partner, researcher, or
            stakeholder, our team is ready to help.
          </p>
          <div data-aos="fade-up">
            <ContactForm />
          </div>
        </div>
      </section>

      <CtaBand title="You Can Help—Contribute Today!" label="Donate" href="/donation" />
    </>
  );
}
