"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Scroll-driven reveals for the public website.
 *
 * Everything marked `data-aos` fades in when it scrolls into view, exactly as
 * before, but the reveal is now richer:
 *
 *   • `data-aos="fade-up" | "fade-down" | "fade-right" | "fade-left" | "zoom-in"
 *     | "zoom-out" | "blur-up" | "flip-up"` — the original two are unchanged,
 *     the new ones are opt-in,
 *   • `data-aos-delay="120"` staggers siblings,
 *   • `data-aos-duration="900"` slows a single element down,
 *   • `data-aos-once="false"` keeps re-animating as you scroll past,
 *   • `data-parallax="0.15"` drifts an image against the scroll.
 *
 * The observer is rebuilt after every client-side navigation, so new content is
 * always picked up, and a safety net makes sure nothing is ever left hidden.
 */

const OBSERVED = "[data-aos]";
const PARALLAX = "[data-parallax]";

export function AosInit() {
  const pathname = usePathname();

  useEffect(() => {
    const reduceMotion =
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!("IntersectionObserver" in window) || reduceMotion) {
      document.documentElement.classList.remove("aos-ready");
      document.querySelectorAll<HTMLElement>(OBSERVED).forEach((el) => el.classList.add("aos-animate"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const el = entry.target as HTMLElement;
          const once = el.dataset.aosOnce !== "false";
          if (entry.isIntersecting) {
            const delay = Number(el.dataset.aosDelay || 0);
            const duration = Number(el.dataset.aosDuration || 0);
            if (duration > 0) el.style.transitionDuration = `${duration}ms`;
            if (delay > 0) el.style.transitionDelay = `${delay}ms`;
            el.classList.add("aos-animate");
            if (once) io.unobserve(el);
          } else if (!once) {
            el.classList.remove("aos-animate");
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -60px 0px" },
    );

    const scan = () => {
      document.querySelectorAll<HTMLElement>(`${OBSERVED}:not(.aos-animate)`).forEach((el) => io.observe(el));
    };
    scan();

    const mo = new MutationObserver(() => scan());
    mo.observe(document.body, { childList: true, subtree: true });

    /* --------------------------------------------------------- parallax */
    let frame = 0;
    const parallaxNodes = () => Array.from(document.querySelectorAll<HTMLElement>(PARALLAX));

    const applyParallax = () => {
      frame = 0;
      const viewport = window.innerHeight;
      parallaxNodes().forEach((el) => {
        const amount = Number(el.dataset.parallax || 0.12);
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -200 || rect.top > viewport + 200) return;
        // -1 … 1 as the element travels through the viewport.
        const progress = (rect.top + rect.height / 2 - viewport / 2) / (viewport / 2 + rect.height / 2);
        el.style.setProperty("--parallax-y", `${(-progress * amount * 100).toFixed(2)}px`);
      });
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(applyParallax);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("saf:scroll", onScroll);
    applyParallax();

    // Safety net: never leave content hidden, whatever happens.
    const timer = window.setTimeout(() => {
      document.querySelectorAll<HTMLElement>(`${OBSERVED}:not(.aos-animate)`).forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight + 100) el.classList.add("aos-animate");
      });
    }, 1400);

    return () => {
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("saf:scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [pathname]);

  return null;
}
