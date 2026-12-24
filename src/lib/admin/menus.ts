import { and, asc, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { menuItems, type MenuItem } from "@/db/schema";
import { href as normaliseHref, nav as fallbackNav, site as fallbackSite } from "@/content/ref";

/**
 * Navigation menus, WordPress style ("Appearance → Menus").
 *
 * Items live in `menu_items` and are consumed by the public header, footer and
 * mobile drawer. If a location has no rows yet, the site keeps rendering the
 * navigation that ships in `ref.json`, so nothing breaks before the first edit.
 */

export const MENU_LOCATIONS = [
  { key: "primary", label: "Primary menu", description: "The main navigation across the top of every page." },
  { key: "footer", label: "Footer menu", description: "The link columns in the dark footer." },
  { key: "utility", label: "Top bar", description: "Small links above the main navigation (desktop)." },
  { key: "mobile", label: "Mobile menu", description: "The drawer that slides open on phones. Falls back to the primary menu when empty." },
] as const;

export type MenuLocation = (typeof MENU_LOCATIONS)[number]["key"];

export type PublicMenuItem = {
  id: number;
  label: string;
  href: string;
  target: string;
  highlight: boolean;
  description: string | null;
  image: string | null;
  children: PublicMenuItem[];
};

export async function listMenuItems(location: string): Promise<MenuItem[]> {
  return db
    .select()
    .from(menuItems)
    .where(eq(menuItems.location, location))
    .orderBy(asc(menuItems.sortOrder), asc(menuItems.id));
}

export async function allMenuItems(): Promise<MenuItem[]> {
  return db.select().from(menuItems).orderBy(asc(menuItems.location), asc(menuItems.sortOrder), asc(menuItems.id));
}

/** Rows → nested tree, dropping disabled items. */
export function buildTree(rows: MenuItem[]): PublicMenuItem[] {
  const live = rows.filter((row) => row.enabled);
  const toItem = (row: MenuItem): PublicMenuItem => ({
    id: row.id,
    label: row.label,
    href: normaliseHref(row.href),
    target: row.target || "_self",
    highlight: row.highlight,
    description: row.description,
    image: row.image ?? null,
    children: [],
  });
  const byId = new Map<number, PublicMenuItem>();
  live.forEach((row) => byId.set(row.id, toItem(row)));
  const roots: PublicMenuItem[] = [];
  live.forEach((row) => {
    const item = byId.get(row.id);
    if (!item) return;
    const parent = row.parentId ? byId.get(row.parentId) : null;
    if (parent && parent.id !== row.id) parent.children.push(item);
    else roots.push(item);
  });
  return roots;
}

/** The menu the public site renders, with the reference navigation as a fallback. */
export async function getPublicMenu(location: MenuLocation): Promise<PublicMenuItem[]> {
  try {
    const rows = await listMenuItems(location);
    if (rows.length > 0) return buildTree(rows);
    if (location === "mobile") {
      const primary = await listMenuItems("primary");
      if (primary.length > 0) return buildTree(primary);
    }
  } catch (error) {
    console.error("getPublicMenu failed", error);
  }
  // Nothing saved yet → the navigation the site shipped with, so the design is unchanged.
  return fallbackMenu();
}

/** `ref.json` navigation converted to the same shape. */
export function fallbackMenu(): PublicMenuItem[] {
  return fallbackNav.map((group, index) => ({
    id: -(index + 1),
    label: group.title,
    href: normaliseHref(group.href),
    target: "_self",
    highlight: false,
    description: null,
    image: group.banner || null,
    children: group.children.map((child, childIndex) => ({
      id: -((index + 1) * 100 + childIndex + 1),
      label: child.title,
      href: normaliseHref(child.href),
      target: "_self",
      highlight: false,
      description: null,
      image: null,
      children: child.children.map((grandChild, grandIndex) => ({
        id: -((index + 1) * 10000 + childIndex * 100 + grandIndex + 1),
        label: grandChild.title,
        href: normaliseHref(grandChild.href),
        target: "_self",
        highlight: false,
        description: null,
        image: null,
        children: [],
      })),
    })),
  }));
}

/** Copies the shipped navigation into the database so it can be edited. */
export async function seedMenusFromReference(location: MenuLocation = "primary"): Promise<number> {
  const existing = await listMenuItems(location);
  if (existing.length > 0) return 0;
  const tree = fallbackMenu();
  let created = 0;

  async function insert(items: PublicMenuItem[], parentId: number | null, depth: number) {
    let order = 0;
    for (const item of items) {
      const [row] = await db
        .insert(menuItems)
        .values({
          location,
          label: item.label.slice(0, 160),
          href: item.href,
          parentId,
          sortOrder: order,
          target: item.target,
          enabled: true,
          highlight: item.highlight,
          image: item.image,
        })
        .returning();
      created += 1;
      order += 1;
      if (row && item.children.length > 0 && depth < 2) await insert(item.children, row.id, depth + 1);
    }
  }

  await insert(tree, null, 0);
  return created;
}

/** Footer link columns, taken from the reference navigation. */
export async function seedFooterFromReference(): Promise<number> {
  const existing = await listMenuItems("footer");
  if (existing.length > 0) return 0;
  let created = 0;
  let order = 0;
  for (const group of fallbackNav) {
    const [parent] = await db
      .insert(menuItems)
      .values({ location: "footer", label: group.title.slice(0, 160), href: normaliseHref(group.href), sortOrder: order, enabled: true })
      .returning();
    created += 1;
    order += 1;
    if (!parent) continue;
    let childOrder = 0;
    for (const child of group.children.slice(0, 6)) {
      await db.insert(menuItems).values({
        location: "footer",
        label: child.title.slice(0, 160),
        href: normaliseHref(child.href),
        parentId: parent.id,
        sortOrder: childOrder,
        enabled: true,
      });
      created += 1;
      childOrder += 1;
    }
  }
  return created;
}

export async function menuCounts(): Promise<Record<string, number>> {
  const rows = await db
    .select({ location: menuItems.location, count: sql<number>`count(*)::int` })
    .from(menuItems)
    .groupBy(menuItems.location);
  const counts: Record<string, number> = {};
  rows.forEach((row) => {
    counts[row.location] = Number(row.count);
  });
  return counts;
}

export async function nextSortOrder(location: string, parentId: number | null): Promise<number> {
  const rows = await db
    .select({ max: sql<number>`coalesce(max(${menuItems.sortOrder}), -1)::int` })
    .from(menuItems)
    .where(parentId ? and(eq(menuItems.location, location), eq(menuItems.parentId, parentId)) : and(eq(menuItems.location, location), isNull(menuItems.parentId)));
  return Number(rows[0]?.max ?? -1) + 1;
}

/** Pages and content types that can be added to a menu, like WP's left column. */
export async function menuSources(): Promise<{ label: string; items: { label: string; href: string }[] }[]> {
  const staticPages = [
    { label: "Home", href: "/" },
    { label: "Blogs & Articles", href: "/blogs-and-articles" },
    { label: "Thematic Areas", href: "/thematic-areas" },
    { label: "Our Leadership", href: "/about-us/our-leadership" },
    { label: "Contact Us", href: "/contact-us" },
    { label: "Donation", href: "/donation" },
    { label: "FAQ", href: "/faq" },
  ];
  try {
    const [storyRows, itemRows] = await Promise.all([
      db.execute<{ title: string; slug: string }>(sql`select title, slug from stories where published = true and deleted_at is null order by published_at desc limit 12`),
      db.execute<{ title: string; type: string; slug: string }>(sql`select title, type, slug from content_items where deleted_at is null and status = 'published' order by created_at desc limit 20`),
    ]);
    const byType = new Map<string, { label: string; href: string }[]>();
    itemRows.rows.forEach((row) => {
      const list = byType.get(row.type) ?? [];
      list.push({ label: row.title, href: `/${row.type}/${row.slug}` });
      byType.set(row.type, list);
    });
    return [
      { label: "Pages", items: staticPages },
      { label: "Recent posts", items: storyRows.rows.map((row) => ({ label: row.title, href: `/blogs-and-articles/${row.slug}` })) },
      ...Array.from(byType.entries()).map(([type, items]) => ({ label: type.charAt(0).toUpperCase() + type.slice(1), items })),
    ].filter((group) => group.items.length > 0);
  } catch {
    return [{ label: "Pages", items: staticPages }];
  }
}

export const fallbackSiteName = fallbackSite.name;
