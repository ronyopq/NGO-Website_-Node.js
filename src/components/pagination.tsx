import Link from "next/link";

/**
 * Page navigation for the public website.
 *
 * A plain server component: every page number is a real link, so the list can
 * be paged through with the keyboard, works without JavaScript, and each page
 * has its own address that can be shared and indexed. Any other query already
 * in the address (a region filter, a search term, a category) is carried over,
 * so paging never throws the visitor back to an unfiltered list.
 */
export type PagerParams = Record<string, string | number | null | undefined>;

function buildHref(basePath: string, page: number, params: PagerParams) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === null || value === undefined || value === "") continue;
    if (key === "page") continue;
    search.set(key, String(value));
  }
  // Page 1 keeps the clean address, so the first page of every list has one URL.
  if (page > 1) search.set("page", String(page));
  const query = search.toString();
  return query ? `${basePath}?${query}` : basePath;
}

/** 1 … 4 5 [6] 7 8 … 20 — always the first, the last and the neighbours. */
function pageWindow(page: number, pages: number): (number | "gap")[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const out: (number | "gap")[] = [1];
  const from = Math.max(2, page - 1);
  const to = Math.min(pages - 1, page + 1);
  if (from > 2) out.push("gap");
  for (let i = from; i <= to; i += 1) out.push(i);
  if (to < pages - 1) out.push("gap");
  out.push(pages);
  return out;
}

export function SitePagination({
  page,
  pages,
  basePath,
  params = {},
  total,
  perPage,
  noun = "item",
  nounPlural,
  className = "",
}: {
  page: number;
  pages: number;
  basePath: string;
  /** Other query parameters to keep, e.g. { region: "Kenya", q: "seed" }. */
  params?: PagerParams;
  /** Total number of items, for the “Showing 13–24 of 46” line. */
  total?: number;
  perPage?: number;
  noun?: string;
  nounPlural?: string;
  className?: string;
}) {
  if (!pages || pages <= 1) return null;

  const current = Math.min(Math.max(1, page), pages);
  const label = nounPlural ?? `${noun}s`;
  const first = total !== undefined && perPage ? (current - 1) * perPage + 1 : 0;
  const last = total !== undefined && perPage ? Math.min(current * perPage, total) : 0;

  return (
    <nav className={`saf-pager ${className}`.trim()} aria-label="Page navigation">
      {total !== undefined && perPage ? (
        <p className="saf-pager-status">
          Showing <strong>{first}</strong>–<strong>{last}</strong> of <strong>{total}</strong> {total === 1 ? noun : label}
          <span className="saf-pager-page">
            Page {current} of {pages}
          </span>
        </p>
      ) : null}

      <ul className="saf-pager-list">
        <li>
          {current > 1 ? (
            <Link className="saf-pager-btn saf-pager-prev" href={buildHref(basePath, current - 1, params)} rel="prev">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M15 18l-6-6 6-6" />
              </svg>
              <span>Previous</span>
            </Link>
          ) : (
            <span className="saf-pager-btn is-disabled" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M15 18l-6-6 6-6" />
              </svg>
              <span>Previous</span>
            </span>
          )}
        </li>

        {pageWindow(current, pages).map((entry, i) =>
          entry === "gap" ? (
            <li key={`gap-${i}`} className="saf-pager-gap" aria-hidden="true">
              …
            </li>
          ) : entry === current ? (
            <li key={entry}>
              <span className="saf-pager-num is-current" aria-current="page">
                {entry}
              </span>
            </li>
          ) : (
            <li key={entry}>
              <Link className="saf-pager-num" href={buildHref(basePath, entry, params)} aria-label={`Go to page ${entry}`}>
                {entry}
              </Link>
            </li>
          ),
        )}

        <li>
          {current < pages ? (
            <Link className="saf-pager-btn saf-pager-next" href={buildHref(basePath, current + 1, params)} rel="next">
              <span>Next</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </Link>
          ) : (
            <span className="saf-pager-btn is-disabled" aria-hidden="true">
              <span>Next</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </span>
          )}
        </li>
      </ul>
    </nav>
  );
}

/** Reads `?page=` safely — anything odd becomes page 1. */
export function readPage(value: string | string[] | undefined): number {
  const raw = Array.isArray(value) ? value[0] : value;
  const parsed = Number.parseInt(String(raw ?? "1"), 10);
  if (!Number.isFinite(parsed) || parsed < 1) return 1;
  return Math.min(parsed, 10_000);
}

/** Cuts a list down to one page, and reports what the pager needs. */
export function paginate<T>(items: T[], page: number, perPage: number) {
  const total = items.length;
  const pages = Math.max(1, Math.ceil(total / perPage));
  const current = Math.min(Math.max(1, page), pages);
  const start = (current - 1) * perPage;
  return { rows: items.slice(start, start + perPage), total, pages, page: current, perPage };
}
