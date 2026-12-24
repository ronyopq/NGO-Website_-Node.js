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
      setScrolled(window.scrollY > 24);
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

  const isCurrent = (href: string) => {
    if (!href || /^https?:\/\//i.test(href)) return false;
    const clean = href.split("?")[0].replace(/\/+$/, "") || "/";
    if (clean === "/") return pathname === "/";
    return pathname === clean || pathname.startsWith(`${clean}/`);
  };

  const active = openGroup !== null ? menu[openGroup] : null;
  const drawerItems = mobileMenu.length > 0 ? mobileMenu : menu;
  // The top bar carries the search button while it is on screen; whenever it is
  // not there (switched off, or folded away by scrolling) the main bar does.
  const topBarShowing = flags.showTopBar && (flags.showSearch || flags.showSocial) && !(scrolled && flags.hideTopBarOnScroll);
  const searchInBar = !topBarShowing;

  return (
    <header className={flags.sticky ? "fixed left-0 right-0 top-0 z-[20000000]" : "relative z-[20000000]"} data-scrolled={scrolled ? "true" : "false"}>
      <div
        className={`absolute inset-x-0 top-0 bg-white transition-all duration-500 ${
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
            <div className="site-container">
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
          </div>
        ) : null}

        {/* Main bar — logo on the left, the menu centred in the bar and the
            buttons on the right, all sitting on the same content edge as the
            rest of the website. The two outer columns are equal (`1fr`), so the
            menu is centred on the page rather than squeezed up against the
            buttons, and it never slides sideways when a button appears. */}
        <div className="site-container">
          <div className="flex items-center justify-between gap-3 py-[10px] hxl:grid hxl:grid-cols-[1fr_auto_1fr] hxl:items-center hxl:gap-6 hxl:py-0 3xl:gap-8">
            <Link href="/" aria-label={siteName} className="shrink-0 justify-self-start">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt={siteName}
                width={253}
                height={55}
                src={logo}
                className="h-auto w-[147px] object-contain lg:w-[200px] hxl:w-[253px]"
              />
            </Link>

            {flags.showMenu && menu.length > 0 ? (
              <nav
                aria-label="Main"
                className="relative z-10 hidden max-w-max items-center justify-self-center hxl:flex"
                onMouseLeave={scheduleClose}
              >
                <ul className="flex flex-1 list-none items-center justify-center space-x-1">
                  {menu.map((group, i) => (
                    <li key={`${group.id}-${group.label}`} onMouseEnter={() => open(i)}>
                      <MenuLink
                        item={group}
                        className={`nav-link group/nav relative flex w-max items-center justify-center gap-1 rounded-none px-[10px] text-center text-sm capitalize leading-[26px] transition-all duration-300 3xl:px-[15px] 3xl:text-base ${
                          scrolled ? "py-[24px]" : "py-[31px]"
                        } ${openGroup === i || isCurrent(group.href) ? "text-red-600" : "text-[#0B1411] hover:text-[#0B1411]/70"} ${
                          group.highlight ? "font-semibold text-red-600" : ""
                        }`}
                        data-active={openGroup === i || isCurrent(group.href) ? "true" : undefined}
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

            <div className="flex shrink-0 items-center justify-end gap-4 justify-self-end 3xl:gap-[35px]">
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
                  search never disappears. On small screens it is always here.
                  The button keeps its place in the bar on a wide screen even
                  while it is hidden, so the menu never jumps sideways. */}
              {flags.showSearch ? (
                <button
                  type="button"
                  aria-label="Search"
                  onClick={() => setSearchOpen((v) => !v)}
                  className={`flex h-12 w-12 items-center justify-center rounded-full border border-gray-50 text-gray-600 transition-all duration-300 hover:bg-surface ${
                    searchInBar ? "" : "hxl:invisible"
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
                className="site-btn shrink-0 rounded-full bg-red-600 px-6 py-3 text-sm font-semibold text-white transition-all duration-300 hover:bg-red-900"
              >
                Search
              </button>
            </form>
          </div>
        ) : null}

        {/* Mega menu */}
        {active && active.children.length > 0 && !searchOpen ? (
          <div
            className="animate-menu-in absolute left-0 right-0 top-full hidden border-t border-gray-50 bg-white shadow-xl hxl:block"
            onMouseEnter={() => openGroup !== null && open(openGroup)}
            onMouseLeave={scheduleClose}
          >
            <div className="site-container flex gap-[60px] py-10">
              {active.image ? (
                <div className="mega-figure w-[320px] shrink-0 overflow-hidden rounded-[12px] 3xl:w-[410px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    key={active.image}
                    alt={active.label}
                    src={opt(active.image, 828)}
                    className="animate-fade-in aspect-[41/26] h-full w-full object-cover"
                  />
                  <div className="mega-figure-caption">
                    <span>{active.label}</span>
                  </div>
                </div>
              ) : active.description ? (
                <div className="w-[320px] shrink-0 overflow-hidden rounded-[12px] 3xl:w-[410px]">
                  <p className="text-sm leading-[22px] text-gray-400">{active.description}</p>
                </div>
              ) : null}
              <div className="flex grow flex-col">
                <MenuLink
                  item={active}
                  className="mb-5 flex w-fit items-center gap-2 border-b border-gray-50 stroke-red-600 pb-4 text-2xl font-semibold leading-[36px] text-gray-800 transition-all duration-300 hover:text-red-600"
                >
                  {active.label}
                  <ChevronRight />
                </MenuLink>
                <div className="grid grid-cols-2 gap-x-10 gap-y-4 xl:grid-cols-3">
                  {active.children.map((child, index) =>
                    child.children.length > 0 ? (
                      <div
                        key={`${child.id}-${child.label}`}
                        className="mega-item flex flex-col gap-2"
                        style={{ animationDelay: `${60 + index * 45}ms` }}
                      >
                        <p className="text-base font-semibold capitalize leading-[26px] text-gray-800">{child.label}</p>
                        {child.children.map((nested) => (
                          <MenuLink
                            key={`${nested.id}-${nested.label}`}
                            item={nested}
                            className={`mega-link text-sm font-normal capitalize leading-[22px] transition-all duration-300 hover:text-red-600 ${
                              isCurrent(nested.href) ? "text-red-600" : "text-gray-400"
                            }`}
                          >
                            {nested.label}
                          </MenuLink>
                        ))}
                      </div>
                    ) : (
                      <MenuLink
                        key={`${child.id}-${child.label}`}
                        item={child}
                        className={`mega-item mega-link text-base font-normal capitalize leading-[26px] transition-all duration-300 hover:text-red-600 ${
                          isCurrent(child.href) ? "text-red-600" : "text-gray-800"
                        }`}
                      >
                        <span style={{ animationDelay: `${60 + index * 45}ms` }} className="mega-item-inner">
                          {child.label}
                        </span>
                      </MenuLink>
                    ),
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* Mobile drawer */}
        {mobileOpen ? (
          <div className="mobile-drawer fixed inset-0 top-[72px] z-10 overflow-y-auto bg-white pb-10 pt-5 hxl:hidden" data-lenis-prevent>
            <div className="site-container">
            <nav aria-label="Mobile" className="flex flex-col gap-1 text-base text-gray-800">
              {drawerItems.map((group, index) => (
                <div
                  key={`${group.id}-${group.label}`}
                  className="drawer-item border-b border-gray-50"
                  style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
                >
                  {group.children.length > 0 ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setMobileGroup(mobileGroup === index ? null : index)}
                        className="flex w-full items-center justify-between py-3 text-left font-medium capitalize"
                      >
                        {group.label}
                        <ChevronDown className={`h-4 w-4 transition ${mobileGroup === index ? "rotate-180" : ""}`} />
                      </button>
                      {mobileGroup === index ? (
                        <div className="flex flex-col gap-2 pb-3 pl-3 text-sm text-gray-400">
                          <MenuLink item={group} className="capitalize text-gray-800">
                            {group.label}
                          </MenuLink>
                          {group.children.map((child) =>
                            child.children.length > 0 ? (
                              <div key={`${child.id}-${child.label}`}>
                                <button
                                  type="button"
                                  onClick={() => setMobileChild(mobileChild === child.label ? null : child.label)}
                                  className="flex w-full items-center justify-between py-1 text-left capitalize"
                                >
                                  {child.label}
                                  <ChevronDown className={`h-3.5 w-3.5 transition duration-200 ${mobileChild === child.label ? "rotate-180" : ""}`} />
                                </button>
                                {mobileChild === child.label ? (
                                  <div className="mt-2 flex flex-col gap-2 border-l border-gray-50 pl-3">
                                    {child.children.map((nested) => (
                                      <MenuLink key={`${nested.id}-${nested.label}`} item={nested} className="capitalize">
                                        {nested.label}
                                      </MenuLink>
                                    ))}
                                  </div>
                                ) : null}
                              </div>
                            ) : (
                              <MenuLink key={`${child.id}-${child.label}`} item={child} className="capitalize">
                                {child.label}
                              </MenuLink>
                            ),
                          )}
                        </div>
                      ) : null}
                    </>
                  ) : (
                    <MenuLink item={group} className={`block py-3 font-medium capitalize ${isCurrent(group.href) ? "text-red-600" : ""}`}>
                      {group.label}
                    </MenuLink>
                  )}
                </div>
              ))}
            </nav>
            <div className="mt-6 flex flex-col gap-3">
              {flags.showContactButton ? (
                <Link
                  href={flags.contactHref}
                  className="site-btn flex items-center justify-center gap-2 rounded-full bg-[#236C5A] stroke-white px-6 py-[13px] text-sm font-semibold leading-[22px] text-white"
                >
                  {flags.contactLabel} <ChevronRight />
                </Link>
              ) : null}
              {flags.showDonateButton ? (
                <Link
                  href={flags.donateHref}
                  className="site-btn flex items-center justify-center gap-2 rounded-full bg-red-600 stroke-white px-6 py-[13px] text-sm font-semibold leading-[22px] text-white"
                >
                  {flags.donateLabel} <ChevronRight />
                </Link>
              ) : null}
            </div>
            {flags.showSocial && social.length > 0 ? (
              <div className="mt-6 flex items-center gap-[6px]">
                {social.map((s) => (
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
            ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </header>
  );
}
