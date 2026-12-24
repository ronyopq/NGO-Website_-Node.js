"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

/**
 * The thin red bar across the top of the admin.
 *
 * It starts the moment an internal link is clicked and completes when the new
 * screen has rendered, so even a slow database round-trip feels like progress
 * rather than a frozen page.
 */
function Bar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [visible, setVisible] = useState(false);
  const [done, setDone] = useState(false);
  const first = useRef(true);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // The route changed — the new screen is in.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setDone(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setVisible(false);
      setDone(false);
    }, 320);
  }, [pathname, searchParams]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as HTMLElement | null)?.closest?.("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || !href.startsWith("/admin") || anchor.target === "_blank") return;
      if (href === pathname) return;
      setDone(false);
      setVisible(true);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [pathname]);

  if (!visible) return null;
  return <div className={`wp-nav-progress${done ? " is-done" : ""}`} aria-hidden="true" />;
}

export function AdminNavProgress() {
  return (
    <Suspense fallback={null}>
      <Bar />
    </Suspense>
  );
}
