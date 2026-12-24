import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SectionTitle } from "@/components/ui";
import { CtaBand, PageBanner } from "@/components/site-blocks";
import { opt } from "@/lib/img";
import { COUNTRIES, COUNTRY_LEADERSHIP, getCountry, type CountrySlug } from "@/content/extra";
import { getTeam } from "@/lib/admin/team";

/**
 * Global Presence → a country → Our Leadership.
 *
 * The people come from the team manager in the admin when the office has
 * members recorded there; otherwise the leadership that ships with the site is
 * shown, grouped into leadership, board and advisory board — exactly like the
 * reference website.
 */
export async function countryLeadershipMetadata(slug: CountrySlug): Promise<Metadata> {
  const country = getCountry(slug);
  return {
    title: country ? `${country.name} Leadership Team` : "Our Leadership",
  };
}

export async function CountryLeadership({ slug }: { slug: CountrySlug }) {
  const country = getCountry(slug);
  if (!country) notFound();

  // The shipped grouping (Leadership Team / Executive Board / Advisory Board)
  // stays exactly as it is until an administrator puts people of this country
  // into a named board in Content → Team.
  const shipped = COUNTRY_LEADERSHIP[slug];
  const team = await getTeam();
  const fromAdmin = team.filter(
    (member) => member.country.toLowerCase() === country.name.toLowerCase() && member.group.trim() !== "",
  );

  let groups = shipped.groups;
  if (fromAdmin.length > 0) {
    const order: string[] = [];
    const byGroup = new Map<string, { name: string; role: string; image: string; group: string }[]>();
    fromAdmin.forEach((member) => {
      const key = member.group.trim();
      if (!byGroup.has(key)) {
        byGroup.set(key, []);
        order.push(key);
      }
      byGroup.get(key)?.push({ name: member.name, role: member.role, image: member.image, group: key });
    });
    groups = order.map((heading) => ({ heading, people: byGroup.get(heading) ?? [] }));
  }

  return (
    <>
      <PageBanner
        title={slug === "kenya" ? "Africa" : "Our Leadership"}
        path={`/${slug}/our-leadership`}
        image={country.banner}
        crumbs={[
          { label: "global presence", href: "/global-presence" },
          { label: country.name, href: `/${slug}` },
          { label: "our leadership" },
        ]}
      />

      {groups.map((group) => (
        <section key={group.heading} className="py-[40px] first:pt-[50px] md:py-[70px] md:first:pt-[90px] last:pb-[60px] md:last:pb-[100px]">
          <div className="site-container">
            <SectionTitle className="mb-8">{group.heading}</SectionTitle>
            <ul className="grid grid-cols-2 gap-5 sm:grid-cols-2 md:gap-[26px] lg:grid-cols-3 xl:grid-cols-4">
              {group.people.map((person, index) => (
                <li
                  key={`${person.name}-${index}`}
                  data-aos="fade-up"
                  data-aos-delay={String(Math.min(index, 6) * 60)}
                  className="group flex flex-col overflow-hidden rounded-[12px] bg-white shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="overflow-hidden bg-surface">
                    {person.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        alt={person.name}
                        loading="lazy"
                        src={opt(person.image, 640)}
                        className="aspect-[4/5] w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex aspect-[4/5] w-full items-center justify-center text-4xl font-semibold text-gray-400">
                        {person.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col gap-1 p-4 md:p-5">
                    <h4 className="break-words text-lg font-semibold leading-[26px] text-gray-800">{person.name}</h4>
                    <p className="text-sm font-medium leading-[21px] text-red-600">{person.role}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      <CtaBand href={`/${slug}/contact-us`} />
    </>
  );
}

export const LEADERSHIP_SLUGS: CountrySlug[] = COUNTRIES.map((c) => c.slug);
