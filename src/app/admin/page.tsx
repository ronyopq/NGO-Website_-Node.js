import Link from "next/link";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { adminSessions, adminUsers, auditLogs, backups, contentItems, donations, loginAttempts, messages, stories, subscribers, userPrefs, workflowItems } from "@/db/schema";
import { requirePerm } from "@/lib/admin/auth";
import { getSystemHealth } from "@/lib/admin/system";
import { getSettings } from "@/lib/admin/settings";
import { applyScheduledPublishing } from "@/lib/admin/content";
import { refreshScheduledWorkAction } from "@/app/admin/actions";
import { Alert, Badge, Card, PageHeader, Stat, Table, Td, btnPrimary, dt } from "@/components/admin/kit";

export const dynamic = "force-dynamic";

const WIDGETS = [
  { key: "website", label: "Website overview" },
  { key: "activity", label: "User activity" },
  { key: "system", label: "System status" },
  { key: "quick", label: "Quick actions" },
  { key: "content", label: "Recently updated content" },
  { key: "audit", label: "Recent administrative actions" },
];

export default async function DashboardPage() {
  const user = await requirePerm("dashboard", "view");
  const health = await getSystemHealth();
  const config = await getSettings();
  const prefs = await db.select().from(userPrefs).where(eq(userPrefs.userId, user.id)).limit(1);
  const enabled = (prefs[0]?.widgets as string[] | undefined) ?? WIDGETS.map((w) => w.key);
  const ordered = enabled.filter((key) => WIDGETS.some((w) => w.key === key));
  WIDGETS.forEach((w) => { if (!ordered.includes(w.key)) ordered.push(w.key); });
  const published = await applyScheduledPublishing({ id: user.id, username: user.username });

  const [totals, pendingMessages, pendingApprovals, lastBackup, recentAudit, recentLogins, activeSessions, activeUsers, recentContent] =
    await Promise.all([
      db.execute<{ stories: string; drafts: string; items: string; donations: string; donation_total: string; messages: string; subscribers: string; users: string }>(sql`
        select
          (select count(*) from stories where published = true)::text as stories,
          (select count(*) from stories where published = false)::text as drafts,
          (select count(*) from content_items where deleted_at is null)::text as items,
          (select count(*) from donations)::text as donations,
          (select coalesce(sum(amount), 0) from donations)::text as donation_total,
          (select count(*) from messages)::text as messages,
          (select count(*) from subscribers)::text as subscribers,
          (select count(*) from admin_users)::text as users
      `),
      db.select({ count: sql<number>`count(*)::int` }).from(messages).where(eq(messages.handled, false)),
      db.select({ count: sql<number>`count(*)::int` }).from(workflowItems).where(sql`status in ('submitted','under_review','changes_requested')`),
      db.select().from(backups).orderBy(desc(backups.createdAt)).limit(1),
      db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(8),
      db.select().from(loginAttempts).orderBy(desc(loginAttempts.createdAt)).limit(6),
      db.select({ count: sql<number>`count(*)::int` }).from(adminSessions).where(sql`revoked_at is null and expires_at > now()`),
      db.select({ count: sql<number>`count(*)::int` }).from(adminUsers).where(eq(adminUsers.status, "active")),
      db.select().from(stories).orderBy(desc(stories.createdAt)).limit(5),
    ]);

  const t = totals.rows[0];
  const widgets: Record<string, React.ReactNode> = {
    website: (
      <Card title="Website overview" description="Live counts from the production database.">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Published posts" value={t?.stories ?? "0"} href="/admin/content?type=story" />
          <Stat label="Draft posts" value={t?.drafts ?? "0"} href="/admin/content?type=story" />
          <Stat label="Content records" value={t?.items ?? "0"} hint="Projects, team, partners, FAQ…" href="/admin/content" />
          <Stat label="Team members" value={t?.items ?? "0"} hint="Structured content records" href="/admin/content?type=team" />
          <Stat label="Subscribers" value={t?.subscribers ?? "0"} href="/admin/import-export" />
          <Stat label="Donations" value={t?.donations ?? "0"} hint={`CHF ${Number(t?.donation_total ?? 0).toLocaleString("en-CH")} pledged`} href="/admin/analytics?tab=donations" />
          <Stat label="Contact messages" value={t?.messages ?? "0"} href="/admin/content?tab=messages" />
          <Stat label="Pending messages" value={pendingMessages[0]?.count ?? 0} tone={(pendingMessages[0]?.count ?? 0) > 0 ? "warn" : "good"} href="/admin/content?tab=messages" />
        </div>
      </Card>
    ),
    activity: (
      <Card title="User activity" description="Sessions, accounts and approval queue.">
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat label="Active administrators" value={activeUsers[0]?.count ?? 0} href="/admin/users" />
          <Stat label="Live sessions" value={activeSessions[0]?.count ?? 0} tone="good" href="/admin/security" />
          <Stat label="Pending approvals" value={(pendingApprovals[0]?.count ?? 0) + published} tone={(pendingApprovals[0]?.count ?? 0) > 0 ? "warn" : "good"} href="/admin/approvals" />
        </div>
        <Table head={["When", "Account", "Result", "IP"]} empty={recentLogins.length === 0}>
          {recentLogins.map((row) => (
            <tr key={row.id}>
              <Td>{dt(row.createdAt)}</Td>
              <Td>{row.username}</Td>
              <Td><Badge tone={row.success ? "good" : "bad"}>{row.success ? "success" : "failed"}</Badge></Td>
              <Td>{row.ip ?? "—"}</Td>
            </tr>
          ))}
        </Table>
      </Card>
    ),
    system: (
      <Card title="System status" description="Runtime, database and protection state.">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Database" value={health.database.size} hint={health.database.version} href="/admin/system" />
          <Stat label="Runtime" value={`Node ${health.runtime.node}`} hint={`Up ${health.runtime.uptimeHours} h`} href="/admin/system" />
          <Stat label="Memory in use" value={health.runtime.memoryRss} hint={`Heap ${health.runtime.memoryHeapUsed}`} href="/admin/system" />
          <Stat label="Backups on disk" value={health.disk.backups} hint={lastBackup[0] ? `Last: ${dt(lastBackup[0].createdAt)}` : "No backups yet"} tone={lastBackup[0] ? "good" : "warn"} href="/admin/backups" />
        </div>
        <ul className="mt-4 space-y-2 text-sm">
          {health.healthChecks.map((check) => (
            <li key={check.label} className="flex items-center justify-between gap-3 border-b border-brand-50 pb-2 last:border-0 dark:border-slate-800">
              <span className="text-brand-700 dark:text-slate-300">{check.label}</span>
              <span className="flex items-center gap-2 text-xs text-brand-500 dark:text-slate-500">
                {check.detail}
                <Badge tone={check.status === "ok" ? "good" : check.status === "warning" ? "warn" : "bad"}>{check.status}</Badge>
              </span>
            </li>
          ))}
        </ul>
      </Card>
    ),
    quick: (
      <Card title="Quick actions" description="Shortcuts restricted by your permissions.">
        <div className="grid gap-2 sm:grid-cols-2">
          {[
            { href: "/admin/content?type=story&new=1", label: "Create new post" },
            { href: "/admin/content?type=project&new=1", label: "Add project" },
            { href: "/admin/content?type=team&new=1", label: "Add team member" },
            { href: "/admin/website", label: "Manage website identity" },
            { href: "/admin/backups", label: "Create a backup" },
            { href: "/", label: "View website" },
          ].map((action) => (
            <Link key={action.href} href={action.href} className="rounded-lg border border-brand-200 px-3 py-2.5 text-sm font-semibold text-brand-800 transition hover:border-brand-500 hover:bg-brand-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">
              {action.label}
            </Link>
          ))}
        </div>
        <form action={refreshScheduledWorkAction} className="mt-3">
          <button type="submit" className={btnPrimary}>Run scheduled tasks now</button>
          <span className="ml-2 text-xs text-brand-500 dark:text-slate-500">Publishes approved items past their schedule and runs any due backup.</span>
        </form>
      </Card>
    ),
    content: (
      <Card title="Recently updated content" description="Latest posts across the site.">
        <Table head={["Title", "Category", "Status", "Published"]} empty={recentContent.length === 0}>
          {recentContent.map((row) => (
            <tr key={row.id}>
              <Td><Link href={`/admin/content?type=story&edit=${row.id}`} className="font-semibold text-brand-700 hover:underline dark:text-brand-300">{row.title}</Link></Td>
              <Td>{row.category}</Td>
              <Td><Badge tone={row.published ? "good" : "warn"}>{row.published ? "published" : "draft"}</Badge></Td>
              <Td>{dt(row.publishedAt)}</Td>
            </tr>
          ))}
        </Table>
      </Card>
    ),
    audit: (
      <Card title="Recent administrative actions" description="Every privileged action is recorded." actions={<Link href="/admin/audit" className="text-xs font-bold text-brand-700 hover:underline dark:text-brand-300">Open audit log</Link>}>
        <Table head={["When", "User", "Action", "Module", "Result"]} empty={recentAudit.length === 0}>
          {recentAudit.map((row) => (
            <tr key={row.id}>
              <Td>{dt(row.createdAt)}</Td>
              <Td>{row.username}</Td>
              <Td className="font-medium">{row.action}</Td>
              <Td>{row.module}</Td>
              <Td><Badge tone={row.result === "success" ? "good" : row.result === "denied" ? "warn" : "bad"}>{row.result}</Badge></Td>
            </tr>
          ))}
        </Table>
      </Card>
    ),
  };

  return (
    <>
      <PageHeader
        title={`Welcome back, ${user.fullName.split(" ")[0]}`}
        description={`${user.roleName} • ${user.jobTitle ?? "Administrator"} — everything on this dashboard is read live from the production database.`}
        crumbs={["Overview", "Dashboard"]}
        actions={
          <Link href="/admin/profile" className={btnPrimary}>
            Customise dashboard
          </Link>
        }
      />

      {config.system.maintenanceMode ? (
        <div className="mb-5">
          <Alert tone="warn" title="Maintenance mode is enabled">
            The public website is currently showing a maintenance page. Disable it under Security Center → Emergency protection.
          </Alert>
        </div>
      ) : null}

      <div className="grid gap-5">
        {ordered.map((key) => (
          <div key={key}>{widgets[key]}</div>
        ))}
      </div>
    </>
  );
}
