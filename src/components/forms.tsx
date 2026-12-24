"use client";

import { useState } from "react";
import { btnSolid, ChevronRight } from "@/components/ui";

type Status = "idle" | "loading" | "success" | "error";

const input =
  "w-full rounded-[8px] border border-gray-50 bg-white px-4 py-[13px] text-base font-normal leading-[26px] text-gray-800 outline-hidden transition-all duration-300 placeholder:text-gray-400/60 focus:border-green-600 focus:ring-4 focus:ring-green-600/10";
const label = "mb-2 block text-sm font-medium leading-[22px] text-gray-800";

function Note({ status, children }: { status: Status; children: React.ReactNode }) {
  if (!children) return null;
  return (
    <p
      role="status"
      className={`text-sm leading-[22px] ${status === "error" ? "text-red-600" : "text-green-800"}`}
    >
      {children}
    </p>
  );
}

/* --------------------------------------------------------------- subscribe */

export function SubscribeForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [note, setNote] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source: "blogs" }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) throw new Error(data.error ?? "Subscription failed");
      setStatus("success");
      setNote(data.message ?? "You are on the list.");
      setEmail("");
    } catch (err) {
      setStatus("error");
      setNote(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  return (
    <form onSubmit={submit} className="flex w-full flex-col gap-3">
      <div className="flex w-full flex-col gap-3 sm:flex-row">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email address"
          aria-label="Email address"
          className={input}
        />
        <button type="submit" disabled={status === "loading"} className={`${btnSolid} shrink-0 disabled:opacity-60`}>
          <span>{status === "loading" ? "Subscribing…" : "Subscribe"}</span>
          <ChevronRight />
        </button>
      </div>
      <Note status={status}>{note}</Note>
    </form>
  );
}

/* ----------------------------------------------------------------- contact */

export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [note, setNote] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const body = Object.fromEntries(new FormData(form).entries());
    setStatus("loading");
    setNote("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Could not send message");
      setStatus("success");
      setNote("Thank you. Your message has been received and our team will get back to you.");
      form.reset();
    } catch (err) {
      setStatus("error");
      setNote(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="contact-name">
            Full name *
          </label>
          <input id="contact-name" name="name" required autoComplete="name" className={input} placeholder="Your name" />
        </div>
        <div>
          <label className={label} htmlFor="contact-email">
            Email *
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className={input}
            placeholder="you@organisation.org"
          />
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="contact-org">
            Organisation
          </label>
          <input id="contact-org" name="organisation" autoComplete="organization" className={input} placeholder="Optional" />
        </div>
        <div>
          <label className={label} htmlFor="contact-subject">
            Subject *
          </label>
          <select id="contact-subject" name="subject" required className={`${input} h-[54px]`} defaultValue="Partnership enquiry">
            <option>Partnership enquiry</option>
            <option>Projects &amp; programs</option>
            <option>Donation</option>
            <option>Media &amp; press</option>
            <option>Career</option>
            <option>Other</option>
          </select>
        </div>
      </div>
      <div>
        <label className={label} htmlFor="contact-message">
          Message *
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={5}
          className={input}
          placeholder="How can we help?"
        />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={status === "loading"} className={`${btnSolid} disabled:opacity-60`}>
          <span>{status === "loading" ? "Sending…" : "Send Message"}</span>
          <ChevronRight />
        </button>
        <Note status={status}>{note}</Note>
      </div>
    </form>
  );
}

/* ---------------------------------------------------------------- donation */

const amounts = [25, 50, 100, 250];

export function DonationForm({ areas }: { areas: string[] }) {
  const [frequency, setFrequency] = useState<"one-time" | "monthly">("one-time");
  const [amount, setAmount] = useState<number | "custom">(50);
  const [custom, setCustom] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [note, setNote] = useState("");
  const [reference, setReference] = useState<string | null>(null);

  const resolved = amount === "custom" ? Number.parseFloat(custom || "0") : amount;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!resolved || resolved < 5) {
      setStatus("error");
      setNote("Please choose an amount of CHF 5 or more.");
      return;
    }
    const form = e.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    setStatus("loading");
    setNote("");
    try {
      const res = await fetch("/api/donations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, amount: resolved, frequency, currency: "CHF" }),
      });
      const data = (await res.json()) as { error?: string; donation?: { id: number } };
      if (!res.ok) throw new Error(data.error ?? "Could not record your pledge");
      setStatus("success");
      setReference(`SAF-${String(data.donation?.id ?? 0).padStart(5, "0")}`);
      form.reset();
    } catch (err) {
      setStatus("error");
      setNote(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  const pill = (selected: boolean) =>
    `rounded-full border px-5 py-[10px] text-sm font-semibold leading-[22px] transition-all duration-300 ${
      selected
        ? "border-red-600 bg-red-600 text-white"
        : "border-gray-50 bg-white text-gray-600 hover:border-red-600 hover:text-red-600"
    }`;

  if (status === "success" && reference) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-[8px] border border-gray-50 bg-white p-5 shadow-sm shadow-gray-50 md:p-[30px]">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-600/15">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#236C5A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m5 12.5 4.5 4.5L19 7.5" />
          </svg>
        </div>
        <h3 className="text-[22px] font-semibold leading-[28px] text-gray-800 md:text-[28px] md:leading-[38px]">
          Thank you for your pledge
        </h3>
        <p className="text-base leading-[26px] text-gray-600">
          Your pledge reference is <strong className="font-semibold text-gray-800">{reference}</strong>.
          Our team will contact you by email with the payment details.
        </p>
        <button
          type="button"
          onClick={() => {
            setStatus("idle");
            setReference(null);
          }}
          className={btnSolid}
        >
          <span>Make another pledge</span>
          <ChevronRight />
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="grid gap-6 rounded-[8px] border border-gray-50 bg-white p-5 shadow-sm shadow-gray-50 md:p-[30px]"
    >
      <div>
        <span className={label}>Donation type</span>
        <div className="flex flex-wrap gap-[10px]">
          <button type="button" onClick={() => setFrequency("one-time")} className={pill(frequency === "one-time")}>
            One-time
          </button>
          <button type="button" onClick={() => setFrequency("monthly")} className={pill(frequency === "monthly")}>
            Monthly
          </button>
        </div>
      </div>

      <div>
        <span className={label}>Amount (CHF)</span>
        <div className="flex flex-wrap gap-[10px]">
          {amounts.map((a) => (
            <button key={a} type="button" onClick={() => setAmount(a)} className={pill(amount === a)}>
              {a}
            </button>
          ))}
          <button type="button" onClick={() => setAmount("custom")} className={pill(amount === "custom")}>
            Other
          </button>
        </div>
        {amount === "custom" ? (
          <input
            type="number"
            min={5}
            step="1"
            inputMode="numeric"
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            placeholder="Enter amount in CHF"
            aria-label="Custom amount in CHF"
            className={`${input} mt-3`}
          />
        ) : null}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="donor-name">
            Full name *
          </label>
          <input id="donor-name" name="donorName" required autoComplete="name" className={input} placeholder="Your name" />
        </div>
        <div>
          <label className={label} htmlFor="donor-email">
            Email *
          </label>
          <input
            id="donor-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className={input}
            placeholder="you@email.com"
          />
        </div>
      </div>

      <div>
        <label className={label} htmlFor="donor-programme">
          Support area
        </label>
        <select id="donor-programme" name="programme" className={`${input} h-[54px]`} defaultValue="Where it is needed most">
          <option>Where it is needed most</option>
          {areas.map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
      </div>

      <div>
        <label className={label} htmlFor="donor-message">
          Message (optional)
        </label>
        <textarea id="donor-message" name="message" rows={3} className={input} placeholder="Leave a note for the team" />
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={status === "loading"} className={`${btnSolid} disabled:opacity-60`}>
          <span>{status === "loading" ? "Submitting…" : `Donate CHF ${resolved || 0}`}</span>
          <ChevronRight />
        </button>
        <Note status={status}>{note}</Note>
      </div>
      <p className="text-xs leading-[18px] text-gray-400">
        This form records a donation pledge. No payment is taken on this page.
      </p>
    </form>
  );
}
