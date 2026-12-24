import { NextResponse } from "next/server";
import { getSettings } from "@/lib/admin/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * The optimisation limits the browser should apply before it uploads a
 * picture. Read by the media library and the media picker, so the numbers set
 * in Settings → Performance → Image uploads are the ones actually used.
 *
 * Nothing secret is exposed: it is the same information any browser could
 * infer from the files it is about to send.
 */
export async function GET() {
  try {
    const config = await getSettings();
    const uploads = config.uploads as unknown as Record<string, number | boolean>;
    return NextResponse.json({
      enabled: uploads.optimiseImages !== false,
      maxEdge: Number(uploads.maxImageEdge ?? 2000),
      quality: Math.min(100, Math.max(40, Number(uploads.imageQuality ?? 82))) / 100,
      minBytes: Math.max(0, Number(uploads.skipBelowKb ?? 180)) * 1024,
    });
  } catch {
    return NextResponse.json({ enabled: true, maxEdge: 2000, quality: 0.82, minBytes: 180 * 1024 });
  }
}
