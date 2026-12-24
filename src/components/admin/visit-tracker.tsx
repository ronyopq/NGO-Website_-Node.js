"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

function visitorId(): string {
  const key = "saf_visitor_id";
  let value = window.localStorage.getItem(key);
  if (!value) {
    value = Math.random().toString(36).slice(2) + Date.now().toString(36);
    window.localStorage.setItem(key, value);
  }
  return value.slice(0, 64);
}

/** First-party, cookie-free page-view tracking used by the analytics module. */
export function VisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    const device = window.matchMedia("(max-width: 767px)").matches ? "mobile" : window.matchMedia("(max-width: 1279px)").matches ? "tablet" : "desktop";
    const payload = {
      path: pathname,
      referrer: document.referrer ? new URL(document.referrer).hostname : "",
      device,
      visitorId: visitorId(),
    };
    void fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => undefined);
  }, [pathname]);

  return null;
}
