import { NextResponse } from "next/server";
import { actionGuard } from "@/lib/admin/auth";
import { listMedia } from "@/lib/admin/media";

/** Lightweight JSON list of images for the "Choose from library" pickers. */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const guard = await actionGuard("media", "view");
  if ("error" in guard) return NextResponse.json({ error: guard.error }, { status: 403 });

  const url = new URL(request.url);
  const search = url.searchParams.get("q") ?? "";
  const imagesOnly = url.searchParams.get("kind") !== "all";

  const result = await listMedia({ search, kind: imagesOnly ? "image" : "all", perPage: 60, page: 1 });
  return NextResponse.json({
    items: result.rows.map((row) => ({
      id: row.id,
      url: row.url,
      filename: row.filename,
      alt: row.alt ?? "",
      title: row.title ?? "",
      mimeType: row.mimeType,
    })),
    total: result.total,
  });
}
