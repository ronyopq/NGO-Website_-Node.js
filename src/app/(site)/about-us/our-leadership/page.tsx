import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand, PageBanner } from "@/components/site-blocks";
import { OnThisPage } from "@/components/on-this-page";
import { SectionTitle } from "@/components/ui";
import { opt } from "@/lib/img";
import { TeamGrid } from "@/components/team-grid";
import { getTeam } from "@/lib/admin/team";
import { getSiteText } from "@/lib/site-text";
import { getSiteContent } from "@/lib/site-content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/about-us/our-leadership" },
  title: "Our Leadership",
  description: "Meet the people of the Sustainable Agriculture Foundation.",
};

/**
 * About us → Our Leadership.
 *
 * Leaders are shown as a feature card with their full biography; everybody
 * else appears in a modern, filterable grid. Everything comes from admin →
 * Team, falling back to the list that ships with the site.
 */
export default async function LeadershipPage() {
  const [team, content, text] = await Promise.all([getTeam(), getSiteContent(), getSiteText()]);
  const people = team.filter((member) => member.name && member.name.toLowerCase() !== "name");
  const leaders = people.filter((person) => person.featured);
  const rest = people.filter((person) => !person.featured);
  const countries = Array.from(new Set(people.map((p) => p.country).filter(Boolean))).sort();
  const showLeaders = leaders.length > 0 ? leaders : rest.slice(0, 0);

  return (
    <>
      <PageBanner
        title={text.leadershipBannerTitle}
        path="/about-us/our-leadership"
        crumbs={[{ label: "about us", href: "/about-us" }, { label: "our leadership" }]}
      />

      {/* --------------------------------------------------- featured leaders */}
      {showLeaders.length > 0 || rest.length > 0 ? (
        <div className="site-container pt-[30px] md:pt-[40px]">
          <OnThisPage
            items={[
              ...(showLeaders.length > 0 ? [{ id: "leadership", label: "Leadership" }] : []),
              ...(rest.length > 0 ? [{ id: "our-team", label: text.leadershipTeamHeading || "Our Team" }] : []),
            ]}
          />
        </div>
      ) : null}

      {showLeaders.length > 0 ? (
        <section id="leadership" className="scroll-mt-[120px] py-[50px] md:py-[90px]">
          <div className="site-container">
            <SectionTitle className="mb-3">Leadership</SectionTitle>
            <p data-aos="fade-up" className="mb-10 max-w-[680px] text-base leading-[26px] text-gray-600">
              The people who set the direction for our work across {countries.length > 1 ? `${countries.length} countries` : "the organisation"}.
            </p>

            <div className="flex flex-col gap-8">
              {showLeaders.map((person, index) => (
                <article
                  key={person.id}
                  data-aos="fade-up"
                  data-aos-delay={String(index * 80)}
                  className="group grid grid-cols-1 items-center gap-6 overflow-hidden rounded-[16px] border border-gray-50 bg-white p-4 shadow-sm transition-shadow duration-500 hover:shadow-xl md:grid-cols-[minmax(0,260px)_1fr] md:gap-10 md:p-6 lg:grid-cols-[minmax(0,300px)_1fr] lg:p-8"
                >
                  <div className="relative mx-auto w-full max-w-[300px] overflow-hidden rounded-[12px] bg-surface md:mx-0">
                    {person.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        alt={person.name}
                        loading="lazy"
                        src={opt(person.image, 640)}
                        className="aspect-[4/5] w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex aspect-[4/5] w-full items-center justify-center bg-surface text-5xl font-semibold text-gray-400">
                        {person.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    {person.country ? (
                      <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-gray-800 shadow-sm">
                        {person.country}
                      </span>
                    ) : null}
                  </div>

                  <div className="flex flex-col">
                    {person.role ? (
                      <p className="mb-2 text-sm font-semibold uppercase tracking-[0.08em] text-red-600">{person.role}</p>
                    ) : null}
                    <h3 className="mb-4 text-[26px] font-semibold leading-[34px] text-gray-800 md:text-[32px] md:leading-[42px]">
                      {person.name}
                    </h3>
                    {person.bio ? (
                      <div className="space-y-3 text-base leading-[27px] text-gray-600">
                        {person.bio
                          .split(/\n{2,}/)
                          .slice(0, 2)
                          .map((paragraph, i) => (
                            <p key={i}>{paragraph}</p>
                          ))}
                      </div>
                    ) : null}
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      {person.linkedin ? (
                        <a
                          href={person.linkedin}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 rounded-full border border-gray-50 px-4 py-2 text-sm font-semibold text-gray-800 transition-colors duration-300 hover:border-red-600 hover:text-red-600"
                        >
                          LinkedIn profile
                        </a>
                      ) : null}
                      {person.email ? (
                        <a
                          href={`mailto:${person.email}`}
                          className="inline-flex items-center gap-2 rounded-full border border-gray-50 px-4 py-2 text-sm font-semibold text-gray-800 transition-colors duration-300 hover:border-red-600 hover:text-red-600"
                        >
                          Get in touch
                        </a>
                      ) : null}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* ------------------------------------------------------- the team grid */}
      <section id="our-team" className="scroll-mt-[120px] bg-surface py-[50px] md:py-[100px]">
        <div className="site-container">
          <SectionTitle className="mb-3">{text.leadershipTeamHeading}</SectionTitle>
          <p data-aos="fade-up" className="max-w-[740px] text-base font-normal leading-[26px] text-gray-600">
            {text.leadershipTeamIntro}
          </p>

          <TeamGrid
            people={rest.map((person) => ({
              id: person.id,
              name: person.name,
              role: person.role,
              bio: person.bio,
              image: person.image,
              country: person.country,
              email: person.email,
              linkedin: person.linkedin,
            }))}
            countries={countries}
          />
        </div>
      </section>

      {/* --------------------------------------------------------- join the team */}
      <section className="py-[50px] md:py-[90px]">
        <div className="site-container">
          <div
            data-aos="fade-up"
            className="flex flex-col items-start justify-between gap-6 rounded-[16px] border border-gray-50 bg-white p-6 md:flex-row md:items-center md:p-10"
          >
            <div className="max-w-[620px]">
              <h2 className="mb-2 text-[24px] font-semibold leading-[32px] text-gray-800 md:text-[30px] md:leading-[40px]">
                {text.leadershipJoinHeading}
              </h2>
              <p className="text-base leading-[26px] text-gray-600">
                {text.leadershipJoinText}
              </p>
            </div>
            <Link
              href="/career"
              className="site-btn inline-flex shrink-0 items-center gap-2 rounded-full bg-red-600 px-6 py-3 text-sm font-semibold text-white transition-colors duration-300 hover:bg-red-900 md:py-[15px] md:text-base"
            >
              {text.leadershipJoinButton}
            </Link>
          </div>
        </div>
      </section>

      <CtaBand title={content.home.cta.title} label={content.home.cta.label} href={content.home.cta.href} />
    </>
  );
}
