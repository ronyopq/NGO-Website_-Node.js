import type { Metadata } from "next";
import type { ReactNode } from "react";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { notifications, userPrefs } from "@/db/schema";
import { currentUser } from "@/lib/admin/auth";
import { ensureBootstrap } from "@/lib/admin/bootstrap";
import { AdminShell, type ShellNotice } from "@/components/admin/shell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Admin Control Centre", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await ensureBootstrap();
  const user = await currentUser();
  if (!user) return <>{children}</>;

  const [rows, unread, prefs] = await Promise.all([
    db
      .select()
      .from(notifications)
      .where(sql`(${notifications.userId} = ${user.id} or ${notifications.userId} is null) and (${notifications.roleSlug} is null or ${notifications.roleSlug} = ${user.roleSlug})`)
      .orderBy(desc(notifications.createdAt))
      .limit(12),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(notifications)
      .where(sql`(${notifications.userId} = ${user.id} or ${notifications.userId} is null) and (${notifications.roleSlug} is null or ${notifications.roleSlug} = ${user.roleSlug}) and ${notifications.read} = false`),
    db.select().from(userPrefs).where(eq(userPrefs.userId, user.id)).limit(1),
  ]);

  const notices: ShellNotice[] = rows.map((row) => ({
    id: row.id,
    title: row.title,
    body: row.body,
    href: row.href,
    read: row.read,
    type: row.type,
    createdAt: new Date(row.createdAt).toISOString().slice(0, 16).replace("T", " "),
  }));

  return (
    <AdminShell
      user={{
        fullName: user.fullName,
        username: user.username,
        roleName: user.roleName,
        email: user.email,
        theme: prefs[0]?.theme ?? "light",
      }}
      notices={notices}
      unread={unread[0]?.count ?? 0}
      searchUrl="/api/admin/search"
    >
      {children}
    </AdminShell>
  );
}
