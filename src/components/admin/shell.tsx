"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { logoutAction } from "@/app/admin/actions";
import { APP_VERSION, versionLabel } from "@/lib/version";
import { WpIcon } from "@/components/admin/wp/icons";
import { AdminNavProgress } from "@/components/admin/nav-progress";
import type { AdminMenuItem } from "@/lib/admin/menu";

export type ShellNavItem = { href: string; label: string; exact?: boolean; permission?: boolean };
export type ShellGroup = { title: string; items: ShellNavItem[] };
export type ShellNotice = { id: number; title: string; body: string | null; href: string | null; read: boolean; createdAt: string; type: string };

/**
 * The WordPress admin chrome: `#wpadminbar` across the top, `#adminmenumain`
 * down the left, `#wpbody-content > .wrap` for the screen itself, and
 * `#wpfooter` at the bottom. Behaviour mirrors wp-admin — the current menu item
 * is filled blue and its submenu stays open, other items fly out on hover, and
 * "Collapse menu" folds the sidebar down to icons.
 */

function useOutside(onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handler = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) onClose();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);
  return ref;
}

export function AdminShell({
  children,
  user,
  notices,
  unread,
  searchUrl,
  menu,
  quickNew,
  siteName,
  siteUrl,
}: {
  children: React.ReactNode;
  user: { fullName: string; username: string; roleName: string; email: string; theme: string };
  notices: ShellNotice[];
  unread: number;
  searchUrl: string;
  menu: AdminMenuItem[];
  quickNew: { label: string; href: string }[];
  siteName: string;
  siteUrl: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [folded, setFolded] = useState(false);
  const [theme, setTheme] = useState(user.theme ?? "light");
  const [searchOpen, setSearchOpen] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [newOpen, setNewOpen] = useState(false);
  const [siteOpen, setSiteOpen] = useState(false);
  const [hoverKey, setHoverKey] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<{ label: string; module: string; href: string }[]>([]);

  /* Keep the cursor responsive: the next screen is fetched while you are still
     looking at this one. One small batch after first paint, then each menu item
     is prefetched as soon as the pointer or focus reaches it. */
  const prefetched = useRef<Set<string>>(new Set());
  const warm = useCallback(
    (href: string) => {
      if (!href || !href.startsWith("/admin") || prefetched.current.has(href)) return;
      prefetched.current.add(href);
      try {
        router.prefetch(href);
      } catch {
        /* prefetching is an optimisation, never an error */
      }
    },
    [router],
  );

  useEffect(() => {
    const hrefs = Array.from(new Set(menu.flatMap((item) => [item.href, ...(item.children ?? []).map((c) => c.href)])));
    let cancelled = false;
    const idle = (window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback;
    const run = () => {
      hrefs.forEach((href, index) => {
        setTimeout(() => {
          if (!cancelled) warm(href);
        }, index * 90);
      });
    };
    if (idle) idle(run, { timeout: 2500 });
    else setTimeout(run, 400);
    return () => {
      cancelled = true;
    };
  }, [menu, warm]);

  const searchRef = useRef<HTMLInputElement>(null);
  const noticeRef = useOutside(() => setNoticeOpen(false));
  const profileRef = useOutside(() => setProfileOpen(false));
  const newRef = useOutside(() => setNewOpen(false));
  const siteRef = useOutside(() => setSiteOpen(false));

  /* eslint-disable react-hooks/set-state-in-effect -- persisted client-only UI preferences are restored after hydration */
  useEffect(() => {
    const storedSidebar = window.localStorage.getItem("saf_admin_sidebar");
    const storedTheme = window.localStorage.getItem("saf_admin_theme");
    if (storedSidebar === "1") setFolded(true);
    if (storedTheme) setTheme(storedTheme);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.adminTheme = theme;
  }, [theme]);

  useEffect(() => {
    setSearch(window.location.search);
    setHoverKey(null);
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.classList.toggle("wp-drawer-open", drawerOpen);
    return () => document.body.classList.remove("wp-drawer-open");
  }, [drawerOpen]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
        window.setTimeout(() => searchRef.current?.focus(), 50);
      }
      if (event.key === "Escape") {
        setDrawerOpen(false);
        setSearchOpen(false);
        setNoticeOpen(false);
        setProfileOpen(false);
        setNewOpen(false);
        setSiteOpen(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    if (!searchOpen) return;
    const term = query.trim();
    if (term.length < 2) {
      setResults([]);
      return;
    }
    const timer = window.setTimeout(() => {
      void (async () => {
        const res = await fetch(`${searchUrl}?q=${encodeURIComponent(term)}`);
        if (!res.ok) return;
        const data = (await res.json()) as { results: { label: string; module: string; href: string }[] };
        setResults(data.results ?? []);
      })();
    }, 220);
    return () => window.clearTimeout(timer);
  }, [query, searchOpen, searchUrl]);
  /* eslint-enable react-hooks/set-state-in-effect */

  function toggleFold() {
    setFolded((value) => {
      window.localStorage.setItem("saf_admin_sidebar", value ? "0" : "1");
      return !value;
    });
  }

  function switchTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    window.localStorage.setItem("saf_admin_theme", next);
  }

  const here = `${pathname}${search}`;

  const isCurrent = (item: AdminMenuItem) => {
    if (item.exact) return pathname === item.href;
    if (pathname === item.href || pathname.startsWith(`${item.href}/`)) return true;
    return Boolean(item.children?.some((child) => isCurrentChild(child.href)));
  };

  const isCurrentChild = (href: string) => {
    const [path, query] = href.split("?");
    if (pathname !== path) return false;
    if (!query) return search === "" || search === "?";
    return here === href;
  };

  const initials = (user.fullName || user.username).trim().slice(0, 2).toUpperCase();
  const firstName = (user.fullName || user.username).trim().split(/\s+/)[0];

  return (
    <div className={`wp-admin${folded ? " menu-folded" : ""}${drawerOpen ? " drawer-open" : ""}`}>
      <AdminNavProgress />
      {/* ============================ Admin bar ============================ */}
      <div id="wpadminbar" role="navigation" aria-label="Admin bar">
        <div className="ab-left">
          <button
            type="button"
            className="ab-item wp-hamburger"
            aria-label={drawerOpen ? "Close menu" : "Open menu"}
            aria-expanded={drawerOpen}
            aria-controls="adminmenumain"
            onClick={() => setDrawerOpen((v) => !v)}
          >
            <span className="ab-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                {drawerOpen ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
            </span>
          </button>
          <div className="ab-group" ref={siteRef}>
            <button type="button" className="ab-item" aria-expanded={siteOpen} onClick={() => setSiteOpen((v) => !v)}>
              <span className="ab-icon">
                <WpIcon name="admin-home" size={20} />
              </span>
              <span className="ab-label ab-site-name">{siteName}</span>
            </button>
            {siteOpen ? (
              <div className="ab-sub-wrapper">
                <div className="ab-sub-header">{siteName}</div>
                <a href={siteUrl} target="_blank" rel="noreferrer" onClick={() => setSiteOpen(false)}>
                  Visit Site
                </a>
                <Link href="/admin" onClick={() => setSiteOpen(false)}>
                  Dashboard
                </Link>
                <Link href="/admin/website" onClick={() => setSiteOpen(false)}>
                  Website Identity
                </Link>
                <Link href="/admin/appearance" onClick={() => setSiteOpen(false)}>
                  Theme &amp; Layout
                </Link>
              </div>
            ) : null}
          </div>

          {quickNew.length > 0 ? (
            <div className="ab-group" ref={newRef}>
              <button type="button" className="ab-item" aria-expanded={newOpen} onClick={() => setNewOpen((v) => !v)}>
                <span className="ab-icon">
                  <WpIcon name="plus" size={16} />
                </span>
                <span className="ab-label">New</span>
              </button>
              {newOpen ? (
                <div className="ab-sub-wrapper">
                  {quickNew.map((item) => (
                    <Link key={item.href} href={item.href} onClick={() => setNewOpen(false)}>
                      {item.label}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="ab-right">
          <button type="button" className="ab-item" onClick={() => setSearchOpen(true)} title="Search everything (⌘K)">
            <span className="ab-icon">
              <WpIcon name="search" size={16} />
            </span>
            <span className="ab-label">Search</span>
          </button>

          <div className="ab-group" ref={noticeRef}>
            <button
              type="button"
              className="ab-item"
              aria-expanded={noticeOpen}
              onClick={() => setNoticeOpen((v) => !v)}
              title="Notifications"
            >
              <span className="ab-icon">
                <WpIcon name="bell" size={16} />
              </span>
              {unread > 0 ? <span className="ab-count">{unread}</span> : null}
            </button>
            {noticeOpen ? (
              <div className="ab-sub-wrapper ab-notices">
                <div className="ab-sub-header">{unread > 0 ? `${unread} unread notification(s)` : "Notifications"}</div>
                {notices.length === 0 ? (
                  <p className="ab-notice-item">No notifications yet.</p>
                ) : (
                  notices.map((notice) => (
                    <Link
                      key={notice.id}
                      href={notice.href ?? "/admin/notifications"}
                      onClick={() => setNoticeOpen(false)}
                      className={`ab-notice-item${notice.read ? " is-read" : ""}`}
                    >
                      <span className="ab-notice-title">{notice.title}</span>
                      {notice.body ? <span className="ab-notice-body">{notice.body}</span> : null}
                      <span className="ab-notice-meta">
                        {notice.type} · {notice.createdAt}
                      </span>
                    </Link>
                  ))
                )}
                <Link href="/admin/notifications" onClick={() => setNoticeOpen(false)}>
                  All notifications
                </Link>
              </div>
            ) : null}
          </div>

          <button type="button" className="ab-item" onClick={switchTheme} title="Switch admin colour scheme">
            <span className="ab-icon">
              <WpIcon name="appearance" size={16} />
            </span>
            <span className="ab-label">{theme === "dark" ? "Light" : "Dark"}</span>
          </button>

          <div className="ab-group" ref={profileRef}>
            <button type="button" className="ab-item" aria-expanded={profileOpen} onClick={() => setProfileOpen((v) => !v)}>
              <span className="ab-label">Howdy, {firstName}</span>
              <span className="ab-avatar" aria-hidden>
                {initials}
              </span>
            </button>
            {profileOpen ? (
              <div className="ab-sub-wrapper">
                <div className="ab-sub-header">
                  Signed in as {user.username}
                  <br />
                  {user.roleName}
                </div>
                <Link href="/admin/profile" onClick={() => setProfileOpen(false)}>
                  Edit Profile
                </Link>
                <Link href="/admin/notifications" onClick={() => setProfileOpen(false)}>
                  Notifications
                </Link>
                <form action={logoutAction}>
                  <button type="submit" className="ab-danger">
                    Log Out
                  </button>
                </form>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* ============================ Admin menu =========================== */}
      {drawerOpen ? <div className="wp-drawer-overlay" onClick={() => setDrawerOpen(false)} aria-hidden="true" /> : null}
      <div id="adminmenumain" role="navigation" aria-label="Main menu">
        <div id="adminmenuwrap">
          <ul id="adminmenu">
            {menu.map((item) => {
              const current = isCurrent(item);
              const flyout = hoverKey === item.key && Boolean(item.children?.length) && (!current || folded);
              return (
                <li
                  key={item.key}
                  className={`wp-has-submenu${current ? " current wp-has-current-submenu" : ""}`}
                  onMouseEnter={() => {
                    setHoverKey(item.key);
                    warm(item.href);
                  }}
                  onMouseLeave={() => setHoverKey((key) => (key === item.key ? null : key))}
                >
                  <Link href={item.href} className="menu-top" onClick={() => setHoverKey(null)}>
                    <span className="wp-menu-icon">
                      <WpIcon name={item.icon} size={20} />
                    </span>
                    <span className="wp-menu-label">{item.label}</span>
                    {item.badge && item.badge > 0 ? <span className="wp-menu-count">{item.badge}</span> : null}
                  </Link>
                  {item.children?.length ? (
                    <button
                      type="button"
                      className="wp-submenu-toggle"
                      aria-label={`Show ${item.label} submenu`}
                      aria-expanded={openGroups.includes(item.key) || current}
                      onClick={() =>
                        setOpenGroups((prev) => (prev.includes(item.key) ? prev.filter((k) => k !== item.key) : [...prev, item.key]))
                      }
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                        <path d="M6 9l6 6 6-6" />
                      </svg>
                    </button>
                  ) : null}

                  {(current || openGroups.includes(item.key)) && item.children?.length ? (
                    <ul className={`wp-submenu wp-submenu-open${openGroups.includes(item.key) ? " is-expanded" : ""}`}>
                      {item.children.map((child) => (
                        <li key={child.href} className={isCurrentChild(child.href) ? "current" : undefined}>
                          <Link
                            href={child.href}
                            className={isCurrentChild(child.href) ? "current" : undefined}
                            onMouseEnter={() => warm(child.href)}
                            onFocus={() => warm(child.href)}
                          >
                            {child.label}
                            {child.badge && child.badge > 0 ? <span className="wp-submenu-badge">{child.badge}</span> : null}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  {flyout ? (
                    <ul className="wp-submenu is-flyout">
                      <li className="wp-submenu-head">{item.label}</li>
                      {item.children?.map((child) => (
                        <li key={child.href}>
                          <Link href={child.href} onClick={() => setHoverKey(null)} onMouseEnter={() => warm(child.href)}>
                            {child.label}
                            {child.badge && child.badge > 0 ? <span className="wp-submenu-badge">{child.badge}</span> : null}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              );
            })}
            <li className="wp-menu-separator" aria-hidden />
          </ul>
        </div>

        <div id="collapse-menu">
          <button type="button" onClick={toggleFold} aria-expanded={!folded}>
            <WpIcon name="collapse" size={20} />
            <span className="collapse-label">Collapse menu</span>
          </button>
        </div>
      </div>

      {/* ============================== Screen ============================= */}
      <div id="wpcontent">
        <div id="wpbody">
          <div id="wpbody-content">
            <div className="wrap">{children}</div>
            <div className="wp-clear" />
          </div>
        </div>

        <footer id="wpfooter">
          <p id="footer-left">
            Thank you for creating with{" "}
            <a href={siteUrl} target="_blank" rel="noreferrer">
              {siteName}
            </a>
            .
          </p>
          <p id="footer-upgrade" className="alignright">
            <Link href="/admin/system" className="wp-version-link" title={`Released ${versionLabel()}`}>
              Version {APP_VERSION}
            </Link>{" "}
            · signed in as {user.username}
          </p>
          <div className="wp-clear" />
        </footer>
      </div>

      {/* ======================= Mobile quick actions =================== */}
      <nav className="wp-mobile-bar" aria-label="Quick actions">
        <Link href="/admin" className={pathname === "/admin" ? "is-active" : undefined}>
          <WpIcon name="dashboard" size={20} />
          <span>Home</span>
        </Link>
        {quickNew.length > 0 ? (
          <Link href={quickNew[0].href} className={pathname.startsWith("/admin/content") ? "is-active" : undefined}>
            <WpIcon name="plus" size={20} />
            <span>New</span>
          </Link>
        ) : (
          <button type="button" onClick={() => setSearchOpen(true)}>
            <WpIcon name="search" size={20} />
            <span>Search</span>
          </button>
        )}
        <button type="button" onClick={() => setSearchOpen(true)}>
          <WpIcon name="search" size={20} />
          <span>Search</span>
        </button>
        <button type="button" onClick={() => setNoticeOpen((v) => !v)}>
          <WpIcon name="bell" size={20} />
          {unread > 0 ? <span className="wp-mobile-badge">{unread}</span> : null}
          <span>Alerts</span>
        </button>
        <button type="button" onClick={() => setDrawerOpen((v) => !v)}>
          <WpIcon name="menu" size={20} />
          <span>Menu</span>
        </button>
      </nav>

      {/* ============================ Search palette ====================== */}
      {searchOpen ? (
        <div className="wp-modal-backdrop" onClick={() => setSearchOpen(false)}>
          <div className="wp-modal" onClick={(event) => event.stopPropagation()}>
            <input
              ref={searchRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search content, users, messages, donations, settings…"
              aria-label="Search the admin"
            />
            <p className="wp-modal-hint">
              {results.length > 0 ? `${results.length} result(s) you are allowed to see` : "Type at least 2 characters"}
            </p>
            <div>
              {results.map((result) => (
                <Link key={result.href} href={result.href} onClick={() => setSearchOpen(false)} className="wp-modal-result">
                  <span>{result.label}</span>
                  <span className="module">{result.module}</span>
                </Link>
              ))}
            </div>
            <p className="wp-modal-hint">Press Esc to close. Results respect your role permissions.</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
