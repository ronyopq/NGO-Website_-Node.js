"use client";

import { useMemo, useState } from "react";
import { ClientPager, usePageSlice } from "@/components/client-pager";
import { opt } from "@/lib/img";

const PER_PAGE = 12;

export type PublicPerson = {
  id: number;
  name: string;
  role: string;
  bio: string;
  image: string;
  country: string;
  email: string;
  linkedin: string;
};

/**
 * The team grid on About us → Our Leadership.
 *
 * A modern card grid: the photograph zooms on hover, the name plate slides up,
 * and clicking a card opens the full biography in a dialog. When more than one
 * country is represented, filter pills appear above the grid.
 */
export function TeamGrid({ people, countries }: { people: PublicPerson[]; countries: string[] }) {
  const [filter, setFilter] = useState<string>("All");
  const [open, setOpen] = useState<PublicPerson | null>(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return people.filter((person) => {
      if (filter !== "All" && person.country !== filter) return false;
      if (!term) return true;
      return `${person.name} ${person.role} ${person.bio}`.toLowerCase().includes(term);
    });
  }, [people, filter, query]);

  // Searching or filtering always starts again at the first page.
  const { rows, total, pages, page: currentPage } = usePageSlice(visible, page, PER_PAGE);

  return (
    <>
      <div className="mt-8 flex flex-col gap-4 md:mt-10 md:flex-row md:items-center md:justify-between">
        {countries.length > 1 ? (
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter the team by country">
            {["All", ...countries].map((country) => (
              <button
                key={country}
                type="button"
                onClick={() => {
                  setFilter(country);
                  setPage(1);
                }}
                className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors duration-300 ${
                  filter === country
                    ? "border-red-600 bg-red-600 text-white"
                    : "border-gray-50 bg-white text-gray-600 hover:border-red-600 hover:text-red-600"
                }`}
              >
                {country}
                <span className="ml-2 opacity-70">
                  {country === "All" ? people.length : people.filter((p) => p.country === country).length}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <span />
        )}

        <label className="relative w-full md:w-[280px]">
          <span className="sr-only">Search the team</span>
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder="Search the team…"
            className="w-full rounded-full border border-gray-50 bg-white px-5 py-2.5 text-sm text-gray-800 outline-none transition-colors duration-300 placeholder:text-gray-400 focus:border-red-600"
          />
        </label>
      </div>

      {visible.length === 0 ? (
        <p className="mt-10 text-base text-gray-600">Nobody matches that search yet — try another name or clear the filters.</p>
      ) : (
        <ul id="team-grid" className="mt-8 grid w-full grid-cols-1 gap-5 sm:grid-cols-2 md:gap-[26px] lg:grid-cols-3 xl:grid-cols-4">
          {rows.map((person, index) => (
            <li key={person.id} data-aos="fade-up" data-aos-delay={String(Math.min(index, 6) * 60)}>
              <button
                type="button"
                onClick={() => setOpen(person)}
                className="group relative flex w-full flex-col overflow-hidden rounded-[12px] bg-white text-left shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
              >
                <span className="relative block overflow-hidden bg-surface">
                  {person.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      alt={person.name}
                      loading="lazy"
                      src={opt(person.image, 640)}
                      className="aspect-[4/5] w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <span className="flex aspect-[4/5] w-full items-center justify-center bg-surface text-4xl font-semibold text-gray-400">
                      {person.name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-gray-800/70 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                  {person.country ? (
                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-gray-800">
                      {person.country}
                    </span>
                  ) : null}
                  <span className="absolute bottom-3 right-3 flex h-9 w-9 translate-y-2 items-center justify-center rounded-full bg-white text-red-600 opacity-0 shadow-md transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                      <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                    </svg>
                  </span>
                </span>

                <span className="flex flex-1 flex-col gap-1 p-4 md:p-5">
                  <span className="break-words text-lg font-semibold leading-[26px] text-gray-800">{person.name}</span>
                  {person.role ? <span className="text-sm font-medium leading-[20px] text-red-600">{person.role}</span> : null}
                  <span className="mt-1 line-clamp-2 text-sm leading-[21px] text-gray-600">
                    {person.bio ? person.bio : "Read the full biography."}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <ClientPager
        page={currentPage}
        pages={pages}
        total={total}
        perPage={PER_PAGE}
        onPage={setPage}
        noun="person"
        nounPlural="people"
        scrollTargetId="team-grid"
      />

      {open ? (
        <div
          className="fixed inset-0 z-[1000] flex items-end justify-center bg-gray-800/60 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={open.name}
          onClick={() => setOpen(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-[760px] overflow-y-auto rounded-t-[16px] bg-white p-5 shadow-2xl sm:rounded-[16px] sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setOpen(null)}
              aria-label="Close"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-gray-50 bg-white text-gray-600 transition-colors duration-300 hover:border-red-600 hover:text-red-600"
            >
              ✕
            </button>

            <div className="flex flex-col gap-5 sm:flex-row sm:gap-7">
              <div className="shrink-0">
                {open.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    alt={open.name}
                    src={opt(open.image, 640)}
                    className="h-[220px] w-[176px] rounded-[12px] bg-surface object-cover object-top sm:h-[240px] sm:w-[192px]"
                  />
                ) : (
                  <div className="flex h-[220px] w-[176px] items-center justify-center rounded-[12px] bg-surface text-4xl font-semibold text-gray-400">
                    {open.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="min-w-0">
                {open.role ? <p className="mb-1 text-sm font-semibold uppercase tracking-[0.06em] text-red-600">{open.role}</p> : null}
                <h3 className="text-[24px] font-semibold leading-[32px] text-gray-800">{open.name}</h3>
                {open.country ? <p className="mt-1 text-sm text-gray-600">{open.country}</p> : null}
                <div className="mt-4 space-y-3 text-[15px] leading-[25px] text-gray-600">
                  {(open.bio || "Biography coming soon.")
                    .split(/\n{2,}/)
                    .filter(Boolean)
                    .map((paragraph, i) => (
                      <p key={i}>{paragraph}</p>
                    ))}
                </div>
                {open.linkedin || open.email ? (
                  <div className="mt-5 flex flex-wrap gap-3">
                    {open.linkedin ? (
                      <a
                        href={open.linkedin}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-full border border-gray-50 px-4 py-2 text-sm font-semibold text-gray-800 transition-colors duration-300 hover:border-red-600 hover:text-red-600"
                      >
                        LinkedIn
                      </a>
                    ) : null}
                    {open.email ? (
                      <a
                        href={`mailto:${open.email}`}
                        className="rounded-full border border-gray-50 px-4 py-2 text-sm font-semibold text-gray-800 transition-colors duration-300 hover:border-red-600 hover:text-red-600"
                      >
                        Email
                      </a>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
