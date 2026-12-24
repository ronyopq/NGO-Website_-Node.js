"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Parts = { days: number; hours: number; minutes: number; seconds: number };

function split(ms: number): Parts {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

/**
 * Live countdown to the moment the website reopens.
 *
 * The server renders the target time as a plain sentence, so the page is useful
 * even before (or without) JavaScript; the ticking numbers take over once the
 * component has mounted.
 */
export function Countdown({ target }: { target: string }) {
  const time = new Date(target);
  const [parts, setParts] = useState<Parts | null>(null);
  const [passed, setPassed] = useState(false);

  useEffect(() => {
    const tick = () => {
      const diff = time.getTime() - Date.now();
      if (diff <= 0) {
        setPassed(true);
        setParts(null);
        return;
      }
      setParts(split(diff));
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `target` is the only input
  }, [target]);

  const readable = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(time);

  if (passed) {
    return (
      <p className="saf-maint-countdown-done">
        We are opening again — <Link href="/">reload the page</Link>.
      </p>
    );
  }

  if (!parts) {
    return <p className="saf-maint-countdown-plain">Expected back {readable} UTC.</p>;
  }

  const cells: { value: number; label: string }[] = [
    ...(parts.days > 0 ? [{ value: parts.days, label: parts.days === 1 ? "day" : "days" }] : []),
    { value: parts.hours, label: parts.hours === 1 ? "hour" : "hours" },
    { value: parts.minutes, label: parts.minutes === 1 ? "minute" : "minutes" },
    { value: parts.seconds, label: parts.seconds === 1 ? "second" : "seconds" },
  ];

  return (
    <div className="saf-maint-countdown" aria-live="polite">
      <p className="saf-maint-countdown-label">Expected back {readable} UTC</p>
      <div className="saf-maint-countdown-grid">
        {cells.map((cell) => (
          <div className="saf-maint-countdown-cell" key={cell.label}>
            <strong>{String(cell.value).padStart(2, "0")}</strong>
            <span>{cell.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Reloads the page in full — the right thing to offer on an outage screen. */
export function RetryButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.location.reload()}
      className={className ?? "saf-maint-btn saf-maint-btn-ghost"}
    >
      Try again
    </button>
  );
}
