import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { pageViews, visitEvents } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { path?: string; referrer?: string; device?: string; visitorId?: string };
    const path = (body.path ?? "").slice(0, 240);
    if (!path || path.startsWith("/admin")) return NextResponse.json({ ok: true });

    const country = request.headers.get("x-vercel-ip-country") ?? request.headers.get("cf-ipcountry") ?? null;
    await db.insert(visitEvents).values({
      path,
      visitorId: (body.visitorId ?? "").slice(0, 64) || null,
      referrerHost: (body.referrer ?? "").slice(0, 160) || null,
      device: (body.device ?? "desktop").slice(0, 20),
      country,
    });
    await db
      .insert(pageViews)
      .values({ path, views: 1 })
      .onConflictDoUpdate({ target: pageViews.path, set: { views: sql`${pageViews.views} + 1`, updatedAt: new Date() } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
