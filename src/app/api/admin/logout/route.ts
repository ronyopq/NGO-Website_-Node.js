import { NextResponse } from "next/server";
import { destroyCurrentSession } from "@/lib/admin/auth";

export const dynamic = "force-dynamic";

export async function POST() {
  await destroyCurrentSession();
  return NextResponse.json({ ok: true });
}
