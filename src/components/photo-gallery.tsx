"use client";

import { useEffect, useState } from "react";
import { opt } from "@/lib/img";
import type { PhotoAlbum } from "@/content/extra";

/**
 * The photo gallery: albums as cards, and a keyboard-friendly lightbox that
 * opens when an album is chosen.
 */
export function PhotoGallery({ albums }: { albums: PhotoAlbum[] }) {
  const [open, setOpen] = useState<{ album: PhotoAlbum; index: number } | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(null);
      if (event.key === "ArrowRight") {
        setOpen((current) =>
          current ? { album: current.album, index: (current.index + 1) % current.album.images.length } : current,
        );
      }
      if (event.key === "ArrowLeft") {
        setOpen((current) =>
          current
            ? { album: current.album, index: (current.index - 1 + current.album.images.length) % current.album.images.length }
            : current,
        );
      }
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <>
      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {albums.map((album, index) => (
          <li
            key={`${album.title}-${index}`}
            data-aos="fade-up"
            data-aos-delay={String(Math.min(index, 6) * 60)}
            className="group flex flex-col overflow-hidden rounded-[12px] bg-white shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl"
          >
            <button
              type="button"
              onClick={() => album.images.length > 0 && setOpen({ album, index: 0 })}
              className="relative block aspect-[4/3] w-full overflow-hidden bg-surface text-left"
            >
              {album.cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  alt={album.title}
                  loading="lazy"
                  src={opt(album.cover, 828)}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              ) : null}
              <span className="absolute right-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-gray-800">
                {album.count} photo{album.count === 1 ? "" : "s"}
              </span>
            </button>
            <div className="flex flex-1 flex-col p-5">
              <h3 className="text-base font-semibold leading-[24px] text-gray-800 md:text-lg md:leading-[27px]">{album.title}</h3>
              {album.images.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setOpen({ album, index: 0 })}
                  className="mt-3 w-fit border-b-2 border-red-600 pb-1 text-sm font-semibold text-gray-800 transition-colors duration-300 hover:text-red-600"
                >
                  View album
                </button>
              ) : null}
            </div>
          </li>
        ))}
      </ul>

      {open ? (
        <div
          className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={open.album.title}
          onClick={() => setOpen(null)}
        >
          <button
            type="button"
            onClick={() => setOpen(null)}
            aria-label="Close"
            className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors duration-300 hover:bg-white/20"
          >
            ✕
          </button>

          <button
            type="button"
            aria-label="Previous photograph"
            onClick={(event) => {
              event.stopPropagation();
              setOpen((current) =>
                current ? { album: current.album, index: (current.index - 1 + current.album.images.length) % current.album.images.length } : current,
              );
            }}
            className="absolute left-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors duration-300 hover:bg-white/20 md:left-6"
          >
            ‹
          </button>

          <figure className="max-h-full w-full max-w-[1100px]" onClick={(event) => event.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt={open.album.title}
              src={opt(open.album.images[open.index], 1920)}
              className="mx-auto max-h-[75vh] w-auto rounded-[8px] object-contain"
            />
            <figcaption className="mt-4 text-center text-sm text-white/80">
              {open.album.title} — {open.index + 1} / {open.album.images.length}
            </figcaption>
          </figure>

          <button
            type="button"
            aria-label="Next photograph"
            onClick={(event) => {
              event.stopPropagation();
              setOpen((current) =>
                current ? { album: current.album, index: (current.index + 1) % current.album.images.length } : current,
              );
            }}
            className="absolute right-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors duration-300 hover:bg-white/20 md:right-6"
          >
            ›
          </button>
        </div>
      ) : null}
    </>
  );
}
