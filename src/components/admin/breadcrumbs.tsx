"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { AdminMenuItem } from "@/lib/admin/menu";

type Crumb = { label: string; href?: string };

const prettify = (segment: string) => segment.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase());

/** The path part of a menu link — “/admin/settings?tab=seo” → “/admin/settings”. */
const pathOf = (href: string) => href.split("?")[0];

/**
 * “You are here” for every admin screen.
 *
 * The trail is worked out from the menu the signed-in user is allowed to see
 * plus the current address, so every screen has one without any page having to
 * declare it. A screen that lives inside a menu group gets the group in its
 * trail (Dashboard › Content › Projects); a screen the menu does not know
 * about still gets a sensible trail built from its address.
 */
export function AdminBreadcrumbs({ menu }: { menu: AdminMenuItem[] }) {
  const pathname = usePathname() ?? "/admin";
  if (pathname === "/admin/login" || pathname === "/admin") return null;

  const trail: Crumb[] = [{ label: "Dashboard", href: "/admin" }];

  // 1. The screen is a child of a menu group — the most common case.
  let group: AdminMenuItem | undefined;
  let leaf: { label: string; href: string } | undefined;
  for (const entry of menu) {
    if (entry.href === "/admin") continue;
    const child = entry.children?.find((c) => pathOf(c.href) === pathname);
    if (child) {
      group = entry;
      leaf = child;
      break;
    }
  }

  // 2. Otherwise the screen is a top-level menu entry itself.
  if (!leaf) {
    const item = menu.find((entry) => entry.href !== "/admin" && (entry.exact ? pathname === pathOf(entry.href) : pathname === pathOf(entry.href) || pathname.startsWith(`${pathOf(entry.href)}/`)));
    if (item) {
      group = item;
      if (pathname !== pathOf(item.href)) {
        const child = item.children?.find((c) => pathOf(c.href) === pathname);
        if (child) leaf = child;
      }
    }
  }

  if (group) {
    const groupPath = pathOf(group.href);
    const leafPath = leaf ? pathOf(leaf.href) : "";

    if (!leaf || pathname === groupPath) {
      // The screen is the group's own screen, e.g. /admin/approvals, /admin/media.
      if (pathname === groupPath) {
        trail.push({ label: group.label });
      } else {
        trail.push({ label: group.label, href: groupPath });
        const rest = pathname.slice(groupPath.length).split("/").filter(Boolean);
        rest.forEach((segment, i) => {
          trail.push({
            label: prettify(segment),
            href: i < rest.length - 1 ? `${groupPath}/${rest.slice(0, i + 1).join("/")}` : undefined,
          });
        });
      }
    } else {
      // A screen inside the group, e.g. /admin/projects under Content.
      trail.push({ label: group.label, href: groupPath });
      if (leafPath === pathname) {
        trail.push({ label: leaf!.label });
      } else {
        trail.push({ label: leaf!.label, href: leafPath });
        const rest = pathname.slice(leafPath.length).split("/").filter(Boolean);
        rest.forEach((segment, i) => {
          trail.push({
            label: prettify(segment),
            href: i < rest.length - 1 ? `${leafPath}/${rest.slice(0, i + 1).join("/")}` : undefined,
          });
        });
      }
    }
  } else {
    // 3. The menu does not know this address: build the trail from the URL.
    const segments = pathname.replace(/^\/admin\/?/, "").split("/").filter(Boolean);
    let href = "/admin";
    segments.forEach((segment, i) => {
      href += `/${segment}`;
      trail.push({ label: prettify(segment), href: i < segments.length - 1 ? href : undefined });
    });
  }

  if (trail.length < 2) return null;

  return (
    <nav className="wp-breadcrumbs" aria-label="You are here">
      <ol>
        {trail.map((crumb, i) => {
          const last = i === trail.length - 1;
          return (
            <li key={`${crumb.label}-${i}`}>
              {crumb.href && !last ? (
                <Link href={crumb.href}>{crumb.label}</Link>
              ) : (
                <span aria-current={last ? "page" : undefined}>{crumb.label}</span>
              )}
              {!last ? (
                <svg className="wp-breadcrumb-sep" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M9 18l6-6-6-6" />
                </svg>
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
