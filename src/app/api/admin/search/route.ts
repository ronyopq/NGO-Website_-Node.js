import { NextResponse } from "next/server";
import { desc, ilike, or , and, isNull } from "drizzle-orm";
import { db } from "@/db";
import { adminUsers, contentItems, donations, messages, stories, subscribers } from "@/db/schema";
import { currentUser } from "@/lib/admin/auth";
import { can } from "@/lib/admin/rbac";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  const term = (new URL(request.url).searchParams.get("q") ?? "").trim();
  if (term.length < 2) return NextResponse.json({ results: [] });
  const like = `%${term}%`;
  const results: { label: string; module: string; href: string }[] = [];

  if (can(user.permissions, "content", "view")) {
    const [posts, items] = await Promise.all([
      db
        .select()
        .from(stories)
        .where(and(or(ilike(stories.title, like), ilike(stories.excerpt, like)), isNull(stories.deletedAt)))
        .orderBy(desc(stories.publishedAt))
        .limit(5),
      db.select().from(contentItems).where(or(ilike(contentItems.title, like), ilike(contentItems.summary, like))).limit(5),
    ]);
    posts.forEach((post) => results.push({ label: post.title, module: "Blog post", href: `/admin/content?type=story&edit=${post.id}` }));
    items.forEach((item) => results.push({ label: item.title, module: item.type, href: `/admin/content?type=${item.type}&edit=${item.id}` }));
  }

  if (can(user.permissions, "users", "view")) {
    const rows = await db.select().from(adminUsers).where(or(ilike(adminUsers.fullName, like), ilike(adminUsers.email, like), ilike(adminUsers.username, like))).limit(5);
    rows.forEach((row) => results.push({ label: `${row.fullName} (${row.username})`, module: "User", href: `/admin/users?edit=${row.id}` }));
  }

  if (can(user.permissions, "analytics", "view")) {
    const [donorRows, subscriberRows] = await Promise.all([
      db.select().from(donations).where(or(ilike(donations.donorName, like), ilike(donations.email, like))).limit(5),
      db.select().from(subscribers).where(ilike(subscribers.email, like)).limit(3),
    ]);
    donorRows.forEach((row) => results.push({ label: `${row.donorName} — ${row.amount} ${row.currency}`, module: "Donation", href: "/admin/analytics?tab=donations" }));
    subscriberRows.forEach((row) => results.push({ label: row.email, module: "Subscriber", href: "/admin/import-export" }));
  }

  if (can(user.permissions, "content", "view")) {
    const enquiryRows = await db.select().from(messages).where(or(ilike(messages.name, like), ilike(messages.subject, like), ilike(messages.email, like))).limit(5);
    enquiryRows.forEach((row) => results.push({ label: `${row.subject} — ${row.name}`, module: "Message", href: "/admin/content?tab=messages" }));
  }

  if (can(user.permissions, "settings", "manage_settings")) {
    [
      { label: "Website identity", href: "/admin/website" },
      { label: "Theme & layout", href: "/admin/appearance" },
      { label: "Backups & restore", href: "/admin/backups" },
      { label: "Security dashboard", href: "/admin/security" },
      { label: "System health", href: "/admin/system" },
      { label: "Roles & permissions", href: "/admin/roles" },
    ]
      .filter((entry) => entry.label.toLowerCase().includes(term.toLowerCase()))
      .forEach((entry) => results.push({ ...entry, module: "Settings" }));
  }

  return NextResponse.json({ results: results.slice(0, 25) });
}
