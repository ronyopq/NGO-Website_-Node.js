import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { adminUsers, auditLogs, contentItems, departments, donations, messages, stories, subscribers } from "@/db/schema";
import { currentUser } from "@/lib/admin/auth";
import { can } from "@/lib/admin/rbac";
import { getSettings } from "@/lib/admin/settings";
import { toCsv } from "@/lib/admin/analytics";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  const kind = new URL(request.url).searchParams.get("kind") ?? "";
  const format = new URL(request.url).searchParams.get("format") ?? "csv";

  const json = (payload: unknown, name: string) =>
    new NextResponse(JSON.stringify(payload, null, 2), {
      headers: { "Content-Type": "application/json", "Content-Disposition": `attachment; filename="${name}"` },
    });
  const csv = (rows: Record<string, unknown>[], name: string) =>
    new NextResponse(toCsv(rows), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${name}"` } });

  if (kind === "content") {
    if (!can(user.permissions, "content", "export")) return NextResponse.json({ error: "Permission denied" }, { status: 403 });
    const rows = await db.select().from(contentItems).orderBy(desc(contentItems.createdAt));
    return format === "json" ? json(rows, "content.json") : csv(rows as unknown as Record<string, unknown>[], "content.csv");
  }
  if (kind === "stories") {
    if (!can(user.permissions, "content", "export")) return NextResponse.json({ error: "Permission denied" }, { status: 403 });
    const rows = await db.select().from(stories).orderBy(desc(stories.publishedAt));
    return format === "json" ? json(rows, "stories.json") : csv(rows as unknown as Record<string, unknown>[], "stories.csv");
  }
  if (kind === "donations") {
    if (!can(user.permissions, "analytics", "export")) return NextResponse.json({ error: "Permission denied" }, { status: 403 });
    const rows = await db.select().from(donations).orderBy(desc(donations.createdAt));
    return csv(rows as unknown as Record<string, unknown>[], "donations.csv");
  }
  if (kind === "messages") {
    if (!can(user.permissions, "content", "export")) return NextResponse.json({ error: "Permission denied" }, { status: 403 });
    const rows = await db.select().from(messages).orderBy(desc(messages.createdAt));
    return csv(rows as unknown as Record<string, unknown>[], "messages.csv");
  }
  if (kind === "subscribers") {
    if (!can(user.permissions, "privacy", "export")) return NextResponse.json({ error: "Permission denied" }, { status: 403 });
    const rows = await db.select().from(subscribers).orderBy(desc(subscribers.createdAt));
    return csv(rows as unknown as Record<string, unknown>[], "subscribers.csv");
  }
  if (kind === "users") {
    if (!can(user.permissions, "users", "export")) return NextResponse.json({ error: "Permission denied" }, { status: 403 });
    const rows = await db
      .select({ id: adminUsers.id, fullName: adminUsers.fullName, username: adminUsers.username, email: adminUsers.email, status: adminUsers.status, jobTitle: adminUsers.jobTitle, lastLoginAt: adminUsers.lastLoginAt })
      .from(adminUsers);
    return csv(rows as unknown as Record<string, unknown>[], "users.csv");
  }
  if (kind === "audit") {
    if (!can(user.permissions, "audit", "export")) return NextResponse.json({ error: "Permission denied" }, { status: 403 });
    const rows = await db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(5000);
    return csv(rows as unknown as Record<string, unknown>[], "audit-log.csv");
  }
  if (kind === "settings") {
    if (!can(user.permissions, "settings", "export")) return NextResponse.json({ error: "Permission denied" }, { status: 403 });
    const config = await getSettings();
    return json({ exportedAt: new Date().toISOString(), settings: config }, "settings.json");
  }
  if (kind === "departments") {
    if (!can(user.permissions, "users", "view")) return NextResponse.json({ error: "Permission denied" }, { status: 403 });
    const rows = await db.select().from(departments);
    return csv(rows as unknown as Record<string, unknown>[], "departments.csv");
  }
  return NextResponse.json({ error: "Unknown export kind" }, { status: 400 });
}
