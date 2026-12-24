"use client";

/**
 * Page navigation for lists that are filtered in the browser.
 *
 * Same look as `SitePagination`, but it works on data already in memory, so
 * filtering, searching and paging stay instant and never reload the page.
 */
export function ClientPager({
  page,
  pages,
  total,
  perPage,
  onPage,
  noun = "item",
  nounPlural,
  scrollTargetId,
}: {
  page: number;
  pages: number;
  total: number;
  perPage: number;
  onPage: (page: number) => void;
  noun?: string;
  nounPlural?: string;
  /** Element to bring back into view when the page changes. */
  scrollTargetId?: string;
}) {
  if (pages <= 1) return null;

  const current = Math.min(Math.max(1, page), pages);
  const label = nounPlural ?? `${noun}s`;
  const first = (current - 1) * perPage + 1;
  const last = Math.min(current * perPage, total);

  const go = (next: number) => {
    onPage(Math.min(Math.max(1, next), pages));
    if (scrollTargetId) {
      const target = document.getElementById(scrollTargetId);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const numbers: (number | "gap")[] = [];
  if (pages <= 7) {
    for (let i = 1; i <= pages; i += 1) numbers.push(i);
  } else {
    numbers.push(1);
    const from = Math.max(2, current - 1);
    const to = Math.min(pages - 1, current + 1);
    if (from > 2) numbers.push("gap");
    for (let i = from; i <= to; i += 1) numbers.push(i);
    if (to < pages - 1) numbers.push("gap");
    numbers.push(pages);
  }

  return (
    <nav className="saf-pager" aria-label="Page navigation">
      <p className="saf-pager-status">
        Showing <strong>{first}</strong>–<strong>{last}</strong> of <strong>{total}</strong> {total === 1 ? noun : label}
        <span className="saf-pager-page">
          Page {current} of {pages}
        </span>
      </p>

      <ul className="saf-pager-list">
        <li>
          <button type="button" className="saf-pager-btn saf-pager-prev" onClick={() => go(current - 1)} disabled={current <= 1}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 18l-6-6 6-6" />
            </svg>
            <span>Previous</span>
          </button>
        </li>

        {numbers.map((entry, i) =>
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
              <button type="button" className="saf-pager-num" onClick={() => go(entry)} aria-label={`Go to page ${entry}`}>
                {entry}
              </button>
            </li>
          ),
        )}

        <li>
          <button type="button" className="saf-pager-btn saf-pager-next" onClick={() => go(current + 1)} disabled={current >= pages}>
            <span>Next</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </li>
      </ul>
    </nav>
  );
}

/** Cuts an in-memory list down to one page. */
export function usePageSlice<T>(items: T[], page: number, perPage: number) {
  const total = items.length;
  const pages = Math.max(1, Math.ceil(total / perPage));
  const current = Math.min(Math.max(1, page), pages);
  const start = (current - 1) * perPage;
  return { rows: items.slice(start, start + perPage), total, pages, page: current, perPage };
}
