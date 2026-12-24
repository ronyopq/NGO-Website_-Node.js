"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PlayIcon } from "@/components/ui";
import type { CounterItem, SdgItem, VideoItem } from "@/content/ref";
import { opt } from "@/lib/img";

/* ---------------------------------------------------------------- counters */

function useCountUp(target: number, duration = 1800) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const p = Math.min((now - start) / duration, 1);
          setValue(target * (1 - Math.pow(1 - p, 3)));
          if (p < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [target, duration]);

  return { ref, value };
}

function CounterCard({ item }: { item: CounterItem }) {
  const decimals = Number.isInteger(item.number) ? 0 : 1;
  const { ref, value } = useCountUp(item.number);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-4">
        <div className="h-[50px] w-1.5 rounded-l-full bg-green-600 sm:h-[70px]" />
        <p
          ref={ref}
          className="text-[38px] font-semibold leading-[50px] text-gray-800 sm:text-[58px] sm:leading-[70px] md:text-[38px] md:leading-normal xl:text-[58px] xl:leading-[70px]"
        >
          {value.toFixed(decimals)}
          {item.suffix}
        </p>
      </div>
      <p className="text-base font-normal leading-[26px] text-gray-600">{item.details}</p>
    </div>
  );
}

export function CounterGrid({ items }: { items: CounterItem[] }) {
  return (
    <div
      data-aos="fade-up"
      className="grid w-full grid-cols-1 gap-[30px] px-5 sm:grid-cols-2 sm:gap-16 sm:px-0 md:grid-cols-3 md:gap-[30px] lg:grid-cols-4"
    >
      {items.map((item) => (
        <CounterCard key={item.details} item={item} />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ videos */

export function VideoSection({ videos }: { videos: VideoItem[] }) {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const current = videos[active];

  const select = (i: number, play = false) => {
    setActive(i);
    setPlaying(play);
  };

  return (
    <div className="mt-10 flex w-full flex-col gap-5 md:mt-[50px] md:gap-10 lg:h-[482px] lg:flex-row lg:gap-5 xl:gap-[30px]">
      <div
        data-aos="fade-up"
        className="aspect-[85/50] w-full grow overflow-hidden rounded-[8px] bg-black shadow-xl transition-all duration-300 hover:shadow-2xl lg:aspect-auto lg:h-full"
      >
        {playing ? (
          <iframe
            key={current.youtube}
            title={current.title}
            src={`https://www.youtube.com/embed/${current.youtube}?autoplay=1&controls=1`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full rounded-[8px] border-0"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Play video: ${current.title}`}
            className="relative flex h-full w-full cursor-pointer items-center justify-center overflow-hidden rounded-[8px] border-none bg-black"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={current.thumb}
              alt=""
              src={opt(current.thumb, 1200)}
              className="animate-fade-in absolute inset-0 h-full w-full rounded-[8px] object-cover"
            />
            <span className="absolute inset-0 flex w-full items-end bg-gradient-to-b from-black/10 to-black/70 text-left">
              <span className="m-[15px] line-clamp-1 w-full text-xl font-bold leading-[32px] text-white md:mx-10 md:my-[30px] md:line-clamp-2 md:max-w-[600px] md:text-[32px] md:leading-[42px]">
                {current.title}
              </span>
            </span>
            <span className="absolute z-10 flex h-12 w-12 items-center justify-center rounded-full border border-white/40 p-3 shadow-xs backdrop-blur-md transition-all duration-300 hover:bg-white/10 hover:shadow-md md:h-[76px] md:w-[76px]">
              <PlayIcon className="h-6 w-6 md:h-8 md:w-8" />
            </span>
          </button>
        )}
      </div>

      <div
        data-aos="fade-up"
        className="scrollbar-thin relative flex gap-3 overflow-x-auto md:grid md:w-full md:grid-cols-2 md:gap-5 md:overflow-visible lg:flex lg:h-full lg:min-w-[413px] lg:max-w-[413px] lg:flex-col lg:gap-[10px] lg:overflow-y-auto lg:overflow-x-hidden lg:pr-3"
      >
        {videos.map((video, i) => (
          <div
            key={video.youtube}
            className="w-[240px] shrink-0 cursor-pointer border-gray-50 md:mb-[10px] md:w-auto md:pb-[10px] lg:border-b lg:last-of-type:mb-0 lg:last-of-type:border-none"
          >
            <button
              type="button"
              onClick={() => select(i, true)}
              className={`flex w-full flex-col items-start gap-2 rounded-[4px] border-2 p-2 text-left transition-all duration-300 hover:border-red-800 hover:bg-surface md:flex-row md:items-center md:gap-5 ${
                active === i ? "border-red-800 bg-surface" : "border-transparent"
              }`}
            >
              <span className="relative block h-[130px] w-full md:h-[80px] md:w-auto md:min-w-[120px] lg:h-[99px] lg:min-w-[160px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  alt={video.title}
                  loading="lazy"
                  src={opt(video.thumb, 384)}
                  className="relative h-full w-full rounded-[4px] object-cover md:absolute md:inset-0"
                />
                <span className="absolute left-1/2 top-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center overflow-hidden rounded-full border border-white/40 p-[10px] shadow-xs backdrop-blur-xs transition-all duration-300 hover:bg-white/10 hover:shadow-md">
                  <PlayIcon className="h-4 w-4" />
                </span>
              </span>
              <span className="line-clamp-2 text-base font-medium leading-[24px] text-gray-800 md:text-lg md:leading-normal lg:text-[22px] lg:leading-[32px]">
                {video.title}
              </span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------- SDGs */

export function SdgGrid({ items }: { items: SdgItem[] }) {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="mt-10 grid w-full grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
      {items.map((item, i) => {
        const expanded = open === i;
        return (
          <div
            key={item.number}
            data-aos="fade-up"
            className="group relative flex min-h-[193px] flex-col items-center overflow-hidden rounded-[4px] text-white shadow-lg transition-all duration-500 hover:shadow-xl md:min-h-[250px] md:cursor-pointer md:rounded-[8px]"
          >
            <div
              style={{ ["--sdg" as string]: item.color }}
              className={`z-10 flex min-h-full w-full grow flex-col items-center p-[10px] transition-all duration-500 md:p-5 md:group-hover:items-start md:group-hover:bg-[color-mix(in_srgb,var(--sdg)_88%,transparent)] ${
                expanded ? "bg-[color-mix(in_srgb,var(--sdg)_88%,transparent)]" : "bg-[var(--sdg)]"
              }`}
            >
              <p className="mb-1 text-lg font-medium uppercase leading-[24px] transition-all duration-500 md:text-[32px] md:leading-[42px] md:group-hover:hidden">
                {item.number}
              </p>
              <p className="mb-1 flex h-[36px] items-center text-center text-xs font-semibold uppercase leading-[18px] tracking-[4%] transition-all duration-500 md:h-[56px] md:text-lg md:leading-[28px] md:tracking-[0.72px] md:group-hover:mb-[5px] md:group-hover:h-auto md:group-hover:text-left">
                {item.title}
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt=""
                loading="lazy"
                src={item.icon}
                className={`mb-5 h-[62px] w-[62px] object-contain transition-all duration-500 md:mb-1 md:block md:h-[100px] md:w-[100px] md:group-hover:hidden ${
                  expanded ? "hidden" : "block"
                }`}
              />
              <p
                className={`text-center text-[11px] font-normal leading-[16px] transition-all duration-500 md:hidden md:text-left md:text-sm md:leading-[22px] md:group-hover:block ${
                  expanded ? "mb-3 block" : "hidden"
                }`}
              >
                {item.text}
              </p>
              <button
                type="button"
                onClick={() => setOpen(expanded ? null : i)}
                className="mt-auto flex w-full items-center justify-center gap-1 border-t border-white/20 pt-1 text-xs font-medium leading-[18px] transition-all duration-500 md:hidden"
              >
                <span>{expanded ? "Close" : "More"}</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={expanded ? "rotate-180" : ""} aria-hidden="true">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt={item.title}
              loading="lazy"
              src={opt(item.image, 384)}
              className="absolute inset-0 h-full w-full object-cover transition-all duration-500"
            />
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------- blog slider */

export type BlogCardData = {
  slug: string;
  title: string;
  image: string;
  region: string;
  date: string;
};

export function BlogCard({ post }: { post: BlogCardData }) {
  return (
    <div className="group flex cursor-pointer flex-col bg-transparent">
      <div className="mb-5 w-full overflow-hidden rounded-[8px] shadow-md group-hover:shadow-lg">
        <Link href={`/blogs-and-articles/${post.slug}`} tabIndex={-1} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt=""
            loading="lazy"
            src={opt(post.image, 828)}
            className="h-[175px] w-full rounded-[8px] object-cover transition-all duration-300 group-hover:scale-105 sm:h-[240px]"
          />
        </Link>
      </div>
      <div className="mb-[10px] flex flex-row items-center justify-normal gap-[10px] text-sm font-normal leading-[22px]">
        <p className="line-clamp-2 text-green-700">{post.region}</p>
        <div className="h-[5px] w-[5px] rounded-full bg-gray-50" />
        <p className="text-gray-400">{post.date}</p>
      </div>
      <Link href={`/blogs-and-articles/${post.slug}`}>
        <h3 className="line-clamp-2 text-lg font-medium leading-[28px] text-gray-800 transition-all duration-300 hover:underline sm:text-[22px] sm:leading-[32px]">
          {post.title}
        </h3>
      </Link>
    </div>
  );
}

export function BlogSlider({ posts }: { posts: BlogCardData[] }) {
  const track = useRef<HTMLDivElement>(null);

  const move = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-slide]");
    const step = (card?.offsetWidth ?? 320) + 30;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  const arrow =
    "pointer-events-auto flex items-center justify-center rounded-full border border-gray-50 bg-white stroke-red-600 p-3 shadow-sm transition-all duration-300 hover:bg-red-600 hover:stroke-white";

  return (
    <div className="relative mt-[30px] border-t border-gray-50 pt-10">
      <div className="pointer-events-none absolute -left-3 -right-3 top-[108px] z-10 hidden items-center justify-between sm:top-[140px] md:flex xl:-left-6 xl:-right-6">
        <button type="button" aria-label="Previous posts" onClick={() => move(-1)} className={arrow}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M12 14L8 10L12 6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <button type="button" aria-label="Next posts" onClick={() => move(1)} className={arrow}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M8 14L12 10L8 6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
      <div
        ref={track}
        className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2 md:gap-[30px]"
      >
        {posts.map((post) => (
          <div
            key={post.slug}
            data-slide
            data-aos="fade-up"
            className="w-[78%] shrink-0 snap-start sm:w-[46%] lg:w-[calc((100%-60px)/3)]"
          >
            <BlogCard post={post} />
          </div>
        ))}
      </div>
      <div className="mt-5 flex flex-row items-center justify-center gap-[10px] md:hidden">
        <button type="button" aria-label="Previous posts" onClick={() => move(-1)} className={`${arrow} p-2`}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M12 14L8 10L12 6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <button type="button" aria-label="Next posts" onClick={() => move(1)} className={`${arrow} p-2`}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M8 14L12 10L8 6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}
