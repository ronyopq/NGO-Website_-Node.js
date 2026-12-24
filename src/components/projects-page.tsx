import Link from "next/link";
import type { Metadata } from "next";
import { ChevronRight, SectionTitle } from "@/components/ui";
import { CtaBand, PageBanner } from "@/components/site-blocks";
import { opt } from "@/lib/img";
import { GALLERY_BANNERS, getCountry } from "@/content/extra";
import { getProjects } from "@/lib/admin/site-lists";
import { getSiteText } from "@/lib/site-text";

/**
 * Projects & Programs — the main page and the per-country pages.
 * Driven by admin → Projects & programmes.
 */
export async function projectsMetadata(country?: string): Promise<Metadata> {
  const office = country ? getCountry(country) : undefined;
  return {
    title: office ? `Projects & Programs – ${office.name}` : "Projects & programs",
    description: "The projects and programmes of the Sustainable Agriculture Foundation.",
  };
}

export async function ProjectsPage({ country }: { country?: string }) {
  const office = country ? getCountry(country) : undefined;
  const [all, text] = await Promise.all([getProjects(), getSiteText()]);
  const projects = office ? all.filter((project) => !project.country || project.country.toLowerCase() === office.name.toLowerCase()) : all;

  const crumbs = office
    ? [{ label: "global presence", href: "/global-presence" }, { label: office.name, href: `/${office.slug}` }, { label: "projects & programs" }]
    : [{ label: "projects & programs" }];

  return (
    <>
      <PageBanner
        title={office ? `${text.countryProjectsTitle} – ${office.name}` : text.projectsTitle}
        path={office ? `/${office.slug}/projects-and-programs` : "/projects-and-programs"}
        image={office?.banner || GALLERY_BANNERS.projects}
        crumbs={crumbs}
      />

      <section className="py-[50px] md:py-[100px]">
        <div className="site-container">
          {projects.length === 0 ? (
            <div className="mx-auto max-w-[720px] rounded-[12px] border border-gray-50 bg-white p-8 text-center md:p-12">
              <SectionTitle className="mb-4 text-center">{text.projectsEmptyHeading}</SectionTitle>
              <p className="text-base leading-[26px] text-gray-600">{text.projectsEmptyText}</p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/thematic-areas"
                  className="site-btn inline-flex items-center gap-2 rounded-full bg-red-600 px-6 py-3 text-sm font-semibold text-white transition-colors duration-300 hover:bg-red-900 md:text-base"
                >
                  Explore our thematic areas <ChevronRight />
                </Link>
                <Link
                  href="/blogs-and-articles"
                  className="site-btn inline-flex items-center gap-2 rounded-full border border-gray-50 px-6 py-3 text-sm font-semibold text-gray-800 transition-colors duration-300 hover:border-red-600 hover:text-red-600 md:text-base"
                >
                  Read our stories <ChevronRight />
                </Link>
              </div>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {projects.map((project, index) => (
                <li
                  key={`${project.title}-${index}`}
                  data-aos="fade-up"
                  data-aos-delay={String(Math.min(index, 6) * 60)}
                  className="group flex flex-col overflow-hidden rounded-[12px] bg-white shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-surface">
                    {project.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        alt={project.title}
                        loading="lazy"
                        src={opt(project.image, 828)}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : null}
                    {project.status ? (
                      <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-gray-800">{project.status}</span>
                    ) : null}
                  </div>
                  <div className="flex flex-1 flex-col p-5 md:p-6">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-red-600">
                      {[project.theme, project.country].filter(Boolean).join(" · ")}
                    </p>
                    <h3 className="mb-2 text-xl font-semibold leading-[30px] text-gray-800">{project.title}</h3>
                    <p className="mb-4 text-sm leading-[22px] text-gray-600">{project.summary}</p>
                    {project.href ? (
                      <Link href={project.href} className="mt-auto inline-flex w-fit items-center gap-2 border-b-2 border-red-600 pb-1 text-sm font-semibold text-gray-800">
                        Learn more <ChevronRight />
                      </Link>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <CtaBand href={office ? `/${office.slug}/contact-us` : "/contact-us"} />
    </>
  );
}
