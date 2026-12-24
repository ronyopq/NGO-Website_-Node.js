"use server";

import { revalidatePath } from "next/cache";
import { actionGuard, audit } from "@/lib/admin/auth";
import { DEFAULT_SITE_CONTENT } from "@/lib/site-content";
import { getSetting, saveSetting, type SettingsKey } from "@/lib/admin/settings";
import { getPageOverride, shippedPageBody } from "@/lib/admin/pages";

export type ActionState = { error?: string; success?: string };

const str = (v: FormDataEntryValue | null, max = 20000) => (typeof v === "string" ? v.trim().slice(0, max) : "");

type PageRecord = Record<string, { title?: string; image?: string; intro?: string; html?: string; ctaEnabled?: boolean }>;

async function readPages(): Promise<{ root: Record<string, unknown>; pages: PageRecord }> {
  const stored = ((await getSetting("content" as SettingsKey)) ?? {}) as Record<string, unknown>;
  const pages = ((stored.pages ?? {}) as PageRecord) ?? {};
  return { root: stored, pages };
}

async function writePages(root: Record<string, unknown>, pages: PageRecord, username: string): Promise<void> {
  const next = { ...root, pages } as unknown as typeof DEFAULT_SITE_CONTENT;
  await saveSetting("content" as SettingsKey, next as never, username);
}

function revalidate(path: string) {
  revalidatePath("/admin/pages");
  revalidatePath("/admin/site-content");
  revalidatePath(path);
}

/** Save the banner and the body of one public page. */
export async function savePageAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const guard = await actionGuard("content", "edit");
  if ("error" in guard) return { error: guard.error };

  const path = str(formData.get("path"), 200);
  if (!path || !path.startsWith("/")) return { error: "Unknown page." };

  const title = str(formData.get("title"), 220);
  const image = str(formData.get("image"), 2000);
  const intro = str(formData.get("intro"), 400);
  const html = str(formData.get("html"), 400000);
  const ctaEnabled = formData.get("ctaEnabled") === "on";

  const previous = await getPageOverride(path);
  const patch: PageRecord[string] = { ...previous };

  if (title) patch.title = title;
  else delete patch.title;
  if (image) patch.image = image;
  else delete patch.image;
  if (intro) patch.intro = intro;
  else delete patch.intro;

  // Only store the body when it really differs from the shipped copy, so a page
  // that was opened but not edited keeps following the original.
  const shipped = shippedPageBody(path);
  if (html && html.trim() && html.trim() !== shipped.trim()) patch.html = html;
  else delete patch.html;

  if (ctaEnabled) delete patch.ctaEnabled;
  else patch.ctaEnabled = false;

  const { root, pages } = await readPages();
  const nextPages: PageRecord = { ...pages };
  if (Object.keys(patch).length === 0) delete nextPages[path];
  else nextPages[path] = patch;
  await writePages(root, nextPages, guard.username);

  await audit({ user: guard, action: "page.saved", module: "content", recordId: path, meta: { bodyEdited: Boolean(patch.html) } });
  revalidate(path);
  return {
    success: patch.html
      ? "Saved — the website now shows your version of this page."
      : "Saved — the banner settings are live and the page body still follows the original.",
  };
}

/** Put a page back to the copy that ships with the site. */
export async function resetPageAction(formData: FormData): Promise<void> {
  const guard = await actionGuard("content", "edit");
  if ("error" in guard) return;
  const path = str(formData.get("path"), 200);
  if (!path.startsWith("/")) return;

  const { root, pages } = await readPages();
  const nextPages: PageRecord = { ...pages };
  delete nextPages[path];
  await writePages(root, nextPages, guard.username);

  await audit({ user: guard, action: "page.reset", module: "content", recordId: path });
  revalidate(path);
}
