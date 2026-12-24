"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import Lenis from "lenis";

/**
 * Buttery, momentum scrolling for the public website — the same "wonderful
 * scroll" the reference site has.
 *
 * Built on Lenis: the wheel and trackpad drive an eased scroll position instead
 * of jumping, so every page glides. It is deliberately conservative:
 *
 *   • switched off for anybody who asked for reduced motion,
 *   • switched off on touch devices, where the native scrolling is already
 *     perfect and hijacking it only makes a phone feel broken,
 *   • never runs inside the admin, which has its own scroll containers,
 *   • stopped while a dialog or the mobile menu is open, so those scroll
 *     normally.
 *
 * It also exposes `window.__lenis` and dispatches `saf:scroll` events, which
 * the reveal animations below use.
 */

const DISABLED_PREFIXES = ["/admin", "/api"];

export function SmoothScroll() {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const disabled =
      typeof window === "undefined" ||
      DISABLED_PREFIXES.some((prefix) => pathname?.startsWith(prefix)) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      window.matchMedia("(hover: none) and (pointer: coarse)").matches;

    if (disabled) return;

    const lenis = new Lenis({
      duration: 1.05,
      // A gentle ease-out: quick to start, long soft landing.
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      // Never fight a real finger on a hybrid device.
      syncTouch: false,
      wheelMultiplier: 1,
      // Let the browser handle anchor jumps and in-page links.
      autoRaf: true,
      anchors: true,
      // Keep the native scrollbar and keyboard scrolling.
      autoResize: true,
      prevent: (node: Element) =>
        node.closest?.("[data-lenis-prevent]") !== null &&
        node.closest?.("[data-lenis-prevent]") !== undefined,
    });

    lenisRef.current = lenis;
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    document.documentElement.classList.add("lenis-active");

    const onScroll = () => {
      window.dispatchEvent(new CustomEvent("saf:scroll"));
    };
    lenis.on("scroll", onScroll);

    // Pause while an overlay owns the screen (mobile menu, team dialog…).
    const observer = new MutationObserver(() => {
      const locked =
        document.body.style.overflow === "hidden" ||
        document.documentElement.style.overflow === "hidden" ||
        document.body.dataset.scrollLock === "true";
      if (locked) lenis.stop();
      else lenis.start();
    });
    observer.observe(document.body, { attributes: true, attributeFilter: ["style", "data-scroll-lock"] });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["style"] });

    return () => {
      observer.disconnect();
      lenis.off("scroll", onScroll);
      lenis.destroy();
      lenisRef.current = null;
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
      document.documentElement.classList.remove("lenis-active");
    };
  }, [pathname]);

  return null;
}

/** Scrolls to a position, using the smooth scroller when it is running. */
export function scrollToY(y: number, immediate = false): void {
  const lenis = (typeof window !== "undefined" ? (window as unknown as { __lenis?: Lenis }).__lenis : undefined) ?? null;
  if (lenis) {
    lenis.scrollTo(y, { immediate });
    return;
  }
  window.scrollTo({ top: y, behavior: immediate ? "auto" : "smooth" });
}
