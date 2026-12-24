import Link from "next/link";
import type { ReactNode } from "react";

export const inputClass =
  "w-full rounded-lg border border-brand-200 bg-white px-3 py-2 text-sm text-brand-950 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100";
export const labelClass = "mb-1 block text-[11px] font-semibold uppercase tracking-[0.1em] text-brand-600 dark:text-brand-300";
export const btnPrimary =
  "inline-flex items-center gap-1.5 rounded-lg bg-brand-700 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-brand-800 disabled:opacity-60 dark:bg-brand-500 dark:text-slate-950";
export const btnGhost =
  "inline-flex items-center gap-1.5 rounded-lg border border-brand-200 bg-white px-3 py-2 text-sm font-semibold text-brand-700 transition hover:border-brand-500 hover:text-brand-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200";
export const btnDanger =
  "inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 dark:border-red-900 dark:bg-slate-900 dark:text-red-300";

export function Card({ children, className = "", title, description, actions }: { children?: ReactNode; className?: string; title?: string; description?: string; actions?: ReactNode }) {
  return (
    <section className={`rounded-xl border border-brand-100 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900 ${className}`}>
      {title ? (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-brand-100 px-5 py-4 dark:border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-brand-900 dark:text-slate-100">{title}</h2>
            {description ? <p className="mt-0.5 text-xs text-brand-600 dark:text-slate-400">{description}</p> : null}
          </div>
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </header>
      ) : null}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function PageHeader({ title, description, actions, crumbs }: { title: string; description?: string; actions?: ReactNode; crumbs?: string[] }) {
  return (
    <header className="mb-6">
      {crumbs?.length ? (
        <nav className="mb-2 flex flex-wrap items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-brand-500 dark:text-slate-500">
          {crumbs.map((c, i) => (
            <span key={`${c}-${i}`} className="flex items-center gap-1.5">
              {i > 0 ? <span aria-hidden>/</span> : null}
              {c}
            </span>
          ))}
        </nav>
      ) : null}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-brand-900 dark:text-slate-100">{title}</h1>
          {description ? <p className="mt-1 max-w-3xl text-sm text-brand-600 dark:text-slate-400">{description}</p> : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
    </header>
  );
}

export function Stat({ label, value, hint, tone = "default", href }: { label: string; value: string | number; hint?: string; tone?: "default" | "good" | "warn" | "bad"; href?: string }) {
  const toneClass = {
    default: "text-brand-900 dark:text-slate-100",
    good: "text-emerald-600 dark:text-emerald-400",
    warn: "text-amber-600 dark:text-amber-400",
    bad: "text-red-600 dark:text-red-400",
  }[tone];
  const body = (
    <div className="rounded-xl border border-brand-100 bg-white p-4 shadow-xs transition hover:border-brand-300 dark:border-slate-800 dark:bg-slate-900">
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-500 dark:text-slate-400">{label}</p>
      <p className={`mt-1.5 text-2xl font-bold leading-tight ${toneClass}`}>{value}</p>
      {hint ? <p className="mt-1 text-xs text-brand-500 dark:text-slate-500">{hint}</p> : null}
    </div>
  );
  return href ? <Link href={href}>{body}</Link> : body;
}

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "good" | "warn" | "bad" | "info" }) {
  const tones = {
    neutral: "bg-brand-50 text-brand-700 dark:bg-slate-800 dark:text-slate-300",
    good: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    warn: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
    bad: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300",
    info: "bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
  };
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${tones[tone]}`}>{children}</span>;
}

export function Field({ label, children, hint, className = "" }: { label: string; children: ReactNode; hint?: string; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className={labelClass}>{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-[11px] text-brand-500 dark:text-slate-500">{hint}</span> : null}
    </label>
  );
}

export function Table({ head, children, empty }: { head: string[]; children: ReactNode; empty?: boolean }) {
  if (empty) return <p className="py-8 text-center text-sm text-brand-500 dark:text-slate-500">Nothing to show yet.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-brand-100 text-left dark:border-slate-800">
            {head.map((h) => (
              <th key={h} className="px-3 py-2.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-brand-500 dark:text-slate-400">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-brand-50 dark:divide-slate-800">{children}</tbody>
      </table>
    </div>
  );
}

export function Td({ children, className = "" }: { children?: ReactNode; className?: string }) {
  return <td className={`px-3 py-2.5 align-middle text-brand-800 dark:text-slate-200 ${className}`}>{children}</td>;
}

export function Tabs({ tabs, active, basePath, param = "tab" }: { tabs: { key: string; label: string; count?: number }[]; active: string; basePath: string; param?: string }) {
  return (
    <div className="mb-5 flex flex-wrap gap-2">
      {tabs.map((tab) => {
        const href = tab.key === "all" ? basePath : `${basePath}?${param}=${encodeURIComponent(tab.key)}`;
        const selected = tab.key === active;
        return (
          <Link
            key={tab.key}
            href={href}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-semibold transition ${
              selected
                ? "border-brand-700 bg-brand-700 text-white dark:bg-brand-500 dark:text-slate-950"
                : "border-brand-200 bg-white text-brand-700 hover:border-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            }`}
          >
            {tab.label}
            {typeof tab.count === "number" ? <span className="text-xs opacity-70">{tab.count}</span> : null}
          </Link>
        );
      })}
    </div>
  );
}

export function Pagination({ page, pages, basePath, extra = "" }: { page: number; pages: number; basePath: string; extra?: string }) {
  if (pages <= 1) return null;
  return (
    <nav className="mt-4 flex items-center justify-between text-sm">
      <Link
        href={`${basePath}?page=${Math.max(1, page - 1)}${extra}`}
        aria-disabled={page <= 1}
        className={`rounded-lg border px-3 py-1.5 font-semibold ${page <= 1 ? "pointer-events-none opacity-40" : "border-brand-200 text-brand-700 hover:border-brand-500 dark:border-slate-700 dark:text-slate-300"}`}
      >
        Previous
      </Link>
      <span className="text-xs text-brand-500 dark:text-slate-500">
        Page {page} of {pages}
      </span>
      <Link
        href={`${basePath}?page=${Math.min(pages, page + 1)}${extra}`}
        aria-disabled={page >= pages}
        className={`rounded-lg border px-3 py-1.5 font-semibold ${page >= pages ? "pointer-events-none opacity-40" : "border-brand-200 text-brand-700 hover:border-brand-500 dark:border-slate-700 dark:text-slate-300"}`}
      >
        Next
      </Link>
    </nav>
  );
}

export function Notice({ state }: { state?: { error?: string; success?: string } | null }) {
  if (!state?.error && !state?.success) return null;
  return (
    <p
      role="status"
      className={`mb-4 rounded-lg border px-4 py-2.5 text-sm font-medium ${
        state.error
          ? "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
          : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300"
      }`}
    >
      {state.error ?? state.success}
    </p>
  );
}

export function Alert({ tone = "info", title, children }: { tone?: "info" | "warn" | "bad" | "good"; title: string; children?: ReactNode }) {
  const tones = {
    info: "border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-900 dark:bg-sky-950 dark:text-sky-200",
    warn: "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200",
    bad: "border-red-200 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-200",
    good: "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
  };
  return (
    <div className={`rounded-xl border p-4 text-sm ${tones[tone]}`}>
      <p className="font-semibold">{title}</p>
      {children ? <div className="mt-1 text-[13px] leading-relaxed opacity-90">{children}</div> : null}
    </div>
  );
}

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
