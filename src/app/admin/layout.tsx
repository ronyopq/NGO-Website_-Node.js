import type { Metadata } from "next";
import type { ReactNode } from "react";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { messages, notifications, userPrefs, workflowItems } from "@/db/schema";
import { currentUser } from "@/lib/admin/auth";
import { ensureBootstrap } from "@/lib/admin/bootstrap";
import { ensureSiteMaterialised } from "@/lib/admin/materialise";
import { buildAdminMenu, buildQuickNew } from "@/lib/admin/menu";
import { can } from "@/lib/admin/rbac";
import { getSetting } from "@/lib/admin/settings";
import { AdminShell, type ShellNotice } from "@/components/admin/shell";
import "./wp-admin.css";
import "./wp-mobile.css";
import "./wp-refine.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "Dashboard ‹ SUSAG Foundation",
    template: "%s ‹ SUSAG Foundation",
  },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  // Both run once per database and share a promise, so they cost nothing after
  // the first request — and they guarantee the admin is never empty while the
  // public website is showing content.
  await Promise.all([ensureBootstrap(), ensureSiteMaterialised()]);
  const user = await currentUser();
  if (!user) return <>{children}</>;

  const mayApprove = can(user.permissions, "approvals", "view");
  const mayReadContent = can(user.permissions, "content", "view");

  const [rows, unread, prefs, pendingApprovals, unreadMessages, identity] = await Promise.all([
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
    mayApprove
      ? db.select({ count: sql<number>`count(*)::int` }).from(workflowItems).where(eq(workflowItems.status, "submitted"))
      : Promise.resolve([] as { count: number }[]),
    mayReadContent
      ? db.select({ count: sql<number>`count(*)::int` }).from(messages).where(eq(messages.handled, false))
      : Promise.resolve([] as { count: number }[]),
    getSetting("identity"),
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

  const menu = buildAdminMenu(user.permissions, {
    approvals: pendingApprovals[0]?.count ?? 0,
    messages: unreadMessages[0]?.count ?? 0,
  });

  const quickNew = buildQuickNew(user.permissions);
  const siteName = identity?.siteName ?? "SUSAG Foundation";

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
      menu={menu}
      quickNew={quickNew}
      siteName={siteName}
      siteUrl="/"
    >
      {children}
    </AdminShell>
  );
}
