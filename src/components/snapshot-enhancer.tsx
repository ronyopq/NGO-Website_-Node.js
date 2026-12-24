"use client";

import { useEffect } from "react";

/**
 * Makes the video blocks inside static page bodies playable: a click on a
 * known thumbnail swaps it for the matching YouTube player.
 */
export function SnapshotEnhancer({ videos }: { videos: { youtube: string; thumb: string; title: string }[] }) {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-snapshot]");
    if (!root) return;
    const cleanups: (() => void)[] = [];

    videos.forEach((video) => {
      const file = encodeURIComponent(video.thumb.split("/").pop() ?? "");
      if (!file) return;
      root.querySelectorAll<HTMLImageElement>("img").forEach((img) => {
        const src = img.getAttribute("src") ?? "";
        if (!src.includes(file)) return;
        const block = img.closest<HTMLElement>(".cursor-pointer");
        if (!block || block.dataset.videoReady) return;
        block.dataset.videoReady = "1";
        block.setAttribute("role", "button");
        block.setAttribute("tabindex", "0");
        block.setAttribute("aria-label", `Play video: ${video.title}`);

        const play = () => {
          const frame = document.createElement("iframe");
          frame.src = `https://www.youtube.com/embed/${video.youtube}?autoplay=1&controls=1`;
          frame.title = video.title;
          frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
          frame.allowFullscreen = true;
          frame.className = "absolute inset-0 h-full w-full rounded-[8px] border-0";
          block.style.position = "relative";
          block.style.minHeight = `${block.offsetHeight}px`;
          block.replaceChildren(frame);
          block.classList.remove("cursor-pointer");
          block.removeAttribute("role");
          block.removeAttribute("tabindex");
        };
        const onKey = (e: KeyboardEvent) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            play();
          }
        };
        block.addEventListener("click", play, { once: true });
        block.addEventListener("keydown", onKey);
        cleanups.push(() => {
          block.removeEventListener("click", play);
          block.removeEventListener("keydown", onKey);
        });
      });
    });

    return () => cleanups.forEach((fn) => fn());
  }, [videos]);

  return null;
}
