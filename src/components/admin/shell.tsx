"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { logoutAction } from "@/app/admin/actions";
import { APP_VERSION, versionLabel } from "@/lib/version";
import { WpIcon } from "@/components/admin/wp/icons";
import { AdminNavProgress } from "@/components/admin/nav-progress";
import { Toaster, toast } from "@/components/admin/toast";
import { CommandPalette, type PaletteCommand } from "@/components/admin/command-palette";
import { AdminBreadcrumbs } from "@/components/admin/breadcrumbs";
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

const SHORTCUTS: { keys: string[]; label: string }[] = [
  { keys: ["⌘", "K"], label: "Open the command palette and search everything" },
  { keys: ["G", "D"], label: "Go to the Dashboard" },
  { keys: ["G", "C"], label: "Go to Content" },
  { keys: ["G", "W"], label: "Go to Website" },
  { keys: ["G", "S"], label: "Go to Settings" },
  { keys: ["N"], label: "Write a new article" },
  { keys: ["/"], label: "Search the admin" },
  { keys: ["?"], label: "Show this list" },
  { keys: ["Esc"], label: "Close any dialog or menu" },
];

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
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [navFilter, setNavFilter] = useState("");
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

  /* eslint-enable react-hooks/set-state-in-effect */

  /* ------------------------------------------------ keyboard shortcuts */
  useEffect(() => {
    let pending = "";
    let pendingTimer = 0;

    const typing = (target: EventTarget | null) => {
      const element = target as HTMLElement | null;
      if (!element) return false;
      const tag = element.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || element.isContentEditable;
    };

    const handler = (event: KeyboardEvent) => {
      const key = event.key;

      if ((event.metaKey || event.ctrlKey) && key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((value) => !value);
        return;
      }

      if (key === "Escape") {
        setDrawerOpen(false);
        setSearchOpen(false);
        setShortcutsOpen(false);
        setNoticeOpen(false);
        setProfileOpen(false);
        setNewOpen(false);
        setSiteOpen(false);
        return;
      }

      if (event.metaKey || event.ctrlKey || event.altKey || typing(event.target)) return;

      if (key === "/") {
        event.preventDefault();
        setSearchOpen(true);
        return;
      }
      if (key === "?") {
        event.preventDefault();
        setShortcutsOpen(true);
        return;
      }
      if (key.toLowerCase() === "n") {
        event.preventDefault();
        router.push("/admin/content?tab=posts&new=1");
        return;
      }

      /* "g then d" style jumps, like GitHub. */
      if (pending === "g") {
        const target: Record<string, string> = { d: "/admin", c: "/admin/content", w: "/admin/website", s: "/admin/settings", m: "/admin/site-map" };
        const href = target[key.toLowerCase()];
        window.clearTimeout(pendingTimer);
        pending = "";
        if (href) {
          event.preventDefault();
          router.push(href);
          return;
        }
      }
      if (key.toLowerCase() === "g") {
        pending = "g";
        window.clearTimeout(pendingTimer);
        pendingTimer = window.setTimeout(() => {
          pending = "";
        }, 1200);
      }
    };

    window.addEventListener("keydown", handler);
    return () => {
      window.removeEventListener("keydown", handler);
      window.clearTimeout(pendingTimer);
    };
  }, [router]);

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

  /* The sidebar filter narrows the menu down to the screens whose label — or the
     label of one of their children — matches what was typed. */
  const navTerm = navFilter.trim().toLowerCase();
  const navActive = navTerm.length > 0;
  const visibleMenu = !navActive
    ? menu
    : menu
        .map((item) => {
          const labelHit = item.label.toLowerCase().includes(navTerm);
          const children = (item.children ?? []).filter((child) => child.label.toLowerCase().includes(navTerm));
          if (!labelHit && children.length === 0) return null;
          return labelHit ? item : { ...item, children };
        })
        .filter((item): item is AdminMenuItem => item !== null);

  /* ------------------------------------------- everything the palette can do */
  const commands: PaletteCommand[] = (() => {
    const list: PaletteCommand[] = [];
    for (const item of menu) {
      list.push({ id: `go-${item.href}`, label: item.label, hint: "Go to", group: "Screens", href: item.href, keywords: item.key });
      for (const child of item.children ?? []) {
        list.push({ id: `go-${child.href}`, label: child.label, hint: item.label, group: "Screens", href: child.href, keywords: `${item.label} ${child.label}` });
      }
    }
    for (const item of quickNew) {
      list.push({ id: `new-${item.href}`, label: item.label, hint: "Create", group: "Actions", href: item.href, keywords: "new add create" });
    }
    list.push(
      { id: "act-view-site", label: "Open the website in a new tab", hint: "Action", group: "Actions", run: () => window.open(siteUrl, "_blank", "noreferrer"), keywords: "visit view site frontend" },
      { id: "act-toggle-theme", label: theme === "dark" ? "Switch to the light theme" : "Switch to the dark theme", hint: "Action", group: "Actions", run: () => switchTheme(), keywords: "theme dark light appearance" },
      { id: "act-collapse", label: folded ? "Expand the sidebar" : "Collapse the sidebar", hint: "Action", group: "Actions", run: () => toggleFold(), keywords: "sidebar menu collapse fold" },
      { id: "act-shortcuts", label: "Show the keyboard shortcuts", hint: "Action", group: "Actions", run: () => setShortcutsOpen(true), keywords: "help keyboard shortcuts ?" },
      { id: "act-logout", label: "Sign out", hint: "Action", group: "Actions", run: () => toast.info("Use the Howdy menu in the top right to sign out."), keywords: "logout sign out exit" },
    );
    return list;
  })();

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
          <button type="button" className="ab-item ab-search" onClick={() => setSearchOpen(true)} title="Search everything (⌘K or Ctrl+K)">
            <span className="ab-icon">
              <WpIcon name="search" size={16} />
            </span>
            <span className="ab-label ab-search-label">Search</span>
            <kbd className="ab-kbd">⌘K</kbd>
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
          {!folded ? (
            <div className="wp-nav-filter">
              <WpIcon name="search" size={15} />
              <input
                value={navFilter}
                onChange={(event) => setNavFilter(event.target.value)}
                placeholder="Filter the menu"
                aria-label="Filter the admin menu"
              />
              {navFilter ? (
                <button type="button" onClick={() => setNavFilter("")} aria-label="Clear the menu filter">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              ) : (
                <kbd>⌘K</kbd>
              )}
            </div>
          ) : null}
          <ul id="adminmenu">
            {visibleMenu.map((item) => {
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

                  {(current || openGroups.includes(item.key) || navActive) && item.children?.length ? (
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
            <div className="wrap">
              <AdminBreadcrumbs menu={menu} />
              {children}
            </div>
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

      {/* ========================= Command palette (⌘K) =================== */}
      <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} commands={commands} searchUrl={searchUrl} />

      {/* ================================ Toasts ============================ */}
      <Toaster />

      {/* ======================= Keyboard shortcuts help =================== */}
      {shortcutsOpen ? (
        <div className="wp-modal-backdrop" onClick={() => setShortcutsOpen(false)}>
          <div className="wp-modal wp-shortcuts" onClick={(event) => event.stopPropagation()} role="dialog" aria-label="Keyboard shortcuts">
            <h2>Keyboard shortcuts</h2>
            <ul>
              {SHORTCUTS.map((shortcut) => (
                <li key={shortcut.keys.join(" ")}>
                  <span>
                    {shortcut.keys.map((key) => (
                      <kbd key={key}>{key}</kbd>
                    ))}
                  </span>
                  {shortcut.label}
                </li>
              ))}
            </ul>
            <p className="wp-modal-hint">Press Esc to close.</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
