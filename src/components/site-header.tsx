"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronRight, SearchIcon, SocialIcon } from "@/components/ui";
import { href, nav, site } from "@/content/ref";
import { opt } from "@/lib/img";

export function SiteHeader() {
  const pathname = usePathname();
  const [openGroup, setOpenGroup] = useState<number | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileGroup, setMobileGroup] = useState<number | null>(null);
  const [mobileChild, setMobileChild] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const closeTimer = useRef<number | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setOpenGroup(null);
    setMobileOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenGroup(null);
        setSearchOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const open = (i: number) => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setOpenGroup(i);
  };
  const scheduleClose = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpenGroup(null), 140);
  };

  const active = openGroup !== null ? nav[openGroup] : null;

  return (
    <header className="fixed left-0 right-0 top-0 z-[20000000]">
      <div className="site-container absolute !max-w-full bg-white !px-5 shadow-sm shadow-slate-100 transition-all duration-300 xl:!px-[32px]">
        {/* Top bar */}
        <div className="hidden w-full flex-col hxl:flex">
          <div className="flex w-full flex-row items-center justify-end gap-5 py-[6px]">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              className="flex flex-row items-center justify-end gap-[10px] text-sm font-normal leading-[22px] text-gray-400 transition-all duration-300 hover:text-gray-600"
            >
              <SearchIcon />
              <span>Search</span>
            </button>
            <div className="flex flex-row items-center justify-end gap-[6px]">
              <div className="mr-[6px] h-3 w-[1px] bg-gray-50" />
              {site.social.map((s) => (
                <a
                  key={s.label}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  href={s.href}
                  className="flex h-[34px] w-[34px] shrink-0 grow-0 items-center justify-center rounded-full bg-[#3FC4A4] transition-all duration-300 hover:bg-[#3FC4A4]/80"
                >
                  <SocialIcon name={s.label} className="h-[18px] w-[18px]" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Main bar */}
        <div className="flex items-center justify-between gap-3 py-[10px] hxl:py-0 3xl:gap-5">
          <Link href="/" aria-label={site.name}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt={site.name}
              width={253}
              height={55}
              src={site.logo}
              className="h-auto w-[147px] object-contain lg:w-[200px] hxl:w-[253px]"
            />
          </Link>

          <div className="flex items-center justify-between gap-4 3xl:gap-[35px]">
            <nav
              aria-label="Main"
              className="relative z-10 hidden max-w-max flex-1 items-center justify-end hxl:flex"
              onMouseLeave={scheduleClose}
            >
              <ul className="flex flex-1 list-none items-center justify-center space-x-1">
                {nav.map((group, i) => (
                  <li key={group.title} onMouseEnter={() => open(i)}>
                    <Link
                      href={group.href}
                      onFocus={() => open(i)}
                      aria-expanded={openGroup === i}
                      className={`flex w-max items-center justify-center gap-1 rounded-none border-b-2 px-[10px] py-[31px] text-center text-sm font-normal capitalize leading-[26px] text-[#0B1411] transition-all duration-300 hover:text-[#0B1411]/70 3xl:px-[15px] 3xl:text-base ${
                        openGroup === i ? "border-red-600" : "border-transparent"
                      }`}
                    >
                      {group.title}
                      <ChevronDown
                        className={`h-3 w-3 transition duration-200 ${openGroup === i ? "rotate-180" : ""}`}
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <Link
              href="/contact-us"
              className="hidden w-fit flex-row items-center gap-2 rounded-full bg-[#236C5A] stroke-white px-6 py-3 text-base font-semibold leading-[24px] text-white transition-all duration-300 hover:bg-[#236C5A]/80 hxl:flex"
            >
              <span>Contact Us</span>
              <ChevronRight />
            </Link>

            <button
              type="button"
              aria-label="Search"
              onClick={() => setSearchOpen((v) => !v)}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-gray-50 text-gray-600 transition-all duration-300 hover:bg-surface hxl:hidden"
            >
              <SearchIcon className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-green-800 transition-all duration-300 hover:bg-green-900 hxl:hidden"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                {mobileOpen ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
            </button>
          </div>
        </div>

        {/* Search bar */}
        {searchOpen ? (
          <div className="animate-menu-in absolute left-0 right-0 top-full border-t border-gray-50 bg-white shadow-lg">
            <form action="/blogs-and-articles" method="get" className="site-container flex items-center gap-3 py-4">
              <SearchIcon className="h-5 w-5 shrink-0 text-gray-400" />
              <input
                ref={searchRef}
                name="q"
                type="search"
                placeholder="Search blogs, insights and news…"
                className="h-12 w-full bg-transparent text-base text-gray-800 outline-hidden placeholder:text-gray-400/70"
              />
              <button
                type="submit"
                className="shrink-0 rounded-full bg-red-600 px-6 py-3 text-sm font-semibold text-white transition-all duration-300 hover:bg-red-900"
              >
                Search
              </button>
            </form>
          </div>
        ) : null}

        {/* Mega menu */}
        {active && !searchOpen ? (
          <div
            className="animate-menu-in absolute left-0 right-0 top-full hidden border-t border-gray-50 bg-white shadow-xl hxl:block"
            onMouseEnter={() => openGroup !== null && open(openGroup)}
            onMouseLeave={scheduleClose}
          >
            <div className="site-container flex gap-[60px] py-10">
              <div className="w-[320px] shrink-0 overflow-hidden rounded-[8px] 3xl:w-[410px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  key={active.banner}
                  alt={active.title}
                  src={opt(active.banner, 828)}
                  className="animate-fade-in aspect-[41/26] h-full w-full object-cover"
                />
              </div>
              <div className="flex grow flex-col">
                <Link
                  href={active.href}
                  className="mb-5 flex w-fit items-center gap-2 border-b border-gray-50 stroke-red-600 pb-4 text-2xl font-semibold leading-[36px] text-gray-800 transition-all duration-300 hover:text-red-600"
                >
                  {active.title}
                  <ChevronRight />
                </Link>
                <div className="grid grid-cols-2 gap-x-10 gap-y-4 xl:grid-cols-3">
                  {active.children.map((child) =>
                    child.children.length > 0 ? (
                      <div key={child.title} className="flex flex-col gap-2">
                        <p className="text-base font-semibold capitalize leading-[26px] text-gray-800">
                          {child.title}
                        </p>
                        {child.children.map((nested) => (
                          <Link
                            key={nested.href}
                            href={href(nested.href)}
                            className="text-sm font-normal capitalize leading-[22px] text-gray-400 transition-all duration-300 hover:text-red-600 hover:underline"
                          >
                            {nested.title}
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <Link
                        key={child.title}
                        href={href(child.href)}
                        target={child.href.startsWith("http") ? "_blank" : undefined}
                        className="h-fit text-base font-medium capitalize leading-[26px] text-gray-600 transition-all duration-300 hover:text-red-600 hover:underline"
                      >
                        {child.title}
                      </Link>
                    ),
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* Mobile menu */}
      {mobileOpen ? (
        <div className="animate-fade-in fixed inset-x-0 bottom-0 top-[68px] overflow-y-auto bg-white px-5 pb-16 pt-2 hxl:hidden">
          <nav aria-label="Mobile">
            {nav.map((group, i) => (
              <div key={group.title} className="border-b border-gray-50">
                <button
                  type="button"
                  onClick={() => setMobileGroup((g) => (g === i ? null : i))}
                  className="flex w-full items-center justify-between py-[15px] text-left text-lg font-medium leading-[28px] text-gray-800"
                >
                  {group.title}
                  <ChevronDown
                    className={`h-4 w-4 transition duration-200 ${mobileGroup === i ? "rotate-180" : ""}`}
                  />
                </button>
                {mobileGroup === i ? (
                  <div className="flex flex-col gap-3 pb-4 pl-3 text-sm leading-[22px] text-gray-600">
                    <Link href={group.href} className="font-semibold text-red-600">
                      {group.title} overview
                    </Link>
                    {group.children.map((child) =>
                      child.children.length > 0 ? (
                        <div key={child.title}>
                          <button
                            type="button"
                            onClick={() =>
                              setMobileChild((c) => (c === child.title ? null : child.title))
                            }
                            className="flex w-full items-center justify-between capitalize"
                          >
                            {child.title}
                            <ChevronDown
                              className={`h-3.5 w-3.5 transition duration-200 ${
                                mobileChild === child.title ? "rotate-180" : ""
                              }`}
                            />
                          </button>
                          {mobileChild === child.title ? (
                            <div className="mt-2 flex flex-col gap-2 border-l border-gray-50 pl-3">
                              {child.children.map((nested) => (
                                <Link key={nested.href} href={href(nested.href)} className="capitalize">
                                  {nested.title}
                                </Link>
                              ))}
                            </div>
                          ) : null}
                        </div>
                      ) : (
                        <Link key={child.title} href={href(child.href)} className="capitalize">
                          {child.title}
                        </Link>
                      ),
                    )}
                  </div>
                ) : null}
              </div>
            ))}
          </nav>
          <div className="mt-6 flex flex-col gap-3">
            <Link
              href="/contact-us"
              className="flex items-center justify-center gap-2 rounded-full bg-[#236C5A] stroke-white px-6 py-[13px] text-sm font-semibold leading-[22px] text-white"
            >
              Contact Us <ChevronRight />
            </Link>
            <Link
              href="/donation"
              className="flex items-center justify-center gap-2 rounded-full bg-red-600 stroke-white px-6 py-[13px] text-sm font-semibold leading-[22px] text-white"
            >
              Donate <ChevronRight />
            </Link>
          </div>
          <div className="mt-6 flex items-center gap-[6px]">
            {site.social.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                aria-label={s.label}
                className="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-[#3FC4A4]"
              >
                <SocialIcon name={s.label} className="h-[18px] w-[18px]" />
              </a>
            ))}
          </div>
        </div>
      ) : null}
    </header>
  );
}
