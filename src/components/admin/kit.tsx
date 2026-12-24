import Link from "next/link";
import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";

/**
 * WordPress admin component kit.
 *
 * Every export keeps the name and signature the 22 existing admin screens
 * already import, but the markup is now WordPress': post boxes instead of
 * rounded cards, `.wp-list-table widefat striped` instead of generic tables,
 * `.notice-*` banners, `.subsubsub` filters and `.button` controls. The actual
 * styling lives in `src/app/admin/wp-admin.css`.
 */

/* ------------------------------------------------------------------ *
 * Form control class names (WordPress .regular-text / .button)
 * ------------------------------------------------------------------ */

export const inputClass = "regular-text";
export const labelClass = "wp-field-label";
export const btnPrimary = "button button-primary";
export const btnGhost = "button";
export const btnDanger = "button button-danger";

/* ------------------------------------------------------------------ *
 * Post box (WordPress .postbox)
 * ------------------------------------------------------------------ */

export function Card({
  children,
  className = "",
  title,
  description,
  actions,
}: {
  children?: ReactNode;
  className?: string;
  title?: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <section className={`postbox ${className}`}>
      {title ? (
        <div className="postbox-header">
          <h2 className="hndle">{title}</h2>
          {actions ? <div className="postbox-actions">{actions}</div> : null}
        </div>
      ) : null}
      <div className="inside">
        {description ? <p className="description">{description}</p> : null}
        {children}
      </div>
    </section>
  );
}

/**
 * Responsive grid for two or more cards. Equal heights, no dead space, and it
 * collapses to a single column on its own when there is not enough room.
 */
export function CardGrid({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`wp-card-grid is-even ${className}`}>{children}</div>;
}

/* ------------------------------------------------------------------ *
 * Screen title (WordPress h1.wp-heading-inline + .page-title-action)
 * ------------------------------------------------------------------ */

export function PageHeader({
  title,
  description,
  actions,
  crumbs,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  crumbs?: string[];
}) {
  return (
    <header>
      {crumbs?.length ? (
        <nav className="wp-heading-crumbs">
          {crumbs.map((c, i) => (
            <span key={`${c}-${i}`}>
              {i > 0 ? <span aria-hidden> ‹ </span> : null}
              {c}
            </span>
          ))}
        </nav>
      ) : null}
      <h1 className="wp-heading-inline">{title}</h1>
      {actions ? <span className="wp-heading-actions">{actions}</span> : null}
      <hr className="wp-header-end" />
      {description ? <p className="wp-heading-description">{description}</p> : null}
    </header>
  );
}

/* ------------------------------------------------------------------ *
 * Stat tile (WordPress "At a Glance" / Site Health numbers)
 * ------------------------------------------------------------------ */

export function Stat({
  label,
  value,
  hint,
  tone = "default",
  href,
}: {
  label: string;
  value: string | number;
  hint?: string;
  tone?: "default" | "good" | "warn" | "bad";
  href?: string;
}) {
  const toneClass = tone === "default" ? "" : tone;
  const body = (
    <>
      <span className="wp-stat-label">{label}</span>
      <span className={`wp-stat-value ${toneClass}`}>{value}</span>
      {hint ? <span className="wp-stat-hint">{hint}</span> : null}
    </>
  );
  return href ? (
    <Link href={href} className="wp-stat">
      {body}
    </Link>
  ) : (
    <div className="wp-stat">{body}</div>
  );
}

/* ------------------------------------------------------------------ *
 * State badge
 * ------------------------------------------------------------------ */

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "good" | "warn" | "bad" | "info" }) {
  const tones = {
    neutral: "wp-badge-neutral",
    good: "wp-badge-good",
    warn: "wp-badge-warn",
    bad: "wp-badge-bad",
    info: "wp-badge-info",
  };
  return <span className={`wp-badge ${tones[tone]}`}>{children}</span>;
}

/* ------------------------------------------------------------------ *
 * Stacked form field (WordPress label + regular-text + description)
 * ------------------------------------------------------------------ */

export function Field({ label, children, hint, className = "" }: { label: string; children: ReactNode; hint?: string; className?: string }) {
  return (
    <label className={`wp-field ${className}`}>
      <span className={labelClass}>{label}</span>
      {children}
      {hint ? <span className="description">{hint}</span> : null}
    </label>
  );
}

/* ------------------------------------------------------------------ *
 * List table (WordPress .wp-list-table widefat striped)
 * ------------------------------------------------------------------ */

/**
 * Stamps `data-colname` on every cell so the mobile stylesheet can turn each
 * row into a labelled card. Done here, once, instead of in 22 screens.
 */
function labelRows(rows: ReactNode, head: string[]): ReactNode {
  return Children.map(rows, (row) => {
    if (!isValidElement(row)) return row;
    const rowElement = row as ReactElement<{ children?: ReactNode }>;
    // The callers pass plain <tr> elements; anything else is left alone.
    if (rowElement.type !== "tr") return rowElement;
    const cells = Children.map(rowElement.props.children, (cell, index) => {
      if (!isValidElement(cell)) return cell;
      const cellElement = cell as ReactElement<{ colName?: string; "data-colname"?: string; children?: ReactNode }>;
      const name = head[index];
      if (!name) return cellElement;
      if (cellElement.type === Td) return cloneElement(cellElement, { colName: cellElement.props.colName ?? name });
      // A raw <td> passed straight into <Table>.
      return cloneElement(cellElement, { "data-colname": cellElement.props["data-colname"] ?? name });
    });
    return cloneElement(rowElement, { children: cells });
  });
}

export function Table({ head, children, empty }: { head: string[]; children: ReactNode; empty?: boolean }) {
  const columns = head.length || 1;
  return (
    <div className="wp-table-wrap">
      <table className="wp-list-table widefat striped">
        <thead>
          <tr>
            {head.map((h) => (
              <th key={`h-${h}`} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {empty ? (
            <tr>
              <td className="no-items" colSpan={columns}>
                No items found.
              </td>
            </tr>
          ) : (
            labelRows(children, head)
          )}
        </tbody>
        {empty ? null : (
          <tfoot>
            <tr>
              {head.map((h) => (
                <th key={`f-${h}`} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}

export function Td({
  children,
  className = "",
  colName,
}: {
  children?: ReactNode;
  className?: string;
  /** Column heading, used by the mobile card layout. Filled in by <Table>. */
  colName?: string;
}) {
  return (
    <td className={className} data-colname={colName}>
      {children}
    </td>
  );
}

/* ------------------------------------------------------------------ *
 * Status filters (WordPress .subsubsub — "All (12) | Published (10)")
 * ------------------------------------------------------------------ */

export function Tabs({
  tabs,
  active,
  basePath,
  param = "tab",
}: {
  tabs: { key: string; label: string; count?: number }[];
  active: string;
  basePath: string;
  param?: string;
}) {
  return (
    <ul className="subsubsub">
      {tabs.map((tab) => {
        const href = tab.key === "all" ? basePath : `${basePath}?${param}=${encodeURIComponent(tab.key)}`;
        const selected = tab.key === active;
        return (
          <li key={tab.key}>
            <Link href={href} className={selected ? "current" : undefined} aria-current={selected ? "page" : undefined}>
              {tab.label}
              {typeof tab.count === "number" ? <span className="count"> ({tab.count})</span> : null}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/* ------------------------------------------------------------------ *
 * Pagination (WordPress .tablenav-pages)
 * ------------------------------------------------------------------ */

export function Pagination({
  page,
  pages,
  basePath,
  extra = "",
  total,
  perPage,
  noun = "item",
  nounPlural,
}: {
  page: number;
  pages: number;
  basePath: string;
  extra?: string;
  /** Total number of records, for the “Showing 21–40 of 96” line. */
  total?: number;
  perPage?: number;
  noun?: string;
  nounPlural?: string;
}) {
  if (pages <= 1) return null;

  const current = Math.min(Math.max(1, page), pages);
  const href = (target: number) => `${basePath}?page=${target}${extra}`;
  const window: number[] = [];
  const from = Math.max(1, Math.min(current - 2, pages - 4));
  const to = Math.min(pages, Math.max(current + 2, 5));
  for (let i = from; i <= to; i += 1) window.push(i);

  const label = nounPlural ?? `${noun}s`;
  const showRange = typeof total === "number" && typeof perPage === "number" && total > 0;
  const first = showRange ? (current - 1) * perPage! + 1 : 0;
  const last = showRange ? Math.min(current * perPage!, total!) : 0;

  return (
    <div className="tablenav">
      <span className="displaying-num">
        {showRange ? (
          <>
            Showing <strong>{first}</strong>–<strong>{last}</strong> of <strong>{total}</strong> {total === 1 ? noun : label}
          </>
        ) : (
          `Page ${current} of ${pages}`
        )}
      </span>
      <nav className="tablenav-pages" aria-label="Pagination">
        {current > 1 ? (
          <Link className="page-numbers first" href={href(1)} aria-label="First page">
            «
          </Link>
        ) : (
          <span className="page-numbers disabled" aria-hidden>
            «
          </span>
        )}
        {current <= 1 ? (
          <span className="page-numbers disabled" aria-hidden>
            ‹
          </span>
        ) : (
          <Link className="page-numbers prev" href={href(current - 1)} aria-label="Previous page" rel="prev">
            ‹
          </Link>
        )}
        {window.map((n) =>
          n === current ? (
            <span key={n} className="page-numbers current" aria-current="page">
              {n}
            </span>
          ) : (
            <Link key={n} className="page-numbers" href={href(n)} aria-label={`Page ${n}`}>
              {n}
            </Link>
          )
        )}
        {current >= pages ? (
          <span className="page-numbers disabled" aria-hidden>
            ›
          </span>
        ) : (
          <Link className="page-numbers next" href={href(current + 1)} aria-label="Next page" rel="next">
            ›
          </Link>
        )}
        {current < pages ? (
          <Link className="page-numbers last" href={href(pages)} aria-label="Last page">
            »
          </Link>
        ) : (
          <span className="page-numbers disabled" aria-hidden>
            »
          </span>
        )}
      </nav>
    </div>
  );
}

/** Reads `?page=` for an admin screen — anything odd becomes page 1. */
export function readAdminPage(value: string | string[] | undefined): number {
  const raw = Array.isArray(value) ? value[0] : value;
  const parsed = Number.parseInt(String(raw ?? "1"), 10);
  if (!Number.isFinite(parsed) || parsed < 1) return 1;
  return Math.min(parsed, 10_000);
}

/* ------------------------------------------------------------------ *
 * Notices (WordPress .notice-success / .notice-error)
 * ------------------------------------------------------------------ */

export function Notice({ state }: { state?: { error?: string; success?: string } | null }) {
  if (!state?.error && !state?.success) return null;
  return (
    <div role="status" className={`notice inline ${state.error ? "notice-error" : "notice-success"}`}>
      <p>{state.error ?? state.success}</p>
    </div>
  );
}

export function Alert({ tone = "info", title, children }: { tone?: "info" | "warn" | "bad" | "good"; title: string; children?: ReactNode }) {
  const tones = {
    info: "notice-info",
    warn: "notice-warning",
    bad: "notice-error",
    good: "notice-success",
  };
  return (
    <div className={`notice inline ${tones[tone]}`}>
      <p>
        <strong>{title}</strong>
        {children ? <> {children}</> : null}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Shared formatters
 * ------------------------------------------------------------------ */

export function dt(value: Date | string | null | undefined): string {
  if (!value) return "—";
  return new Date(value).toISOString().slice(0, 16).replace("T", " ");
}

export function bytes(value: number): string {
  if (value < 1024) return `${value} B`;
  const units = ["KB", "MB", "GB"];
  let out = value / 1024;
  let i = 0;
  while (out >= 1024 && i < units.length - 1) {
    out /= 1024;
    i += 1;
  }
  return `${out.toFixed(1)} ${units[i]}`;
}
