import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { media } from "@/db/schema";
import { actionGuard, audit } from "@/lib/admin/auth";
import { deleteMedia, findMediaUsage, getMedia } from "@/lib/admin/media";
import { ALLOWED_MIME, MAX_UPLOAD_BYTES, imageSize, replaceStoredFile } from "@/lib/admin/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function guard(action: "edit" | "delete" | "view") {
  const result = await actionGuard("media", action);
  if ("error" in result) return { user: null, error: result.error };
  return { user: result, error: null as string | null };
}

/** Edit the metadata of one media item (alt text, title, caption, folder). */
export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const auth = await guard("edit");
  if (!auth.user) return NextResponse.json({ error: auth.error }, { status: 403 });

  const { id: rawId } = await context.params;
  const id = Number(rawId);
  if (!Number.isFinite(id)) return NextResponse.json({ error: "Unknown media item." }, { status: 400 });

  const item = await getMedia(id);
  if (!item) return NextResponse.json({ error: "That file no longer exists." }, { status: 404 });

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const patch: Record<string, unknown> = {};
  if (typeof body.alt === "string") patch.alt = body.alt.slice(0, 240);
  if (typeof body.title === "string") patch.title = body.title.slice(0, 240);
  if (typeof body.caption === "string") patch.caption = body.caption.slice(0, 2000);
  if (typeof body.folder === "string") patch.folder = body.folder.replace(/[^a-z0-9/_-]/gi, "").slice(0, 60) || "uploads";
  if (typeof body.filename === "string" && body.filename.trim()) patch.filename = body.filename.trim().slice(0, 240);
  if (typeof body.url === "string" && body.url.trim()) patch.url = body.url.trim();

  if (Object.keys(patch).length === 0) return NextResponse.json({ error: "Nothing to update." }, { status: 400 });

  const [row] = await db.update(media).set(patch).where(eq(media.id, id)).returning();
  await audit({ user: auth.user, action: "media.updated", module: "media", recordId: id, meta: patch });
  return NextResponse.json({ item: row, success: "Media details saved." });
}

/** Replace the file behind an existing media item, keeping the same URL. */
export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  const auth = await guard("edit");
  if (!auth.user) return NextResponse.json({ error: auth.error }, { status: 403 });

  const { id: rawId } = await context.params;
  const id = Number(rawId);
  const item = await getMedia(id);
  if (!item) return NextResponse.json({ error: "That file no longer exists." }, { status: 404 });

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return NextResponse.json({ error: "Choose a replacement file." }, { status: 400 });
  if (file.size > MAX_UPLOAD_BYTES) return NextResponse.json({ error: "The replacement file is too large." }, { status: 400 });
  if (!ALLOWED_MIME.includes(file.type)) return NextResponse.json({ error: `${file.type} is not an allowed file type.` }, { status: 400 });

  const buffer = Buffer.from(await file.arrayBuffer());
  const dimensions = imageSize(buffer, file.type);
  const stored = await replaceStoredFile({
    buffer,
    filename: file.name,
    mimeType: file.type,
    folder: item.folder,
    mediaId: item.id,
    previousKey: item.storageKey,
  });

  const [row] = await db
    .update(media)
    .set({
      url: stored.url,
      storageKey: stored.storageKey,
      provider: stored.provider,
      mimeType: file.type,
      size: file.size,
      width: dimensions.width,
      height: dimensions.height,
      filename: file.name.slice(0, 240),
    })
    .where(eq(media.id, id))
    .returning();

  await audit({ user: auth.user, action: "media.replaced", module: "media", recordId: id });
  return NextResponse.json({ item: row, success: "File replaced." });
}

/** Delete one media item, its bytes included. */
export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const auth = await guard("delete");
  if (!auth.user) return NextResponse.json({ error: auth.error }, { status: 403 });

  const { id: rawId } = await context.params;
  const id = Number(rawId);
  if (!Number.isFinite(id)) return NextResponse.json({ error: "Unknown media item." }, { status: 400 });

  const item = await getMedia(id);
  if (!item) return NextResponse.json({ error: "That file no longer exists." }, { status: 404 });

  const url = new URL(request.url);
  const force = url.searchParams.get("force") === "1";
  const usage = await findMediaUsage(item.url);
  if (usage.length > 0 && !force) {
    return NextResponse.json(
      { error: `This file is used in ${usage.length} place${usage.length === 1 ? "" : "s"}. Delete anyway?`, usage, needsConfirm: true },
      { status: 409 },
    );
  }

  await deleteMedia(id);
  await audit({ user: auth.user, action: "media.deleted", module: "media", recordId: id, meta: { filename: item.filename, url: item.url } });
  return NextResponse.json({ success: `“${item.filename}” deleted.` });
}

/** Where a file is currently used. */
export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const auth = await guard("view");
  if (!auth.user) return NextResponse.json({ error: auth.error }, { status: 403 });
  const { id: rawId } = await context.params;
  const id = Number(rawId);
  const item = await getMedia(id);
  if (!item) return NextResponse.json({ error: "That file no longer exists." }, { status: 404 });
  return NextResponse.json({ usage: await findMediaUsage(item.url) });
}
