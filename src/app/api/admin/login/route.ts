import { NextResponse } from "next/server";
import { createSession, findUserByIdentifier, recordLoginAttempt, verifyPassword } from "@/lib/admin/auth";
import { ensureBootstrap } from "@/lib/admin/bootstrap";

export const dynamic = "force-dynamic";

/**
 * Legacy password-only entry point kept for the original partner portal UI.
 * When `identifier` is supplied it authenticates that account (used for
 * programmatic access); otherwise it signs in the seeded Super Administrator.
 */
export async function POST(request: Request) {
  try {
    await ensureBootstrap();
    const payload = (await request.json()) as { password?: string; identifier?: string };
    const password = typeof payload.password === "string" ? payload.password : "";
    const identifier = typeof payload.identifier === "string" && payload.identifier.trim() !== "" ? payload.identifier.trim() : process.env.ADMIN_USERNAME ?? "saf-admin";
    const user = await findUserByIdentifier(identifier);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      await recordLoginAttempt("legacy-portal", false);
      return NextResponse.json({ error: "Incorrect password." }, { status: 401 });
    }
    await recordLoginAttempt(user.username, true);
    await createSession(user.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("POST /api/admin/login failed", error);
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
