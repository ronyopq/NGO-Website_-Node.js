"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Lightweight replacement for the AOS library used on the reference site.
 * Any element with a `data-aos` attribute fades in once it enters the viewport.
 */
export function AosInit() {
  const pathname = usePathname();

  useEffect(() => {
    if (!("IntersectionObserver" in window)) {
      document.documentElement.classList.remove("aos-ready");
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("aos-animate");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px -40px 0px" },
    );

    const scan = () => {
      document
        .querySelectorAll<HTMLElement>("[data-aos]:not(.aos-animate)")
        .forEach((el) => io.observe(el));
    };
    scan();

    const mo = new MutationObserver(() => scan());
    mo.observe(document.body, { childList: true, subtree: true });

    // Safety net: never leave content hidden.
    const timer = window.setTimeout(() => {
      document.querySelectorAll<HTMLElement>("[data-aos]:not(.aos-animate)").forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight) el.classList.add("aos-animate");
      });
    }, 1200);

    return () => {
      io.disconnect();
      mo.disconnect();
      window.clearTimeout(timer);
    };
  }, [pathname]);

  return null;
}
