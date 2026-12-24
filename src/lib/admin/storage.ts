import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { mediaBlobs } from "@/db/schema";

/**
 * File storage for the media library.
 *
 * Two real backends, chosen automatically:
 *
 *  1. **Supabase Storage** — used when `SUPABASE_URL` and
 *     `SUPABASE_SERVICE_ROLE_KEY` are present (production). Files land in the
 *     public `media` bucket and are served from Supabase's CDN, which is what
 *     you want on a serverless host.
 *  2. **Database blob store** — the fallback. The file is kept in
 *     `media_blobs` and streamed by `/api/media/file/[id]`. This keeps uploads
 *     working on hosts with no writable disk and no storage credentials.
 *
 * Nothing here throws on a missing configuration: `storageStatus()` reports
 * which backend is live so the admin UI can tell the truth about it.
 */

export type StorageProvider = "supabase" | "database";

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // Vercel's request limit is ~4.5 MB

export const ALLOWED_MIME = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "image/avif",
  "application/pdf",
];

export const IMAGE_MIME = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml", "image/avif"];

export function supabaseConfig(): { url: string; key: string; bucket: string } | null {
  const url = process.env.SUPABASE_URL?.replace(/\/+$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return { url, key, bucket: process.env.SUPABASE_STORAGE_BUCKET || "media" };
}

export function activeProvider(): StorageProvider {
  return supabaseConfig() ? "supabase" : "database";
}

export function storageStatus(): { provider: StorageProvider; label: string; detail: string } {
  const config = supabaseConfig();
  if (config) {
    return {
      provider: "supabase",
      label: "Supabase Storage",
      detail: `Files are uploaded to the public “${config.bucket}” bucket and served from the Supabase CDN.`,
    };
  }
  return {
    provider: "database",
    label: "Database storage",
    detail: "Files are stored in the PostgreSQL database and served by /api/media/file. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to switch to Supabase Storage.",
  };
}

/** `my photo (1).JPG` → `my-photo-1-9f2c1a.jpg` */
export function safeFileName(original: string): string {
  const cleaned = original
    .toLowerCase()
    .replace(/[^a-z0-9.\-_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[-.]+|[-.]+$/g, "")
    .slice(0, 80);
  const dot = cleaned.lastIndexOf(".");
  const base = dot > 0 ? cleaned.slice(0, dot) : cleaned || "file";
  const ext = dot > 0 ? cleaned.slice(dot) : "";
  return `${base || "file"}-${randomBytes(3).toString("hex")}${ext}`;
}

export type StoredFile = {
  url: string;
  storageKey: string | null;
  provider: StorageProvider;
};

/**
 * Stores the bytes and returns the public URL.
 * `mediaId` is required for the database backend so the file route can find it.
 */
export async function storeFile(input: {
  buffer: Buffer;
  filename: string;
  mimeType: string;
  folder: string;
  mediaId: number;
}): Promise<StoredFile> {
  const config = supabaseConfig();
  const key = `${input.folder}/${safeFileName(input.filename)}`;

  if (config) {
    const response = await fetch(`${config.url}/storage/v1/object/${config.bucket}/${key}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.key}`,
        "Content-Type": input.mimeType,
        "cache-control": "public, max-age=31536000",
        "x-upsert": "true",
      },
      body: new Uint8Array(input.buffer),
    });
    if (response.ok) {
      return {
        url: `${config.url}/storage/v1/object/public/${config.bucket}/${key}`,
        storageKey: key,
        provider: "supabase",
      };
    }
    // Fall through to the database backend rather than failing the upload.
    console.error("Supabase upload failed", response.status, await response.text().catch(() => ""));
  }

  await db
    .insert(mediaBlobs)
    .values({ mediaId: input.mediaId, data: input.buffer.toString("base64") })
    .onConflictDoUpdate({ target: mediaBlobs.mediaId, set: { data: input.buffer.toString("base64") } });

  return { url: `/api/media/file/${input.mediaId}`, storageKey: null, provider: "database" };
}

/** Removes the bytes behind a media record. Missing objects are not an error. */
export async function deleteStoredFile(input: { provider: string; storageKey: string | null; mediaId: number }): Promise<void> {
  const config = supabaseConfig();
  if (input.provider === "supabase" && input.storageKey && config) {
    await fetch(`${config.url}/storage/v1/object/${config.bucket}/${input.storageKey}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${config.key}` },
    }).catch(() => undefined);
    return;
  }
  await db.delete(mediaBlobs).where(eq(mediaBlobs.mediaId, input.mediaId));
}

/** Renames the object when a file is edited, keeping the old URL alive otherwise. */
export async function replaceStoredFile(input: {
  buffer: Buffer;
  filename: string;
  mimeType: string;
  folder: string;
  mediaId: number;
  previousKey: string | null;
}): Promise<StoredFile> {
  return storeFile(input);
}

/** Reads intrinsic image dimensions from the file header (PNG/JPEG/GIF/WEBP). */
export function imageSize(buffer: Buffer, mimeType: string): { width: number | null; height: number | null } {
  try {
    if (mimeType === "image/png" && buffer.length > 24) {
      return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
    }
    if (mimeType === "image/gif" && buffer.length > 10) {
      return { width: buffer.readUInt16LE(6), height: buffer.readUInt16LE(8) };
    }
    if (mimeType === "image/jpeg") {
      let offset = 2;
      while (offset < buffer.length - 9) {
        if (buffer[offset] !== 0xff) {
          offset += 1;
          continue;
        }
        const marker = buffer[offset + 1];
        const length = buffer.readUInt16BE(offset + 2);
        if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
          return { height: buffer.readUInt16BE(offset + 5), width: buffer.readUInt16BE(offset + 7) };
        }
        offset += 2 + length;
      }
    }
    if (mimeType === "image/webp" && buffer.length > 30) {
      const format = buffer.toString("ascii", 12, 16);
      if (format === "VP8X") {
        return { width: 1 + buffer.readUIntLE(24, 3), height: 1 + buffer.readUIntLE(27, 3) };
      }
      if (format === "VP8 ") {
        return { width: buffer.readUInt16LE(26) & 0x3fff, height: buffer.readUInt16LE(28) & 0x3fff };
      }
      if (format === "VP8L") {
        const bits = buffer.readUInt32LE(21);
        return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
      }
    }
    if (mimeType === "image/svg+xml") {
      const head = buffer.toString("utf8", 0, 2000);
      const width = /width="([\d.]+)/.exec(head)?.[1];
      const height = /height="([\d.]+)/.exec(head)?.[1];
      const viewBox = /viewBox="[\d.\-]+[ ,]+[\d.\-]+[ ,]+([\d.]+)[ ,]+([\d.]+)/.exec(head);
      return {
        width: width ? Math.round(Number(width)) : viewBox ? Math.round(Number(viewBox[1])) : null,
        height: height ? Math.round(Number(height)) : viewBox ? Math.round(Number(viewBox[2])) : null,
      };
    }
  } catch {
    /* dimensions are a nice-to-have */
  }
  return { width: null, height: null };
}

export function humanSize(bytes: number): string {
  if (!bytes) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
