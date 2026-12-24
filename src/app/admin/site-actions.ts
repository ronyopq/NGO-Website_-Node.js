"use server";

import { revalidatePath } from "next/cache";
import { and, eq, inArray, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { media, menuItems, revisions, stories } from "@/db/schema";
import { actionGuard, audit } from "@/lib/admin/auth";
import { deleteMedia } from "@/lib/admin/media";
import { nextSortOrder, seedFooterFromReference, seedMenusFromReference, type MenuLocation } from "@/lib/admin/menus";
import { DEFAULT_SETTINGS, saveSetting, type SettingsKey } from "@/lib/admin/settings";
import { DEFAULT_SITE_CONTENT } from "@/lib/site-content";
import { slugify } from "@/lib/auth";

export type ActionState = { error?: string; success?: string };

const str = (v: FormDataEntryValue | null, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const num = (v: FormDataEntryValue | null) => (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v)) ? Number(v) : null);
const bool = (v: FormDataEntryValue | null) => v === "on" || v === "true" || v === "1";

const SITE_PATHS = ["/", "/blogs-and-articles", "/admin/menus", "/admin/site-content", "/admin/appearance"];

function ok(message: string, paths: string[] = []): ActionState {
  for (const path of paths) revalidatePath(path);
  return { success: message };
}
function fail(message: string): ActionState {
  return { error: message };
}

/* ================================================================== *
 * Navigation menus — Appearance → Menus
 * ================================================================== */

export async function saveMenuItemAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("menus", "edit");
  if ("error" in guard) return fail(guard.error);

  const id = num(formData.get("id"));
  const location = (str(formData.get("location"), 40) || "primary") as MenuLocation;
  const label = str(formData.get("label"), 160);
  if (!label) return fail("Give the menu item a label.");

  const href = str(formData.get("href"), 2000) || "#";
  const parentId = num(formData.get("parentId"));
  const target = str(formData.get("target"), 20) === "_blank" ? "_blank" : "_self";
  const enabled = bool(formData.get("enabled"));
  const highlight = bool(formData.get("highlight"));
  const description = str(formData.get("description"), 240);
  const image = str(formData.get("image"), 2000);
  const sortOrder = num(formData.get("sortOrder"));

  const values = {
    location,
    label,
    href,
    parentId: parentId && parentId !== id ? parentId : null,
    target,
    enabled,
    highlight,
    description: description || null,
    image: image || null,
    updatedAt: new Date(),
  };

  if (id) {
    await db.update(menuItems).set(sortOrder === null ? values : { ...values, sortOrder }).where(eq(menuItems.id, id));
    await audit({ user: guard, action: "menu.item_updated", module: "menus", recordId: id, meta: { label, href, enabled } });
    return ok(`“${label}” saved.`, SITE_PATHS);
  }

  const order = sortOrder ?? (await nextSortOrder(location, values.parentId));
  const [row] = await db.insert(menuItems).values({ ...values, sortOrder: order }).returning();
  await audit({ user: guard, action: "menu.item_created", module: "menus", recordId: row?.id, meta: { label, href } });
  return ok(`“${label}” added to the ${location} menu.`, SITE_PATHS);
}

export async function deleteMenuItemAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("menus", "delete");
  if ("error" in guard) return;
  const id = num(formData.get("id"));
  if (!id) return;
  // Children are re-parented to the top level rather than silently vanishing.
  await db.update(menuItems).set({ parentId: null }).where(eq(menuItems.parentId, id));
  await db.delete(menuItems).where(eq(menuItems.id, id));
  await audit({ user: guard, action: "menu.item_deleted", module: "menus", recordId: id });
  SITE_PATHS.forEach((path) => revalidatePath(path));
}

/** The on/off switch for a single menu item. */
export async function toggleMenuItemAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("menus", "edit");
  if ("error" in guard) return;
  const id = num(formData.get("id"));
  if (!id) return;
  const rows = await db.select().from(menuItems).where(eq(menuItems.id, id)).limit(1);
  const item = rows[0];
  if (!item) return;
  await db.update(menuItems).set({ enabled: !item.enabled, updatedAt: new Date() }).where(eq(menuItems.id, id));
  await audit({ user: guard, action: item.enabled ? "menu.item_hidden" : "menu.item_shown", module: "menus", recordId: id, meta: { label: item.label } });
  SITE_PATHS.forEach((path) => revalidatePath(path));
}

/** Bulk show/hide/delete from the menu editor's bulk actions. */
export async function bulkMenuItemsAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("menus", "edit");
  if ("error" in guard) return;
  const ids = formData.getAll("selected").map((v) => Number(v)).filter((n) => Number.isFinite(n));
  const action = str(formData.get("bulkAction"), 30);
  if (ids.length === 0 || !action) return;
  if (action === "show") await db.update(menuItems).set({ enabled: true }).where(inArray(menuItems.id, ids));
  else if (action === "hide") await db.update(menuItems).set({ enabled: false }).where(inArray(menuItems.id, ids));
  else if (action === "delete" && !("error" in (await actionGuard("menus", "delete")))) {
    await db.update(menuItems).set({ parentId: null }).where(inArray(menuItems.parentId, ids));
    await db.delete(menuItems).where(inArray(menuItems.id, ids));
  }
  await audit({ user: guard, action: `menu.bulk_${action}`, module: "menus", recordId: ids.join(","), meta: { count: ids.length } });
  SITE_PATHS.forEach((path) => revalidatePath(path));
}

/** Move one item up, down, in (nest) or out (unnest). */
export async function moveMenuItemAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("menus", "edit");
  if ("error" in guard) return;
  const id = num(formData.get("id"));
  const direction = str(formData.get("direction"), 20);
  if (!id || !direction) return;

  const rows = await db.select().from(menuItems).where(eq(menuItems.id, id)).limit(1);
  const item = rows[0];
  if (!item) return;

  const siblings = await db
    .select()
    .from(menuItems)
    .where(item.parentId ? and(eq(menuItems.location, item.location), eq(menuItems.parentId, item.parentId)) : and(eq(menuItems.location, item.location), isNull(menuItems.parentId)))
    .orderBy(menuItems.sortOrder, menuItems.id);

  const index = siblings.findIndex((s) => s.id === id);

  if (direction === "up" && index > 0) {
    const above = siblings[index - 1];
    await db.update(menuItems).set({ sortOrder: above.sortOrder }).where(eq(menuItems.id, item.id));
    await db.update(menuItems).set({ sortOrder: item.sortOrder }).where(eq(menuItems.id, above.id));
  } else if (direction === "down" && index >= 0 && index < siblings.length - 1) {
    const below = siblings[index + 1];
    await db.update(menuItems).set({ sortOrder: below.sortOrder }).where(eq(menuItems.id, item.id));
    await db.update(menuItems).set({ sortOrder: item.sortOrder }).where(eq(menuItems.id, below.id));
  } else if (direction === "in") {
    const above = siblings[index - 1];
    if (above) {
      const order = await nextSortOrder(item.location, above.id);
      await db.update(menuItems).set({ parentId: above.id, sortOrder: order }).where(eq(menuItems.id, item.id));
    }
  } else if (direction === "out" && item.parentId) {
    const parents = await db.select().from(menuItems).where(eq(menuItems.id, item.parentId)).limit(1);
    const grandParent = parents[0]?.parentId ?? null;
    const order = await nextSortOrder(item.location, grandParent);
    await db.update(menuItems).set({ parentId: grandParent, sortOrder: order }).where(eq(menuItems.id, item.id));
  }

  await audit({ user: guard, action: `menu.item_moved_${direction}`, module: "menus", recordId: id });
  SITE_PATHS.forEach((path) => revalidatePath(path));
}

/** Adds several pages/posts to a menu at once (the left-hand column in wp-admin). */
export async function addMenuItemsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("menus", "edit");
  if ("error" in guard) return fail(guard.error);

  const location = (str(formData.get("location"), 40) || "primary") as MenuLocation;
  const parentId = num(formData.get("parentId"));

  // Two ways in: ticked items ("label|||href") and a single custom link.
  const pairs: { label: string; href: string }[] = [];
  for (const raw of formData.getAll("pick")) {
    const [label, href] = String(raw).split("|||");
    if (label?.trim()) pairs.push({ label: label.trim(), href: (href || "#").trim() });
  }
  const customLabel = str(formData.get("customLabel"), 160);
  const customHref = str(formData.get("customHref"), 2000);
  if (customLabel) pairs.push({ label: customLabel, href: customHref || "#" });

  // Older callers that post parallel label[] / href[] arrays.
  const labels = formData.getAll("label").map((v) => String(v));
  const hrefs = formData.getAll("href").map((v) => String(v));
  labels.forEach((label, i) => {
    if (label?.trim()) pairs.push({ label: label.trim(), href: (hrefs[i] || "#").trim() });
  });

  if (pairs.length === 0) return fail("Tick at least one item to add, or fill in a custom link.");

  let order = await nextSortOrder(location, parentId);
  let added = 0;
  for (const pair of pairs) {
    await db.insert(menuItems).values({
      location,
      label: pair.label.slice(0, 160),
      href: pair.href.slice(0, 2000),
      parentId,
      sortOrder: order,
      enabled: true,
    });
    order += 1;
    added += 1;
  }
  await audit({ user: guard, action: "menu.items_added", module: "menus", meta: { location, count: added } });
  return ok(`${added} item${added === 1 ? "" : "s"} added to the ${location} menu.`, SITE_PATHS);
}

/** Copies the navigation the site shipped with into the database, so it can be edited. */
export async function seedMenuAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("menus", "create");
  if ("error" in guard) return fail(guard.error);
  const location = (str(formData.get("location"), 40) || "primary") as MenuLocation;
  const created = location === "footer" ? await seedFooterFromReference() : await seedMenusFromReference(location);
  await audit({ user: guard, action: "menu.seeded", module: "menus", meta: { location, created } });
  if (created === 0) return ok("This menu already has items.", SITE_PATHS);
  return ok(`${created} items imported from the current website navigation.`, SITE_PATHS);
}

/** Global navigation on/off switches and the donate button. */
export async function saveNavigationOptionsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("menus", "configure");
  if ("error" in guard) return fail(guard.error);

  const current = ((await getSettingValue("navigation")) ?? {}) as Record<string, unknown>;
  const next: Record<string, unknown> = { ...current };
  for (const key of [
    "enableHeader",
    "enableTopBar",
    "enablePrimaryMenu",
    "enableSearch",
    "enableDonateButton",
    "stickyHeader",
    "enableFooter",
    "enableFooterMenus",
    "enableMobileMenu",
    "enableBreadcrumbs",
    "enableCtaBand",
  ]) {
    next[key] = bool(formData.get(key));
  }
  next.donateLabel = str(formData.get("donateLabel"), 60) || "Donate";
  next.donateHref = str(formData.get("donateHref"), 300) || "/donation";

  await saveSetting("navigation" as SettingsKey, next as never, guard.username);
  await audit({ user: guard, action: "navigation.updated", module: "menus", meta: next });
  return ok("Navigation options saved.", SITE_PATHS);
}

async function getSettingValue(key: string): Promise<unknown> {
  const { getSettings } = await import("@/lib/admin/settings");
  const all = (await getSettings()) as unknown as Record<string, unknown>;
  return all[key];
}

/* ================================================================== *
 * Site content — every word and picture on the public website
 * ================================================================== */

/** Sets `value` at a dotted path inside a copy of `source`, leaving the rest alone. */
function setDeep(source: Record<string, unknown>, path: string, value: unknown): Record<string, unknown> {
  const keys = path.split(".").filter(Boolean);
  if (keys.length === 0) return { ...source };
  const out: Record<string, unknown> = { ...source };
  let cursor: Record<string, unknown> = out;
  keys.forEach((key, index) => {
    if (index === keys.length - 1) {
      cursor[key] = value;
      return;
    }
    const next = cursor[key];
    cursor[key] = next && typeof next === "object" && !Array.isArray(next) ? { ...(next as Record<string, unknown>) } : {};
    cursor = cursor[key] as Record<string, unknown>;
  });
  return out;
}

/** Removes a dotted path from a copy of `source`. */
function unsetDeep(source: Record<string, unknown>, path: string): Record<string, unknown> {
  const keys = path.split(".").filter(Boolean);
  if (keys.length === 0) return {};
  const out: Record<string, unknown> = { ...source };
  let cursor: Record<string, unknown> = out;
  for (let i = 0; i < keys.length - 1; i += 1) {
    const next = cursor[keys[i]];
    if (!next || typeof next !== "object") return out;
    cursor[keys[i]] = { ...(next as Record<string, unknown>) };
    cursor = cursor[keys[i]] as Record<string, unknown>;
  }
  delete cursor[keys[keys.length - 1]];
  return out;
}

export async function saveSiteContentAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("content", "edit");
  if ("error" in guard) return fail(guard.error);

  const raw = str(formData.get("payload"), 400000);
  if (!raw) return fail("Nothing was submitted.");

  let patch: unknown;
  try {
    patch = JSON.parse(raw);
  } catch {
    return fail("The editor sent something the server could not read.");
  }

  const existing = ((await getSettingValue("content")) ?? {}) as Record<string, unknown>;
  const section = str(formData.get("section"), 60) || "all";

  // `section` is a dotted path ("home.hero", "identity", "social", "pages").
  // Only that branch of the content tree is replaced, so editing the hero
  // never wipes the rest of the homepage.
  const merged =
    section === "all"
      ? { ...existing, ...(patch as Record<string, unknown>) }
      : setDeep(existing, section, patch);

  await saveSetting("content" as SettingsKey, merged as never, guard.username);
  await audit({ user: guard, action: "content.site_updated", module: "content", meta: { section } });
  return ok("Website content saved. The public site has been updated.", SITE_PATHS);
}

export async function resetSiteContentAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("content", "manage_settings");
  if ("error" in guard) return fail(guard.error);
  const section = str(formData.get("section"), 60);
  const existing = ((await getSettingValue("content")) ?? {}) as Record<string, unknown>;
  if (!section || section === "all") {
    await saveSetting("content" as SettingsKey, {} as never, guard.username);
  } else {
    await saveSetting("content" as SettingsKey, unsetDeep(existing, section) as never, guard.username);
  }
  await audit({ user: guard, action: "content.site_reset", module: "content", meta: { section: section || "all" } });
  return ok("Restored to the original wording that shipped with the site.", SITE_PATHS);
}

/* ================================================================== *
 * Design tokens — Appearance → Design
 * ================================================================== */

export async function saveDesignAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("appearance", "edit");
  if ("error" in guard) return fail(guard.error);
  const raw = str(formData.get("payload"), 60000);
  let patch: Record<string, unknown>;
  try {
    patch = JSON.parse(raw);
  } catch {
    return fail("The design editor sent something the server could not read.");
  }
  const clean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(patch)) {
    if (typeof value === "string") clean[key] = value.slice(0, key === "customCss" ? 20000 : 300);
    else if (typeof value === "boolean" || typeof value === "number") clean[key] = value;
  }
  await saveSetting("design" as SettingsKey, clean as never, guard.username);
  await audit({ user: guard, action: "appearance.design_updated", module: "appearance", meta: clean });
  return ok("Design saved. Reload the website to see the change.", SITE_PATHS);
}

export async function resetDesignAction(_prev: ActionState): Promise<ActionState> {
  const guard = await actionGuard("appearance", "configure");
  if ("error" in guard) return fail(guard.error);
  await saveSetting("design" as SettingsKey, DEFAULT_SETTINGS.design as never, guard.username);
  await audit({ user: guard, action: "appearance.design_reset", module: "appearance" });
  return ok("Design reset to the original theme.", SITE_PATHS);
}

/** SEO defaults for the whole site. */
export async function saveSeoAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("settings", "edit");
  if ("error" in guard) return fail(guard.error);
  const patch = {
    titleTemplate: str(formData.get("titleTemplate"), 200),
    defaultTitle: str(formData.get("defaultTitle"), 200),
    description: str(formData.get("description"), 500),
    keywords: str(formData.get("keywords"), 500),
    ogImage: str(formData.get("ogImage"), 2000),
    twitterHandle: str(formData.get("twitterHandle"), 60),
    googleAnalyticsId: str(formData.get("googleAnalyticsId"), 60),
    googleSiteVerification: str(formData.get("googleSiteVerification"), 200),
    allowIndexing: bool(formData.get("allowIndexing")),
    showSitemap: bool(formData.get("showSitemap")),
  };
  await saveSetting("seo" as SettingsKey, patch as never, guard.username);
  await audit({ user: guard, action: "settings.seo_updated", module: "settings" });
  return ok("Search engine settings saved.", SITE_PATHS);
}

/** Public form behaviour (contact, donation, newsletter). */
export async function saveFormsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("settings", "edit");
  if ("error" in guard) return fail(guard.error);
  const amounts = str(formData.get("donationAmounts"), 200)
    .split(",")
    .map((v) => Number(v.trim()))
    .filter((v) => Number.isFinite(v) && v > 0);
  const patch = {
    contactEnabled: bool(formData.get("contactEnabled")),
    contactRecipient: str(formData.get("contactRecipient"), 200),
    contactSuccessMessage: str(formData.get("contactSuccessMessage"), 500),
    donationEnabled: bool(formData.get("donationEnabled")),
    donationCurrency: str(formData.get("donationCurrency"), 8) || "USD",
    donationAmounts: amounts.length > 0 ? amounts : [25, 50, 100, 250, 500],
    donationSuccessMessage: str(formData.get("donationSuccessMessage"), 500),
    newsletterEnabled: bool(formData.get("newsletterEnabled")),
    newsletterSuccessMessage: str(formData.get("newsletterSuccessMessage"), 500),
    recaptchaEnabled: bool(formData.get("recaptchaEnabled")),
  };
  await saveSetting("forms" as SettingsKey, patch as never, guard.username);
  await audit({ user: guard, action: "settings.forms_updated", module: "settings" });
  return ok("Form settings saved.", SITE_PATHS);
}

/* ================================================================== *
 * WordPress-style post tools: duplicate, quick edit, trash, restore
 * ================================================================== */

export async function duplicateStoryAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("content", "create");
  if ("error" in guard) return;
  const id = num(formData.get("id"));
  if (!id) return;
  const rows = await db.select().from(stories).where(eq(stories.id, id)).limit(1);
  const source = rows[0];
  if (!source) return;

  const base = `${source.title} (Copy)`;
  let slug = `${source.slug}-copy`;
  const clash = await db.select({ id: stories.id }).from(stories).where(eq(stories.slug, slug)).limit(1);
  if (clash.length > 0) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;

  const [copy] = await db
    .insert(stories)
    .values({
      title: base,
      slug: slug || slugify(base),
      excerpt: source.excerpt,
      body: source.body,
      category: source.category,
      country: source.country,
      imageUrl: source.imageUrl,
      author: guard.fullName || guard.username,
      published: false,
    })
    .returning();

  await audit({ user: guard, action: "post.duplicated", module: "content", recordId: copy?.id, meta: { from: id } });
  revalidatePath("/admin/content");
}

export async function quickEditStoryAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("content", "edit");
  if ("error" in guard) return fail(guard.error);
  const id = num(formData.get("id"));
  if (!id) return fail("Unknown post.");

  const patch: Record<string, unknown> = { updatedAt: new Date() };
  const title = str(formData.get("title"), 200);
  if (title) patch.title = title;
  const slug = str(formData.get("slug"), 200);
  if (slug) patch.slug = slugify(slug);
  const category = str(formData.get("category"), 80);
  if (category) patch.category = category;
  const country = str(formData.get("country"), 80);
  if (country) patch.country = country;
  if (formData.get("published") !== null) patch.published = bool(formData.get("published"));
  if (formData.get("featured") !== null) patch.featured = bool(formData.get("featured"));

  await db.update(stories).set(patch).where(eq(stories.id, id));
  await audit({ user: guard, action: "post.quick_edited", module: "content", recordId: id, meta: patch });
  return ok("Post updated.", ["/admin/content", "/blogs-and-articles", "/"]);
}

/**
 * Move a post to the trash.
 *
 * Only `deleted_at` is set — the published flag is left exactly as it was, so
 * restoring a post puts it back the way it was, just like WordPress. Trashed
 * posts are excluded from every public query, so nothing appears on the site.
 */
export async function trashStorySoftAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("content", "delete");
  if ("error" in guard) return;
  const id = num(formData.get("id"));
  if (!id) return;
  await db.update(stories).set({ deletedAt: new Date() }).where(eq(stories.id, id));
  await audit({ user: guard, action: "post.trashed", module: "content", recordId: id });
  revalidatePath("/admin/content");
  revalidatePath("/blogs-and-articles");
  revalidatePath("/");
}

export async function restoreStoryAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("content", "restore");
  if ("error" in guard) return;
  const id = num(formData.get("id"));
  if (!id) return;
  await db.update(stories).set({ deletedAt: null }).where(eq(stories.id, id));
  await audit({ user: guard, action: "post.restored", module: "content", recordId: id });
  revalidatePath("/admin/content");
  revalidatePath("/blogs-and-articles");
  revalidatePath("/");
}

export async function deleteStoryForeverAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("content", "delete");
  if ("error" in guard) return;
  const id = num(formData.get("id"));
  if (!id) return;
  await db.delete(stories).where(eq(stories.id, id));
  await db.delete(revisions).where(and(eq(revisions.entityType, "story"), eq(revisions.entityId, id)));
  await audit({ user: guard, action: "post.deleted_forever", module: "content", recordId: id });
  revalidatePath("/admin/content");
}

export async function emptyTrashAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("content", "delete");
  if ("error" in guard) return;
  const scope = str(formData.get("scope"), 20);
  if (scope === "posts" || scope === "all" || !scope) await db.delete(stories).where(sql`${stories.deletedAt} is not null`);
  if (scope === "all") await db.execute(sql`delete from content_items where deleted_at is not null`);
  await audit({ user: guard, action: "trash.emptied", module: "content", meta: { scope: scope || "all" } });
  revalidatePath("/admin/content");
}

/** Bulk actions on the posts list, including trash and restore. */
export async function bulkPostsAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("content", "edit");
  if ("error" in guard) return;
  const ids = formData.getAll("selected").map((v) => Number(v)).filter((n) => Number.isFinite(n));
  const action = str(formData.get("bulkAction"), 30);
  if (ids.length === 0 || !action) return;

  if (action === "publish") {
    const publishGuard = await actionGuard("content", "publish");
    if (!("error" in publishGuard)) await db.update(stories).set({ published: true, publishedAt: new Date() }).where(inArray(stories.id, ids));
  } else if (action === "draft") {
    await db.update(stories).set({ published: false }).where(inArray(stories.id, ids));
  } else if (action === "trash") {
    const deleteGuard = await actionGuard("content", "delete");
    if (!("error" in deleteGuard)) await db.update(stories).set({ deletedAt: new Date() }).where(inArray(stories.id, ids));
  } else if (action === "restore") {
    const restoreGuard = await actionGuard("content", "restore");
    if (!("error" in restoreGuard)) await db.update(stories).set({ deletedAt: null }).where(inArray(stories.id, ids));
  } else if (action === "delete") {
    const deleteGuard = await actionGuard("content", "delete");
    if (!("error" in deleteGuard)) await db.delete(stories).where(inArray(stories.id, ids));
  } else if (action === "duplicate") {
    const createGuard = await actionGuard("content", "create");
    if (!("error" in createGuard)) {
      const rows = await db.select().from(stories).where(inArray(stories.id, ids));
      for (const source of rows) {
        await db.insert(stories).values({
          title: `${source.title} (Copy)`,
          slug: `${source.slug}-copy-${Date.now().toString(36).slice(-4)}`,
          excerpt: source.excerpt,
          body: source.body,
          category: source.category,
          country: source.country,
          imageUrl: source.imageUrl,
          author: createGuard.fullName || createGuard.username,
          published: false,
        });
      }
    }
  }

  await audit({ user: guard, action: `post.bulk_${action}`, module: "content", recordId: ids.join(","), meta: { count: ids.length } });
  revalidatePath("/admin/content");
  revalidatePath("/blogs-and-articles");
}

/* ================================================================== *
 * Media library server actions (used by the list table and bulk actions)
 * ================================================================== */

export async function deleteMediaAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("media", "delete");
  if ("error" in guard) return;
  const ids = formData.getAll("selected").map((v) => Number(v)).filter((n) => Number.isFinite(n));
  const single = num(formData.get("id"));
  if (single) ids.push(single);
  for (const id of ids) {
    await deleteMedia(id);
    await audit({ user: guard, action: "media.deleted", module: "media", recordId: id });
  }
  revalidatePath("/admin/media");
}

export async function updateMediaAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("media", "edit");
  if ("error" in guard) return fail(guard.error);
  const id = num(formData.get("id"));
  if (!id) return fail("Unknown media item.");
  const patch: Record<string, unknown> = {};
  if (formData.get("alt") !== null) patch.alt = str(formData.get("alt"), 240);
  if (formData.get("title") !== null) patch.title = str(formData.get("title"), 240);
  if (formData.get("caption") !== null) patch.caption = str(formData.get("caption"), 2000);
  if (formData.get("folder") !== null) patch.folder = str(formData.get("folder"), 60) || "uploads";
  if (Object.keys(patch).length === 0) return fail("Nothing to save.");
  await db.update(media).set(patch).where(eq(media.id, id));
  await audit({ user: guard, action: "media.updated", module: "media", recordId: id, meta: patch });
  return ok("Media details saved.", ["/admin/media"]);
}

/** Restores one revision of a post (WordPress "Revisions"). */
export async function restoreRevisionAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("content", "edit");
  if ("error" in guard) return;
  const id = num(formData.get("id"));
  if (!id) return;
  const rows = await db.select().from(revisions).where(eq(revisions.id, id)).limit(1);
  const revision = rows[0];
  if (!revision) return;
  const data = (revision.data ?? {}) as Record<string, unknown>;

  if (revision.entityType === "story") {
    const patch: Record<string, unknown> = { updatedAt: new Date() };
    if (typeof data.title === "string") patch.title = data.title;
    if (typeof data.excerpt === "string") patch.excerpt = data.excerpt;
    if (typeof data.body === "string") patch.body = data.body;
    if (typeof data.category === "string") patch.category = data.category;
    if (typeof data.country === "string") patch.country = data.country;
    if (typeof data.imageUrl === "string") patch.imageUrl = data.imageUrl;
    await db.update(stories).set(patch).where(eq(stories.id, revision.entityId));
  } else {
    await db.execute(sql`
      update content_items set
        title = coalesce(${typeof data.title === "string" ? data.title : null}, title),
        summary = coalesce(${typeof data.summary === "string" ? data.summary : null}, summary),
        body = coalesce(${typeof data.body === "string" ? data.body : null}, body),
        image_url = coalesce(${typeof data.imageUrl === "string" ? data.imageUrl : null}, image_url),
        updated_at = now()
      where id = ${revision.entityId}
    `);
  }
  await audit({ user: guard, action: "revision.restored", module: "content", recordId: id, meta: { entity: revision.entityType, entityId: revision.entityId } });
  revalidatePath("/admin/content");
}

/* ------------------------------------------------------------- site text */

/**
 * The small pieces of wording repeated across the public website — section
 * headings, empty-state messages and button labels. Blank fields fall back to
 * the wording the website shipped with.
 */
export async function saveSiteTextAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("content", "edit");
  if ("error" in guard) return fail(guard.error);

  const { SITE_TEXT_GROUPS } = await import("@/content/site-text");
  const next: Record<string, string> = {};
  for (const group of SITE_TEXT_GROUPS) {
    for (const field of group.fields) {
      const value = formData.get(String(field.key));
      if (typeof value === "string" && value.trim() !== "") next[String(field.key)] = value.trim().slice(0, 2000);
    }
  }

  await saveSetting("siteText" as SettingsKey, next as never, guard.username);
  await audit({ user: guard, action: "content.site_text_updated", module: "content", meta: { fields: Object.keys(next).length } });
  return ok("Website wording saved. The public site has been updated.", SITE_PATHS);
}

/** Puts one group (or all of them) back to the wording the site shipped with. */
export async function resetSiteTextAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("content", "edit");
  if ("error" in guard) return fail(guard.error);
  const key = str(formData.get("group"), 60);
  const existing = ((await getSettingValue("siteText")) ?? {}) as Record<string, unknown>;

  if (!key || key === "all") {
    await saveSetting("siteText" as SettingsKey, {} as never, guard.username);
  } else {
    const { SITE_TEXT_GROUPS } = await import("@/content/site-text");
    const group = SITE_TEXT_GROUPS.find((g) => g.key === key);
    const next = { ...existing };
    if (group) for (const field of group.fields) delete next[String(field.key)];
    await saveSetting("siteText" as SettingsKey, next as never, guard.username);
  }

  await audit({ user: guard, action: "content.site_text_reset", module: "content", meta: { group: key || "all" } });
  return ok("The original wording is back.", SITE_PATHS);
}
