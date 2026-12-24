import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { media, type MediaItem } from "@/db/schema";
import { actionGuard } from "@/lib/admin/auth";
import { ALLOWED_MIME, MAX_UPLOAD_BYTES, imageSize, storeFile } from "@/lib/admin/storage";

/**
 * Upload endpoint for the media library.
 *
 * A route handler rather than a server action because server actions are
 * capped at 1 MB by default, and photographs are not. Authentication and
 * permissions are checked here exactly as they are in the admin screens.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** `actionGuard` returns the user, or an object with an `error` message. */
async function guard(action: "create" | "edit" | "delete" | "view") {
  const result = await actionGuard("media", action);
  if ("error" in result) return { user: null, error: result.error };
  return { user: result, error: null as string | null };
}

function serialize(row: MediaItem) {
  return {
    id: row.id,
    url: row.url,
    filename: row.filename,
    mimeType: row.mimeType,
    size: row.size,
    width: row.width,
    height: row.height,
    alt: row.alt ?? "",
    title: row.title ?? "",
    caption: row.caption ?? "",
    folder: row.folder,
    provider: row.provider,
    uploadedByName: row.uploadedByName ?? "",
    createdAt: row.createdAt instanceof Date ? row.createdAt.toISOString() : String(row.createdAt),
  };
}

export async function POST(request: Request) {
  const auth = await guard("create");
  if (!auth.user) return NextResponse.json({ error: auth.error }, { status: 403 });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "The upload could not be read." }, { status: 400 });
  }

  const folder = String(form.get("folder") || "uploads").replace(/[^a-z0-9/_-]/gi, "").slice(0, 60) || "uploads";
  const alt = String(form.get("alt") || "").slice(0, 240);
  const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  const single = form.get("file");
  if (single instanceof File && single.size > 0) files.push(single);

  if (files.length === 0) return NextResponse.json({ error: "No file was selected." }, { status: 400 });

  const created: ReturnType<typeof serialize>[] = [];
  const errors: string[] = [];

  for (const file of files) {
    if (file.size > MAX_UPLOAD_BYTES) {
      errors.push(`${file.name} is larger than ${(MAX_UPLOAD_BYTES / 1024 / 1024).toFixed(0)} MB.`);
      continue;
    }
    if (!ALLOWED_MIME.includes(file.type)) {
      errors.push(`${file.name}: ${file.type || "unknown type"} is not an allowed file type.`);
      continue;
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const dimensions = imageSize(buffer, file.type);

    try {
      // Insert first so the fallback storage backend has a real id to serve from.
      const [row] = await db
        .insert(media)
        .values({
          url: "",
          filename: file.name.slice(0, 240),
          mimeType: file.type,
          size: file.size,
          width: dimensions.width,
          height: dimensions.height,
          alt: alt || file.name.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ").slice(0, 240),
          title: file.name.replace(/\.[a-z0-9]+$/i, "").slice(0, 240),
          folder,
          uploadedById: auth.user.id,
          uploadedByName: auth.user.fullName || auth.user.username,
        })
        .returning();
      if (!row) {
        errors.push(`${file.name}: the database refused the upload.`);
        continue;
      }

      const stored = await storeFile({ buffer, filename: file.name, mimeType: file.type, folder, mediaId: row.id });
      const [updated] = await db
        .update(media)
        .set({ url: stored.url, storageKey: stored.storageKey, provider: stored.provider })
        .where(eq(media.id, row.id))
        .returning();
      if (updated) created.push(serialize(updated));
    } catch (error) {
      console.error("media upload failed", error);
      errors.push(`${file.name}: the upload failed. ${(error as Error).message ?? ""}`.trim());
    }
  }

  if (created.length === 0) {
    return NextResponse.json({ error: errors[0] ?? "The upload failed." }, { status: 400 });
  }
  return NextResponse.json({ items: created, errors, success: `${created.length} file${created.length === 1 ? "" : "s"} uploaded.` });
}

/** Register an image that already lives somewhere else (WordPress "Insert from URL"). */
export async function PUT(request: Request) {
  const auth = await guard("create");
  if (!auth.user) return NextResponse.json({ error: auth.error }, { status: 403 });

  let body: { url?: string; title?: string; alt?: string; folder?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const url = String(body.url || "").trim();
  if (!/^https?:\/\//i.test(url) && !url.startsWith("/")) {
    return NextResponse.json({ error: "Enter a full https:// URL." }, { status: 400 });
  }

  const name = decodeURIComponent(url.split("/").pop() || "image").split("?")[0] || "image";
  const extension = (name.split(".").pop() || "").toLowerCase();
  const mimeType =
    extension === "svg"
      ? "image/svg+xml"
      : extension === "png"
        ? "image/png"
        : extension === "webp"
          ? "image/webp"
          : extension === "gif"
            ? "image/gif"
            : extension === "pdf"
              ? "application/pdf"
              : "image/jpeg";

  const [row] = await db
    .insert(media)
    .values({
      url,
      filename: name.slice(0, 240),
      mimeType,
      size: 0,
      provider: "external",
      alt: String(body.alt || "").slice(0, 240) || name.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ").slice(0, 240),
      title: String(body.title || "").slice(0, 240) || name.replace(/\.[a-z0-9]+$/i, "").slice(0, 240),
      folder: (String(body.folder || "uploads").replace(/[^a-z0-9/_-]/gi, "").slice(0, 60) || "uploads"),
      uploadedById: auth.user.id,
      uploadedByName: auth.user.fullName || auth.user.username,
    })
    .returning();

  if (!row) return NextResponse.json({ error: "The image could not be added." }, { status: 400 });
  return NextResponse.json({ items: [serialize(row)], success: "Image added from URL." });
}
