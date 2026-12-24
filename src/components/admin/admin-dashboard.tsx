"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { IconArrowUpRight, IconClose, IconMenu } from "@/components/icons";
import type { AdminData } from "@/lib/queries";

const field =
  "w-full rounded-xl border border-brand-200 bg-white px-4 py-2.5 text-sm text-brand-950 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100";
const label = "mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-brand-600";

const tabs = ["Overview", "Stories", "Donations", "Messages", "Subscribers"] as const;
type Tab = (typeof tabs)[number];

const categories = ["Blog", "News", "Article", "Press release"];
const countries = ["Global", "Africa", "Bangladesh", "Kenya", "India", "Indonesia", "Switzerland"];

export function AdminDashboard({ data }: { data: AdminData }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("Overview");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [showForm, setShowForm] = useState(false);

  async function call(url: string, init: RequestInit, successMessage: string) {
    setBusy(true);
    setFeedback("");
    try {
      const res = await fetch(url, init);
      const payload = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(payload.error ?? "Request failed");
      setFeedback(successMessage);
      router.refresh();
      return true;
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Request failed");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function createStory(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    const ok = await call(
      "/api/stories",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, published: values.published === "on" }),
      },
      "Story published.",
    );
    if (ok) {
      form.reset();
      setShowForm(false);
    }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  const statCards = [
    { label: "Total pledged (CHF)", value: data.totals.pledged.toLocaleString("en-CH") },
    { label: "Donation pledges", value: data.totals.donationCount },
    { label: "Enquiries", value: data.totals.messageCount },
    { label: "Subscribers", value: data.totals.subscriberCount },
    { label: "Stories", value: data.totals.storyCount },
  ];

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 md:px-8 md:py-14">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div>
          <p className="eyebrow text-brand-500">Partner portal</p>
          <h1 className="mt-3 font-display text-3xl leading-tight text-brand-950 sm:text-4xl">
            Content &amp; engagement dashboard
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-brand-700">
            Everything submitted through the public website lands here. Publish field stories to the
            blog, review pledges and keep the donor and partner pipeline moving.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-brand-300 px-5 py-2.5 text-sm font-semibold text-brand-800 transition hover:bg-brand-50"
          >
            View website <IconArrowUpRight className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={logout}
            className="rounded-full bg-brand-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-800"
          >
            Sign out
          </button>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
              tab === t
                ? "bg-brand-700 text-white"
                : "border border-brand-200 bg-white text-brand-700 hover:bg-brand-50"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {feedback ? (
        <p className="mt-6 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-800">
          {feedback}
        </p>
      ) : null}

      {/* ------------------------------------------------------------- OVERVIEW */}
      {tab === "Overview" ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {statCards.map((card) => (
            <div key={card.label} className="rounded-2xl border border-brand-100 bg-white p-6">
              <p className="font-display text-3xl text-brand-900">{card.value}</p>
              <p className="mt-2 text-xs font-semibold uppercase tracking-[0.1em] text-brand-500">
                {card.label}
              </p>
            </div>
          ))}
          <div className="sm:col-span-2 lg:col-span-5">
            <div className="rounded-2xl border border-brand-100 bg-brand-900 p-7 text-white">
              <p className="eyebrow text-lime-400">Latest activity</p>
              <ul className="mt-4 space-y-3 text-sm">
                {data.donations.slice(0, 3).map((d) => (
                  <li key={`d-${d.id}`} className="flex justify-between gap-4 border-b border-white/10 pb-3">
                    <span>
                      {d.donorName} pledged {d.currency} {Number(d.amount).toLocaleString("en-CH")}
                      {d.frequency === "monthly" ? " / month" : ""}
                    </span>
                    <span className="text-brand-300">{d.programme}</span>
                  </li>
                ))}
                {data.messages.slice(0, 2).map((m) => (
                  <li key={`m-${m.id}`} className="flex justify-between gap-4 border-b border-white/10 pb-3">
                    <span>
                      {m.name}: {m.subject}
                    </span>
                    <span className="text-brand-300">{m.organisation ?? "—"}</span>
                  </li>
                ))}
                {data.donations.length === 0 && data.messages.length === 0 ? (
                  <li className="text-brand-300">
                    No submissions yet. Share the donate and contact pages to start collecting
                    pledges and enquiries.
                  </li>
                ) : null}
              </ul>
            </div>
          </div>
        </div>
      ) : null}

      {/* -------------------------------------------------------------- STORIES */}
      {tab === "Stories" ? (
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
          <div className="rounded-2xl border border-brand-100 bg-white p-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-2xl text-brand-950">Publish a story</h2>
              <button
                type="button"
                onClick={() => setShowForm((v) => !v)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-200 text-brand-700 lg:hidden"
                aria-label="Toggle story form"
              >
                {showForm ? <IconClose className="h-4 w-4" /> : <IconMenu className="h-4 w-4" />}
              </button>
            </div>
            <form onSubmit={createStory} className={`mt-5 space-y-4 ${showForm ? "" : "hidden lg:block"}`}>
              <div>
                <label className={label} htmlFor="story-title">
                  Title *
                </label>
                <input id="story-title" name="title" required className={field} placeholder="Story headline" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={label} htmlFor="story-category">
                    Category
                  </label>
                  <select id="story-category" name="category" className={field} defaultValue="Blog">
                    {categories.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={label} htmlFor="story-country">
                    Region
                  </label>
                  <select id="story-country" name="country" className={field} defaultValue="Global">
                    {countries.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className={label} htmlFor="story-image">
                  Cover image URL
                </label>
                <input
                  id="story-image"
                  name="imageUrl"
                  className={field}
                  placeholder="https://images.pexels.com/..."
                />
              </div>
              <div>
                <label className={label} htmlFor="story-excerpt">
                  Excerpt *
                </label>
                <textarea id="story-excerpt" name="excerpt" rows={2} required className={field} />
              </div>
              <div>
                <label className={label} htmlFor="story-body">
                  Body * (blank line between paragraphs)
                </label>
                <textarea id="story-body" name="body" rows={7} required className={field} />
              </div>
              <div>
                <label className={label} htmlFor="story-author">
                  Author
                </label>
                <input
                  id="story-author"
                  name="author"
                  className={field}
                  placeholder="SAF Communications"
                />
              </div>
              <label className="flex items-center gap-2 text-sm text-brand-700">
                <input type="checkbox" name="published" defaultChecked className="h-4 w-4" />
                Publish immediately
              </label>
              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-full bg-brand-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-800 disabled:opacity-60"
              >
                {busy ? "Saving…" : "Publish story"}
              </button>
            </form>
          </div>

          <div className="space-y-4">
            {data.stories.length === 0 ? (
              <p className="rounded-2xl border border-brand-100 bg-white p-6 text-sm text-brand-700">
                No stories yet — publish the first one using the form.
              </p>
            ) : null}
            {data.stories.map((story) => (
              <article
                key={story.id}
                className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-brand-100 bg-white p-5"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-500">
                    {story.category} · {story.country} ·{" "}
                    {new Date(story.publishedAt).toLocaleDateString("en-GB")}
                  </p>
                  <h3 className="mt-1.5 font-display text-xl text-brand-950">{story.title}</h3>
                  <p className="mt-1.5 line-clamp-2 text-sm text-brand-700">{story.excerpt}</p>
                  <p className="mt-2 text-xs text-brand-500">/blogs-and-articles/{story.slug}</p>
                </div>
                <div className="flex gap-2">
                  <Link
                    href={`/blogs-and-articles/${story.slug}`}
                    className="rounded-full border border-brand-200 px-4 py-2 text-xs font-semibold text-brand-700 transition hover:bg-brand-50"
                  >
                    View
                  </Link>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      call(`/api/stories/${story.id}`, { method: "DELETE" }, "Story deleted.")
                    }
                    className="rounded-full border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      ) : null}

      {/* ------------------------------------------------------------ DONATIONS */}
      {tab === "Donations" ? (
        <div className="mt-8 overflow-hidden rounded-2xl border border-brand-100 bg-white">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-brand-50 text-xs uppercase tracking-[0.1em] text-brand-600">
              <tr>
                <th className="px-5 py-3">Donor</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Programme</th>
                <th className="px-5 py-3">Frequency</th>
                <th className="px-5 py-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {data.donations.length === 0 ? (
                <tr>
                  <td className="px-5 py-6 text-brand-600" colSpan={5}>
                    No pledges yet.
                  </td>
                </tr>
              ) : null}
              {data.donations.map((d) => (
                <tr key={d.id} className="border-t border-brand-100">
                  <td className="px-5 py-3.5">
                    <span className="block font-semibold text-brand-950">{d.donorName}</span>
                    <span className="text-xs text-brand-600">{d.email}</span>
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-brand-900">
                    {d.currency} {Number(d.amount).toLocaleString("en-CH")}
                  </td>
                  <td className="px-5 py-3.5 text-brand-700">{d.programme}</td>
                  <td className="px-5 py-3.5 capitalize text-brand-700">{d.frequency}</td>
                  <td className="px-5 py-3.5 text-brand-600">
                    {new Date(d.createdAt).toLocaleDateString("en-GB")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {/* ------------------------------------------------------------- MESSAGES */}
      {tab === "Messages" ? (
        <div className="mt-8 grid gap-4">
          {data.messages.length === 0 ? (
            <p className="rounded-2xl border border-brand-100 bg-white p-6 text-sm text-brand-700">
              No enquiries yet.
            </p>
          ) : null}
          {data.messages.map((m) => (
            <article key={m.id} className="rounded-2xl border border-brand-100 bg-white p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-500">
                    {m.subject} · {new Date(m.createdAt).toLocaleDateString("en-GB")}
                  </p>
                  <h3 className="mt-1.5 font-display text-xl text-brand-950">{m.name}</h3>
                  <p className="text-xs text-brand-600">
                    {m.email}
                    {m.organisation ? ` · ${m.organisation}` : ""}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    call(
                      `/api/messages/${m.id}`,
                      {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ handled: !m.handled }),
                      },
                      m.handled ? "Marked as new." : "Marked as handled.",
                    )
                  }
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                    m.handled
                      ? "bg-brand-100 text-brand-700 hover:bg-brand-200"
                      : "bg-brand-700 text-white hover:bg-brand-800"
                  }`}
                >
                  {m.handled ? "Handled ✓" : "Mark handled"}
                </button>
              </div>
              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-brand-700">
                {m.message}
              </p>
            </article>
          ))}
        </div>
      ) : null}

      {/* ---------------------------------------------------------- SUBSCRIBERS */}
      {tab === "Subscribers" ? (
        <div className="mt-8 overflow-hidden rounded-2xl border border-brand-100 bg-white">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="bg-brand-50 text-xs uppercase tracking-[0.1em] text-brand-600">
              <tr>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Source</th>
                <th className="px-5 py-3">Joined</th>
              </tr>
            </thead>
            <tbody>
              {data.subscribers.length === 0 ? (
                <tr>
                  <td className="px-5 py-6 text-brand-600" colSpan={3}>
                    No subscribers yet.
                  </td>
                </tr>
              ) : null}
              {data.subscribers.map((s) => (
                <tr key={s.id} className="border-t border-brand-100">
                  <td className="px-5 py-3.5 font-medium text-brand-900">{s.email}</td>
                  <td className="px-5 py-3.5 capitalize text-brand-700">{s.source}</td>
                  <td className="px-5 py-3.5 text-brand-600">
                    {new Date(s.createdAt).toLocaleDateString("en-GB")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
