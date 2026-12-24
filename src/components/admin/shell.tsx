"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { logoutAction } from "@/app/admin/actions";

export type ShellNavItem = { href: string; label: string; exact?: boolean; permission?: boolean };
export type ShellGroup = { title: string; items: ShellNavItem[] };
export type ShellNotice = { id: number; title: string; body: string | null; href: string | null; read: boolean; createdAt: string; type: string };

const groups: ShellGroup[] = [
  { title: "Overview", items: [{ href: "/admin", label: "Dashboard", exact: true }] },
  {
    title: "Website Management",
    items: [
      { href: "/admin/website", label: "Website Identity" },
      { href: "/admin/content", label: "Content Centre" },
      { href: "/admin/approvals", label: "Approval Workflow" },
    ],
  },
  { title: "Appearance", items: [{ href: "/admin/appearance", label: "Theme & Layout" }] },
  {
    title: "Users & Permissions",
    items: [
      { href: "/admin/users", label: "Users & Departments" },
      { href: "/admin/roles", label: "Roles & Permissions" },
    ],
  },
  {
    title: "Security Center",
    items: [
      { href: "/admin/security", label: "Security Dashboard" },
      { href: "/admin/audit", label: "Audit Log" },
    ],
  },
  { title: "Backup & Recovery", items: [{ href: "/admin/backups", label: "Backups & Restore" }] },
  { title: "Analytics & Reports", items: [{ href: "/admin/analytics", label: "Analytics & Reports" }] },
  {
    title: "System Administration",
    items: [
      { href: "/admin/system", label: "System Health" },
      { href: "/admin/integrations", label: "Integrations" },
      { href: "/admin/import-export", label: "Import & Export" },
      { href: "/admin/privacy", label: "Privacy & Data" },
      { href: "/admin/plugins", label: "Plugins & Modules" },
    ],
  },
  {
    title: "Settings",
    items: [
      { href: "/admin/settings", label: "Global Settings" },
      { href: "/admin/notifications", label: "Notification Centre" },
      { href: "/admin/profile", label: "My Profile" },
    ],
  },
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
}: {
  children: React.ReactNode;
  user: { fullName: string; username: string; roleName: string; email: string; theme: string };
  notices: ShellNotice[];
  unread: number;
  searchUrl: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [theme, setTheme] = useState(user.theme ?? "light");
  const [searchOpen, setSearchOpen] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<{ label: string; module: string; href: string }[]>([]);
  const searchRef = useRef<HTMLInputElement>(null);
  const noticeRef = useOutside(() => setNoticeOpen(false));
  const profileRef = useOutside(() => setProfileOpen(false));
  const quickRef = useOutside(() => setQuickOpen(false));

  /* eslint-disable react-hooks/set-state-in-effect -- persisted client-only UI preferences are restored after hydration */
  useEffect(() => {
    const storedSidebar = window.localStorage.getItem("saf_admin_sidebar");
    const storedTheme = window.localStorage.getItem("saf_admin_theme");
    if (storedSidebar === "1" || storedTheme) {
      if (storedSidebar === "1")
         
        setCollapsed(true);
      if (storedTheme)
         
        setTheme(storedTheme);
    }
  }, []);

  useEffect(() => {
    document.documentElement.dataset.adminTheme = theme;
  }, [theme]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
        window.setTimeout(() => searchRef.current?.focus(), 50);
      }
      if (event.key === "Escape") {
        setSearchOpen(false);
        setNoticeOpen(false);
        setProfileOpen(false);
        setQuickOpen(false);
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

  function toggleCollapse() {
    setCollapsed((value) => {
      window.localStorage.setItem("saf_admin_sidebar", value ? "0" : "1");
      return !value;
    });
  }

  function switchTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    window.localStorage.setItem("saf_admin_theme", next);
  }

  const isActive = (item: ShellNavItem) => (item.exact ? pathname === item.href : pathname.startsWith(item.href));

  const quickActions = [
    { href: "/admin/content?type=project&new=1", label: "Add project" },
    { href: "/admin/content?type=story&new=1", label: "Create blog post" },
    { href: "/admin/backups", label: "Create backup" },
    { href: "/admin/website", label: "Website identity" },
    { href: "/admin/system", label: "System health" },
  ];

  return (
    <div className="min-h-screen bg-sand-50 text-brand-900 dark:bg-slate-950 dark:text-slate-100">
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-brand-100 bg-white transition-all duration-200 dark:border-slate-800 dark:bg-slate-900 ${
          collapsed ? "w-[68px]" : "w-[248px]"
        } ${pathname.startsWith("/admin/login") ? "hidden" : ""}`}
      >
        <div className="flex items-center gap-2.5 border-b border-brand-100 px-4 py-4 dark:border-slate-800">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-800 text-sm font-black text-white dark:bg-brand-500 dark:text-slate-950">SAF</span>
          {!collapsed ? (
            <span className="min-w-0">
              <span className="block truncate text-xs font-bold uppercase tracking-[0.14em] text-brand-700 dark:text-brand-300">SUSAG Manager</span>
              <span className="block truncate text-[10px] text-brand-500 dark:text-slate-500">Admin control centre</span>
            </span>
          ) : null}
        </div>

        <nav className="flex-1 overflow-y-auto px-2.5 py-3">
          {groups.map((group) => {
            const visible = group.items.filter((item) => !item.permission || item.permission);
            if (visible.length === 0) return null;
            return (
              <div key={group.title} className="mb-3">
                {!collapsed ? (
                  <p className="px-2.5 pb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-brand-400 dark:text-slate-600">{group.title}</p>
                ) : null}
                <ul className="space-y-0.5">
                  {visible.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        title={item.label}
                        className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition ${
                          isActive(item)
                            ? "bg-brand-700 text-white dark:bg-brand-500 dark:text-slate-950"
                            : "text-brand-700 hover:bg-brand-50 dark:text-slate-300 dark:hover:bg-slate-800"
                        }`}
                      >
                        <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${isActive(item) ? "bg-white dark:bg-slate-950" : "bg-brand-300 dark:bg-slate-600"}`} />
                        {!collapsed ? <span className="truncate">{item.label}</span> : null}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={toggleCollapse}
          className="border-t border-brand-100 px-4 py-3 text-left text-xs font-semibold text-brand-500 hover:text-brand-800 dark:border-slate-800 dark:text-slate-500"
        >
          {collapsed ? "»" : "« Collapse sidebar"}
        </button>
      </aside>

      <div className={`flex min-h-screen flex-col transition-all duration-200 ${collapsed ? "lg:pl-[68px]" : "lg:pl-[248px]"}`}>
        <header className="sticky top-0 z-30 border-b border-brand-100 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 md:px-6">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 rounded-lg border border-brand-200 px-3 py-2 text-sm text-brand-500 transition hover:border-brand-500 dark:border-slate-700 dark:text-slate-400"
            >
              <span aria-hidden>⌕</span>
              <span className="hidden sm:inline">Search everything</span>
              <kbd className="hidden rounded border border-brand-200 px-1.5 text-[10px] dark:border-slate-700 md:inline">⌘K</kbd>
            </button>

            <div className="flex items-center gap-1.5">
              <div ref={quickRef} className="relative">
                <button type="button" onClick={() => setQuickOpen((v) => !v)} className="rounded-lg border border-brand-200 px-3 py-2 text-xs font-semibold text-brand-700 hover:border-brand-500 dark:border-slate-700 dark:text-slate-300">
                  Quick actions
                </button>
                {quickOpen ? (
                  <div className="absolute right-0 top-full z-40 mt-1 w-52 rounded-xl border border-brand-100 bg-white p-1.5 shadow-lg dark:border-slate-800 dark:bg-slate-900">
                    {quickActions.map((action) => (
                      <Link key={action.href} href={action.href} onClick={() => setQuickOpen(false)} className="block rounded-lg px-3 py-2 text-sm text-brand-800 hover:bg-brand-50 dark:text-slate-200 dark:hover:bg-slate-800">
                        {action.label}
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>

              <Link href="/" target="_blank" className="rounded-lg border border-brand-200 px-3 py-2 text-xs font-semibold text-brand-700 hover:border-brand-500 dark:border-slate-700 dark:text-slate-300">
                View website
              </Link>
              <Link href="/docs/ADMIN_GUIDE.md" target="_blank" className="hidden rounded-lg border border-brand-200 px-3 py-2 text-xs font-semibold text-brand-700 hover:border-brand-500 dark:border-slate-700 dark:text-slate-300 sm:inline">
                Help
              </Link>

              <div ref={noticeRef} className="relative">
                <button type="button" onClick={() => setNoticeOpen((v) => !v)} className="relative rounded-lg border border-brand-200 px-3 py-2 text-xs font-semibold text-brand-700 hover:border-brand-500 dark:border-slate-700 dark:text-slate-300">
                  Alerts
                  {unread > 0 ? <span className="absolute -right-1.5 -top-1.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">{unread}</span> : null}
                </button>
                {noticeOpen ? (
                  <div className="absolute right-0 top-full z-40 mt-1 max-h-96 w-80 overflow-y-auto rounded-xl border border-brand-100 bg-white p-1.5 shadow-lg dark:border-slate-800 dark:bg-slate-900">
                    {notices.length === 0 ? (
                      <p className="px-3 py-4 text-sm text-brand-500 dark:text-slate-500">No notifications.</p>
                    ) : (
                      notices.map((notice) => (
                        <Link key={notice.id} href={notice.href ?? "/admin/notifications"} onClick={() => setNoticeOpen(false)} className={`block rounded-lg px-3 py-2 text-sm hover:bg-brand-50 dark:hover:bg-slate-800 ${notice.read ? "opacity-60" : ""}`}>
                          <span className="block font-semibold text-brand-900 dark:text-slate-100">{notice.title}</span>
                          {notice.body ? <span className="mt-0.5 block text-xs text-brand-600 dark:text-slate-400">{notice.body}</span> : null}
                          <span className="mt-0.5 block text-[10px] uppercase tracking-wide text-brand-400">{notice.type} • {notice.createdAt}</span>
                        </Link>
                      ))
                    )}
                    <Link href="/admin/notifications" onClick={() => setNoticeOpen(false)} className="mt-1 block rounded-lg bg-brand-50 px-3 py-2 text-center text-xs font-bold text-brand-800 dark:bg-slate-800 dark:text-slate-200">
                      Open notification centre
                    </Link>
                  </div>
                ) : null}
              </div>

              <button type="button" onClick={switchTheme} className="rounded-lg border border-brand-200 px-3 py-2 text-xs font-semibold text-brand-700 hover:border-brand-500 dark:border-slate-700 dark:text-slate-300" title="Toggle dark mode">
                {theme === "dark" ? "Light" : "Dark"}
              </button>

              <div ref={profileRef} className="relative">
                <button type="button" onClick={() => setProfileOpen((v) => !v)} className="flex items-center gap-2 rounded-lg border border-brand-200 px-2.5 py-1.5 text-left hover:border-brand-500 dark:border-slate-700">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-brand-700 text-[11px] font-bold text-white dark:bg-brand-500 dark:text-slate-950">
                    {user.fullName.slice(0, 2).toUpperCase()}
                  </span>
                  <span className="hidden min-w-0 md:block">
                    <span className="block truncate text-xs font-bold text-brand-900 dark:text-slate-100">{user.fullName}</span>
                    <span className="block truncate text-[10px] text-brand-500 dark:text-slate-500">{user.roleName}</span>
                  </span>
                </button>
                {profileOpen ? (
                  <div className="absolute right-0 top-full z-40 mt-1 w-56 rounded-xl border border-brand-100 bg-white p-1.5 shadow-lg dark:border-slate-800 dark:bg-slate-900">
                    <p className="px-3 py-2 text-xs text-brand-500 dark:text-slate-500">{user.email}</p>
                    <Link href="/admin/profile" onClick={() => setProfileOpen(false)} className="block rounded-lg px-3 py-2 text-sm text-brand-800 hover:bg-brand-50 dark:text-slate-200 dark:hover:bg-slate-800">
                      My profile & preferences
                    </Link>
                    <Link href="/admin/notifications" onClick={() => setProfileOpen(false)} className="block rounded-lg px-3 py-2 text-sm text-brand-800 hover:bg-brand-50 dark:text-slate-200 dark:hover:bg-slate-800">
                      Notification centre
                    </Link>
                    <form action={logoutAction}>
                      <button type="submit" className="w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950">
                        Sign out
                      </button>
                    </form>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 md:px-6 md:py-8">{children}</main>
        <footer className="border-t border-brand-100 px-4 py-3 text-[11px] text-brand-400 dark:border-slate-800 dark:text-slate-600 md:px-6">
          SUSAG Foundation Manager • signed in as {user.username} • {user.roleName}
        </footer>
      </div>

      {searchOpen ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/40 px-4 pt-20" onClick={() => setSearchOpen(false)}>
          <div className="w-full max-w-xl rounded-xl border border-brand-100 bg-white p-4 shadow-2xl dark:border-slate-800 dark:bg-slate-900" onClick={(event) => event.stopPropagation()}>
            <input
              ref={searchRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search content, users, donations, messages, settings…"
              className="w-full rounded-lg border border-brand-200 px-3 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-950"
            />
            <p className="mt-2 text-[11px] uppercase tracking-[0.12em] text-brand-400 dark:text-slate-600">
              {results.length > 0 ? `${results.length} result(s) you are allowed to see` : "Type at least 2 characters"}
            </p>
            <div className="mt-2 max-h-72 overflow-y-auto">
              {results.map((result) => (
                <Link key={result.href} href={result.href} onClick={() => setSearchOpen(false)} className="flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm hover:bg-brand-50 dark:hover:bg-slate-800">
                  <span className="min-w-0 truncate text-brand-900 dark:text-slate-100">{result.label}</span>
                  <span className="shrink-0 text-[10px] uppercase tracking-wide text-brand-400">{result.module}</span>
                </Link>
              ))}
            </div>
            <p className="mt-2 text-[11px] text-brand-400 dark:text-slate-600">Press Esc to close. Results respect your role permissions.</p>
            <button type="button" className="sr-only" onClick={() => router.push("/admin")} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
