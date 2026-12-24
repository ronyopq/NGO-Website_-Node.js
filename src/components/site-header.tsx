"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronRight, SearchIcon, SocialIcon } from "@/components/ui";
import { opt } from "@/lib/img";

export type HeaderMenuItem = {
  id: number;
  label: string;
  href: string;
  target: string;
  highlight: boolean;
  description: string | null;
  image: string | null;
  children: HeaderMenuItem[];
};

export type HeaderProps = {
  siteName: string;
  logo: string;
  social: { label: string; href: string }[];
  menu: HeaderMenuItem[];
  mobileMenu: HeaderMenuItem[];
  flags: {
    showTopBar: boolean;
    showSearch: boolean;
    showSocial: boolean;
    showMenu: boolean;
    showMobileMenu: boolean;
    showContactButton: boolean;
    sticky: boolean;
    contactLabel: string;
    contactHref: string;
    donateLabel: string;
    donateHref: string;
    showDonateButton: boolean;
    /** Hide the top bar (and with it the social icons) once the page is scrolled. */
    hideTopBarOnScroll: boolean;
  };
};

function MenuLink({
  item,
  className,
  children,
  ...rest
}: {
  item: HeaderMenuItem;
  className?: string;
  children: React.ReactNode;
} & Record<string, unknown>) {
  const external = item.target === "_blank" || /^https?:\/\//i.test(item.href);
  if (external) {
    return (
      <a href={item.href} target={item.target || "_blank"} rel="noreferrer" className={className} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link href={item.href} className={className} {...rest}>
      {children}
    </Link>
  );
}

export function SiteHeader({ siteName, logo, social, menu, mobileMenu, flags }: HeaderProps) {
  const pathname = usePathname();
  const [openGroup, setOpenGroup] = useState<number | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileGroup, setMobileGroup] = useState<number | null>(null);
  const [mobileChild, setMobileChild] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [drawerQuery, setDrawerQuery] = useState("");
  const closeTimer = useRef<number | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  // Close every panel when the route changes (React's "adjust state on prop change"
  // pattern — no effect, so no cascading render and no lint warning).
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpenGroup(null);
    setMobileOpen(false);
    setSearchOpen(false);
    setMobileGroup(null);
  }

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  // The bar gains a soft shadow and tightens up once the page has moved — part
  // of the smooth scrolling feel of the reference site.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setScrolled(y > 24);
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(scrollable > 0 ? Math.min(1, Math.max(0, y / scrollable)) : 0);
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("saf:scroll", onScroll);
    update();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("saf:scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenGroup(null);
        setSearchOpen(false);
        setMobileOpen(false);
        return;
      }
      // Arrow keys walk along the main menu, as a screen-reader or keyboard
      // user would expect.
      if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && openGroup !== null) {
        const next = e.key === "ArrowRight" ? openGroup + 1 : openGroup - 1;
        if (next >= 0 && next < menu.length) {
          e.preventDefault();
          setOpenGroup(next);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openGroup, menu.length]);

  const open = (i: number) => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setOpenGroup(i);
  };
  const scheduleClose = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpenGroup(null), 140);
  };

  const isCurrent = (href: string) => {
    if (!href || /^https?:\/\//i.test(href)) return false;
    const clean = href.split("?")[0].replace(/\/+$/, "") || "/";
    if (clean === "/") return pathname === "/";
    return pathname === clean || pathname.startsWith(`${clean}/`);
  };

  const active = openGroup !== null ? menu[openGroup] : null;
  const drawerItems = mobileMenu.length > 0 ? mobileMenu : menu;

  return (
    <header className={flags.sticky ? "fixed left-0 right-0 top-0 z-[20000000]" : "relative z-[20000000]"} data-scrolled={scrolled ? "true" : "false"}>
      <div
        className={`site-container absolute !max-w-full bg-white !px-5 transition-all duration-500 xl:!px-[32px] ${
          scrolled ? "shadow-[0_6px_24px_-12px_rgb(28_25_23/0.28)]" : "shadow-sm shadow-slate-100"
        }`}
      >
        {/* Top bar — on a wide screen it folds away once the page is scrolled,
            so the sticky header keeps only the logo, the menu and the buttons.
            The search button reappears in the main bar, so nothing is lost. */}
        {flags.showTopBar && (flags.showSearch || flags.showSocial) ? (
          <div
            className={`site-topbar hidden w-full flex-col hxl:flex ${
              scrolled && flags.hideTopBarOnScroll ? "site-topbar-hidden" : ""
            }`}
            aria-hidden={scrolled && flags.hideTopBarOnScroll ? true : undefined}
          >
            <div className="flex w-full flex-row items-center justify-end gap-5 py-[6px]">
              {flags.showSearch ? (
                <button
                  type="button"
                  onClick={() => setSearchOpen((v) => !v)}
                  className="flex flex-row items-center justify-end gap-[10px] text-sm font-normal leading-[22px] text-gray-400 transition-all duration-300 hover:text-gray-600"
                >
                  <SearchIcon />
                  <span>Search</span>
                </button>
              ) : null}
              {flags.showSocial && social.length > 0 ? (
                <div className="flex flex-row items-center justify-end gap-[6px]">
                  <div className="mr-[6px] h-3 w-[1px] bg-gray-50" />
                  {social.map((s) => (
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
              ) : null}
            </div>
          </div>
        ) : null}

        {/* Main bar */}
        <div className="flex items-center justify-between gap-3 py-[10px] hxl:py-0 3xl:gap-5">
          <Link href="/" aria-label={siteName}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt={siteName}
              width={253}
              height={55}
              src={logo}
              className="site-logo h-auto w-[147px] object-contain lg:w-[200px] hxl:w-[253px]"
            />
          </Link>

          <div className="flex items-center justify-between gap-4 3xl:gap-[35px]">
            {flags.showMenu && menu.length > 0 ? (
              <nav
                aria-label="Main"
                className="relative z-10 hidden max-w-max flex-1 items-center justify-end hxl:flex"
                onMouseLeave={scheduleClose}
              >
                <ul className="flex flex-1 list-none items-center justify-center space-x-1">
                  {menu.map((group, i) => (
                    <li key={`${group.id}-${group.label}`} onMouseEnter={() => open(i)}>
                      <MenuLink
                        item={group}
                        className={`nav-link group/nav relative flex w-max items-center justify-center gap-1 rounded-none px-[12px] text-center text-sm capitalize leading-[26px] transition-all duration-300 3xl:px-[16px] 3xl:text-base ${
                          scrolled ? "py-[24px]" : "py-[31px]"
                        } ${openGroup === i || isCurrent(group.href) ? "font-semibold text-red-600" : "text-[#0B1411] hover:text-[#0B1411]/80"} ${
                          group.highlight ? "font-semibold text-red-600" : ""
                        }`}
                        data-active={openGroup === i || isCurrent(group.href) ? "true" : undefined}
                        aria-expanded={group.children.length > 0 ? openGroup === i : undefined}
                        aria-haspopup={group.children.length > 0 ? "true" : undefined}
                        aria-controls={group.children.length > 0 ? `mega-panel-${i}` : undefined}
                      >
                        {group.label}
                        {group.children.length > 0 ? (
                          <ChevronDown className={`h-3 w-3 transition-transform duration-300 ${openGroup === i ? "rotate-180" : ""}`} />
                        ) : null}
                      </MenuLink>
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null}

            {flags.showContactButton ? (
              <Link
                href={flags.contactHref}
                className="site-btn hidden w-fit flex-row items-center gap-2 rounded-full bg-[#236C5A] stroke-white px-6 py-3 text-base font-semibold leading-[24px] text-white transition-all duration-300 hover:bg-[#236C5A]/80 hxl:flex"
              >
                <span>{flags.contactLabel}</span>
                <ChevronRight />
              </Link>
            ) : null}

            {/* Search lives in the top bar on a wide screen. When that bar
                folds away after scrolling, this button takes over so the
                search never disappears. On small screens it is always here. */}
            {flags.showSearch ? (
              <button
                type="button"
                aria-label="Search"
                onClick={() => setSearchOpen((v) => !v)}
                className={`h-12 w-12 items-center justify-center rounded-full border border-gray-50 text-gray-600 transition-all duration-300 hover:bg-surface ${
                  scrolled && flags.hideTopBarOnScroll && flags.showTopBar ? "flex" : "flex hxl:hidden"
                }`}
              >
                <SearchIcon className="h-5 w-5" />
              </button>
            ) : null}

            {flags.showMobileMenu && drawerItems.length > 0 ? (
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
            ) : null}
          </div>
        </div>

        {/* How far down the page you are — only visible once the bar is stuck. */}
        <span
          className="saf-scroll-progress"
          style={{ ["--saf-progress" as string]: String(progress) }}
          aria-hidden="true"
        />

        {/* Search bar — a floating panel with a few starting points */}
        {searchOpen ? (
          <div className="saf-search-panel absolute left-0 right-0 top-full z-20">
            <div className="site-container !max-w-full !px-5 py-5 xl:!px-[32px]">
              <form action="/blogs-and-articles" method="get" className="flex items-center gap-3">
                <SearchIcon className="h-5 w-5 shrink-0 text-gray-400" />
                <input
                  ref={searchRef}
                  name="q"
                  type="search"
                  placeholder="Search stories, projects, reports…"
                  aria-label="Search the website"
                  className="h-12 w-full bg-transparent text-lg text-gray-800 outline-hidden placeholder:text-gray-400/60"
                />
                <button
                  type="submit"
                  className="site-btn shrink-0 rounded-full bg-red-600 px-6 py-3 text-sm font-semibold text-white transition-all duration-300 hover:bg-red-900"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gray-50 text-gray-400 transition-colors duration-200 hover:border-red-600 hover:text-red-600 hxl:flex"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </form>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="mr-1 text-xs font-semibold uppercase tracking-[0.1em] text-gray-400">Try</span>
                {["Impact stories", "Farmers’ Hubs", "Crop insurance", "Reports", "Tenders"].map((term) => (
                  <Link key={term} href={`/blogs-and-articles?q=${encodeURIComponent(term)}`} className="saf-search-chip" onClick={() => setSearchOpen(false)}>
                    {term}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {/* Mega menu — a floating glass panel rather than a full-width slab */}
        {active && active.children.length > 0 && !searchOpen ? (
          <div
            id={`mega-panel-${openGroup}`}
            className="mega-panel absolute z-20 hidden hxl:block"
            onMouseEnter={() => openGroup !== null && open(openGroup)}
            onMouseLeave={scheduleClose}
          >
            <div className="site-container flex gap-[56px] !px-8 py-9">
              {active.image ? (
                <div className="mega-figure w-[320px] shrink-0 overflow-hidden rounded-[14px] 3xl:w-[400px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    key={active.image}
                    alt={active.label}
                    src={opt(active.image, 828)}
                    className="animate-fade-in aspect-[41/26] h-full w-full object-cover"
                  />
                  <div className="mega-figure-caption">
                    <span>{active.label}</span>
                    {active.description ? <em className="mt-1 block text-[12px] font-normal not-italic opacity-80">{active.description}</em> : null}
                  </div>
                </div>
              ) : active.description ? (
                <div className="w-[320px] shrink-0 rounded-[14px] bg-surface p-6 3xl:w-[400px]">
                  <p className="text-sm leading-[22px] text-gray-400">{active.description}</p>
                </div>
              ) : null}

              <div className="flex min-w-0 grow flex-col">
                <MenuLink
                  item={active}
                  className="mb-5 flex w-fit items-center gap-2 text-xl font-semibold leading-[30px] text-gray-800 transition-colors duration-300 hover:text-red-600"
                >
                  {active.label}
                  <ChevronRight className="h-4 w-4 stroke-red-600" />
                </MenuLink>

                <div className="grid grid-cols-2 gap-x-8 gap-y-5 xl:grid-cols-3">
                  {active.children.map((child, index) =>
                    child.children.length > 0 ? (
                      <div
                        key={`${child.id}-${child.label}`}
                        className="mega-item flex flex-col gap-1"
                        style={{ animationDelay: `${60 + index * 45}ms` }}
                      >
                        <p className="mega-col-title mb-1.5">{child.label}</p>
                        {child.children.map((nested) => (
                          <MenuLink
                            key={`${nested.id}-${nested.label}`}
                            item={nested}
                            className={`mega-row text-sm font-normal capitalize leading-[22px] transition-colors duration-200 hover:text-red-600 ${
                              isCurrent(nested.href) ? "font-semibold text-red-600" : "text-gray-400"
                            }`}
                          >
                            <span className="mega-link">{nested.label}</span>
                            <ChevronRight className="mega-arrow h-3.5 w-3.5" />
                          </MenuLink>
                        ))}
                      </div>
                    ) : (
                      <MenuLink
                        key={`${child.id}-${child.label}`}
                        item={child}
                        className={`mega-item mega-row text-[15px] font-medium capitalize leading-[24px] transition-colors duration-200 hover:text-red-600 ${
                          isCurrent(child.href) ? "font-semibold text-red-600" : "text-gray-800"
                        }`}
                        style={{ animationDelay: `${60 + index * 45}ms` }}
                      >
                        <span className="mega-link">{child.label}</span>
                        <ChevronRight className="mega-arrow h-4 w-4" />
                      </MenuLink>
                    ),
                  )}
                </div>

                <MenuLink item={active} className="mega-viewall mt-7 w-fit">
                  View all {active.label.toLowerCase()}
                  <ChevronRight className="h-3.5 w-3.5" />
                </MenuLink>
              </div>
            </div>
          </div>
        ) : null}

        {/* Mobile drawer — a full-height sheet with search, accordion and CTAs */}
        {mobileOpen ? (
          <div
            className="mobile-drawer fixed inset-x-0 bottom-0 top-[72px] z-10 overflow-y-auto px-4 pb-10 pt-4 hxl:hidden"
            data-lenis-prevent
          >
            {flags.showSearch ? (
              <form action="/blogs-and-articles" method="get" className="mb-4 flex items-center gap-2 rounded-full border border-gray-50 bg-white px-4 py-2.5">
                <SearchIcon className="h-4 w-4 shrink-0 text-gray-400" />
                <input
                  name="q"
                  type="search"
                  value={drawerQuery}
                  onChange={(event) => setDrawerQuery(event.target.value)}
                  placeholder="Search the website…"
                  aria-label="Search the website"
                  className="w-full bg-transparent text-sm text-gray-800 outline-hidden placeholder:text-gray-400/70"
                />
              </form>
            ) : null}

            <nav aria-label="Mobile" className="flex flex-col gap-1.5 text-base text-gray-800">
              {drawerItems
                .filter((group) => {
                  if (!drawerQuery.trim()) return true;
                  const term = drawerQuery.toLowerCase();
                  const haystack = [group.label, ...group.children.flatMap((c) => [c.label, ...c.children.map((n) => n.label)])]
                    .join(" ")
                    .toLowerCase();
                  return haystack.includes(term);
                })
                .map((group, index) => {
                  const open = mobileGroup === index;
                  return (
                    <div
                      key={`${group.id}-${group.label}`}
                      className="drawer-item drawer-group"
                      data-open={open ? "true" : "false"}
                      style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
                    >
                      {group.children.length > 0 ? (
                        <>
                          <button
                            type="button"
                            onClick={() => setMobileGroup(open ? null : index)}
                            aria-expanded={open}
                            className="flex w-full items-center justify-between px-3 py-3 text-left font-medium capitalize"
                          >
                            {group.label}
                            <ChevronDown className="drawer-chevron h-4 w-4" />
                          </button>
                          {open ? (
                            <div className="drawer-panel flex flex-col gap-0.5 px-2 pb-3">
                              <MenuLink item={group} className="drawer-link font-semibold capitalize text-gray-800" data-current={isCurrent(group.href) ? "true" : undefined}>
                                All {group.label.toLowerCase()}
                              </MenuLink>
                              {group.children.map((child) =>
                                child.children.length > 0 ? (
                                  <div key={`${child.id}-${child.label}`} className="mt-1">
                                    <button
                                      type="button"
                                      onClick={() => setMobileChild(mobileChild === child.label ? null : child.label)}
                                      aria-expanded={mobileChild === child.label}
                                      className="flex w-full items-center justify-between px-3 py-2 text-left text-sm font-medium capitalize text-gray-800"
                                    >
                                      {child.label}
                                      <ChevronDown className={`drawer-chevron h-3.5 w-3.5 ${mobileChild === child.label ? "rotate-180" : ""}`} />
                                    </button>
                                    {mobileChild === child.label ? (
                                      <div className="drawer-panel mt-0.5 flex flex-col gap-0.5 border-l border-gray-50 pl-2 ml-3">
                                        {child.children.map((nested) => (
                                          <MenuLink
                                            key={`${nested.id}-${nested.label}`}
                                            item={nested}
                                            className="drawer-link text-sm capitalize text-gray-400"
                                            data-current={isCurrent(nested.href) ? "true" : undefined}
                                          >
                                            {nested.label}
                                          </MenuLink>
                                        ))}
                                      </div>
                                    ) : null}
                                  </div>
                                ) : (
                                  <MenuLink
                                    key={`${child.id}-${child.label}`}
                                    item={child}
                                    className="drawer-link text-sm capitalize text-gray-400"
                                    data-current={isCurrent(child.href) ? "true" : undefined}
                                  >
                                    {child.label}
                                  </MenuLink>
                                ),
                              )}
                            </div>
                          ) : null}
                        </>
                      ) : (
                        <MenuLink
                          item={group}
                          className={`drawer-link block px-3 py-3 font-medium capitalize ${isCurrent(group.href) ? "text-red-600" : ""}`}
                          data-current={isCurrent(group.href) ? "true" : undefined}
                        >
                          {group.label}
                        </MenuLink>
                      )}
                    </div>
                  );
                })}
            </nav>

            <div className="mt-6 flex flex-col gap-3">
              {flags.showDonateButton ? (
                <Link
                  href={flags.donateHref}
                  className="site-btn drawer-cta flex items-center justify-center gap-2 rounded-full bg-red-600 stroke-white px-6 py-[13px] text-sm font-semibold leading-[22px] text-white transition-colors duration-300 hover:bg-red-900"
                >
                  {flags.donateLabel} <ChevronRight />
                </Link>
              ) : null}
              {flags.showContactButton ? (
                <Link
                  href={flags.contactHref}
                  className="site-btn flex items-center justify-center gap-2 rounded-full bg-[#236C5A] stroke-white px-6 py-[13px] text-sm font-semibold leading-[22px] text-white"
                >
                  {flags.contactLabel} <ChevronRight />
                </Link>
              ) : null}
            </div>

            {flags.showSocial && social.length > 0 ? (
              <div className="mt-6">
                <p className="drawer-section-label mb-3">Follow us</p>
                <div className="flex items-center gap-2">
                  {social.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={s.label}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-50 bg-white text-gray-600 transition-colors duration-200 hover:border-green-600 hover:text-green-800"
                    >
                      <SocialIcon name={s.label} className="h-[18px] w-[18px]" />
                    </a>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </header>
  );
}
