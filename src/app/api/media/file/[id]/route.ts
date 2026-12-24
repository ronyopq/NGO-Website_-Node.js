import { eq } from "drizzle-orm";
import { db } from "@/db";
import { media, mediaBlobs } from "@/db/schema";

/**
 * Serves files stored by the database fallback backend.
 *
 * When Supabase Storage is configured nothing is served from here — the media
 * rows point straight at the Supabase CDN. This route exists so uploads still
 * work on a deployment with no storage credentials and no writable disk.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id: rawId } = await context.params;
  const id = Number(rawId);
  if (!Number.isFinite(id)) return new Response("Not found", { status: 404 });

  try {
    const [blob] = await db.select().from(mediaBlobs).where(eq(mediaBlobs.mediaId, id)).limit(1);
    if (!blob) return new Response("Not found", { status: 404 });
    const [item] = await db.select().from(media).where(eq(media.id, id)).limit(1);
    const bytes = Buffer.from(blob.data, "base64");
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": item?.mimeType || "application/octet-stream",
        "Content-Length": String(bytes.length),
        "Cache-Control": "public, max-age=31536000, immutable",
        "Content-Disposition": `inline; filename="${(item?.filename || `file-${id}`).replace(/["\\]/g, "")}"`,
      },
    });
  } catch (error) {
    console.error("media file route failed", error);
    return new Response("Not found", { status: 404 });
  }
}
