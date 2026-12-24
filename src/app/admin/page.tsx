import Link from "next/link";
import type { Metadata } from "next";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { adminSessions, adminUsers, auditLogs, backups, loginAttempts, messages, stories, userPrefs, workflowItems } from "@/db/schema";
import { requirePerm } from "@/lib/admin/auth";
import { can } from "@/lib/admin/rbac";
import { getSystemHealth } from "@/lib/admin/system";
import { getSettings } from "@/lib/admin/settings";
import { applyScheduledPublishing } from "@/lib/admin/content";
import { refreshScheduledWorkAction } from "@/app/admin/actions";
import { Badge, Table, Td, dt } from "@/components/admin/kit";
import { WpIcon } from "@/components/admin/wp/icons";
import { QuickDraftForm, ScreenMeta, WelcomePanel } from "@/components/admin/wp/dashboard-widgets";
import { DashboardOverview } from "@/components/admin/dashboard-overview";
import { getDashboardOverview } from "@/lib/admin/dashboard";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "Dashboard ‹ SUSAG Foundation" } };

/** The six dashboard boxes. Keys match `user_prefs.widgets`, so existing choices keep working. */
const WIDGETS = [
  { key: "website", label: "At a Glance" },
  { key: "activity", label: "Activity" },
  { key: "quick", label: "Quick Draft" },
  { key: "content", label: "Recently Published Content" },
  { key: "system", label: "Site Health Status" },
  { key: "audit", label: "Recent Administrative Actions" },
];

const POST_CATEGORIES = ["Blog", "News", "Story", "Report", "Press release", "Event"];
const POST_REGIONS = ["Global", "Bangladesh", "Africa", "Kenya", "Asia"];

export default async function DashboardPage() {
  const user = await requirePerm("dashboard", "view");
  const health = await getSystemHealth();
  const config = await getSettings();
  const overview = await getDashboardOverview();
  const prefs = await db.select().from(userPrefs).where(eq(userPrefs.userId, user.id)).limit(1);
  const saved = (prefs[0]?.widgets as string[] | undefined) ?? WIDGETS.map((w) => w.key);
  // A stored empty array means "everything hidden"; a first visit shows everything.
  const enabled = Array.isArray(prefs[0]?.widgets) ? saved : WIDGETS.map((w) => w.key);
  const shown = WIDGETS.filter((w) => enabled.includes(w.key));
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
      db.select().from(stories).orderBy(desc(stories.publishedAt)).limit(5),
    ]);

  const t = totals.rows[0];
  const pendingApprovalCount = (pendingApprovals[0]?.count ?? 0) + published;
  const pendingMessageCount = pendingMessages[0]?.count ?? 0;
  const canCreatePost = can(user.permissions, "content", "create");
  const healthy = health.healthChecks.filter((check) => check.status === "ok").length;
  const healthTotal = health.healthChecks.length;
  // WordPress grades Site Health by the worst check, not by a simple count.
  const hasError = health.healthChecks.some((check) => check.status !== "ok" && check.status !== "warning");
  const hasWarning = health.healthChecks.some((check) => check.status === "warning");
  const healthTone = hasError ? "bad" : hasWarning ? "warn" : "good";
  const healthLabel = healthTone === "good" ? "Good" : healthTone === "warn" ? "Should be improved" : "Critical";

  const boxes: Record<string, React.ReactNode> = {
    /* ------------------------------------------------- At a Glance */
    website: (
      <div className="postbox dashboard-widget">
        <div className="postbox-header">
          <h2 className="hndle">At a Glance</h2>
        </div>
        <div className="inside">
          <ul className="wp-glance-list">
            <li>
              <WpIcon name="post" size={16} />
              <Link href="/admin/content?tab=posts">
                {t?.stories ?? 0} published post{Number(t?.stories ?? 0) === 1 ? "" : "s"}
              </Link>
            </li>
            <li>
              <WpIcon name="edit" size={16} />
              <Link href="/admin/content?tab=posts&status=draft">
                {t?.drafts ?? 0} draft{Number(t?.drafts ?? 0) === 1 ? "" : "s"}
              </Link>
            </li>
            <li>
              <WpIcon name="media" size={16} />
              <Link href="/admin/content?tab=project">{t?.items ?? 0} content records</Link>
            </li>
            <li>
              <WpIcon name="comments" size={16} />
              <Link href="/admin/content?tab=messages">{pendingMessageCount} pending message{pendingMessageCount === 1 ? "" : "s"}</Link>
            </li>
            <li>
              <WpIcon name="users" size={16} />
              <Link href="/admin/users">{t?.users ?? 0} administrator{Number(t?.users ?? 0) === 1 ? "" : "s"}</Link>
            </li>
            <li>
              <WpIcon name="welcome" size={16} />
              <Link href="/admin/import-export">{t?.subscribers ?? 0} newsletter subscribers</Link>
            </li>
          </ul>
          <p className="wp-glance-foot">
            {config.identity.siteName} · {config.identity.siteTagline}
            <br />
            Donations pledged: CHF {Number(t?.donation_total ?? 0).toLocaleString("en-CH")} across {t?.donations ?? 0} pledge(s).
          </p>
        </div>
      </div>
    ),

    /* ------------------------------------------------- Activity */
    activity: (
      <div className="postbox dashboard-widget">
        <div className="postbox-header">
          <h2 className="hndle">Activity</h2>
          <span className="postbox-actions">
            <Link href="/admin/security">Security</Link>
          </span>
        </div>
        <div className="inside">
          <p style={{ margin: "6px 0 10px" }}>
            <Link href="/admin/approvals">{pendingApprovalCount} item(s) awaiting review</Link>
            {" · "}
            <Link href="/admin/users">{activeUsers[0]?.count ?? 0} active administrator(s)</Link>
            {" · "}
            <Link href="/admin/security">{activeSessions[0]?.count ?? 0} live session(s)</Link>
          </p>
          <p style={{ margin: "0 0 4px", fontWeight: 600, color: "var(--wp-text-strong)" }}>Recent sign-in attempts</p>
          <Table head={["When", "Account", "Result", "IP"]} empty={recentLogins.length === 0}>
            {recentLogins.map((row) => (
              <tr key={row.id}>
                <Td>{dt(row.createdAt)}</Td>
                <Td>{row.username}</Td>
                <Td>
                  <Badge tone={row.success ? "good" : "bad"}>{row.success ? "success" : "failed"}</Badge>
                </Td>
                <Td>{row.ip ?? "—"}</Td>
              </tr>
            ))}
          </Table>
        </div>
      </div>
    ),

    /* ------------------------------------------------- Quick Draft */
    quick: (
      <div className="postbox dashboard-widget">
        <div className="postbox-header">
          <h2 className="hndle">Quick Draft</h2>
          <span className="postbox-actions">
            <Link href="/admin/content?tab=posts&new=1">Full editor</Link>
          </span>
        </div>
        <div className="inside">
          {canCreatePost ? (
            <>
              <p className="description">Draft a new post and save it for later. It will wait for review under Content → All Posts.</p>
              <QuickDraftForm categories={POST_CATEGORIES} countries={POST_REGIONS} />
            </>
          ) : (
            <p className="description">Your role cannot create posts. Ask an administrator for the “create” capability on Content.</p>
          )}
        </div>
      </div>
    ),

    /* ------------------------------------------------- Recent content */
    content: (
      <div className="postbox dashboard-widget">
        <div className="postbox-header">
          <h2 className="hndle">Recently Published Content</h2>
          <span className="postbox-actions">
            <Link href="/admin/content?tab=posts">All Posts</Link>
          </span>
        </div>
        <div className="inside">
          <Table head={["Title", "Category", "Status", "Date"]} empty={recentContent.length === 0}>
            {recentContent.map((row) => (
              <tr key={row.id}>
                <Td>
                  <Link href={`/admin/content?tab=posts&edit=${row.id}`} style={{ fontWeight: 600 }}>
                    {row.title}
                  </Link>
                </Td>
                <Td>{row.category}</Td>
                <Td>
                  <span style={{ color: row.published ? "var(--wp-green)" : "var(--wp-text-muted)", fontWeight: 600 }}>
                    {row.published ? "Published" : "Draft"}
                  </span>
                </Td>
                <Td>{dt(row.publishedAt)}</Td>
              </tr>
            ))}
          </Table>
        </div>
      </div>
    ),

    /* ------------------------------------------------- Site health */
    system: (
      <div className="postbox dashboard-widget">
        <div className="postbox-header">
          <h2 className="hndle">Site Health Status</h2>
          <span className="postbox-actions">
            <Link href="/admin/system">Site Health</Link>
          </span>
        </div>
        <div className="inside">
          <div className="wp-health">
            <div className={`wp-health-ring ${healthTone}`}>
              <span>
                {healthy}/{healthTotal}
                <br />
                <span style={{ fontSize: 11, fontWeight: 400 }}>checks</span>
              </span>
            </div>
            <div>
              <p style={{ margin: "0 0 4px", fontSize: 14 }}>
                <strong>{healthLabel}</strong>
              </p>
              <p className="description" style={{ margin: 0 }}>
                {health.database.version} · Node {health.runtime.node} · up {health.runtime.uptimeHours} h ·{" "}
                {lastBackup[0] ? `last backup ${dt(lastBackup[0].createdAt)}` : "no backup taken yet"}
              </p>
            </div>
          </div>
          <ul className="wp-glance-list" style={{ display: "block" }}>
            {health.healthChecks.map((check) => (
              <li key={check.label} style={{ justifyContent: "space-between", borderBottom: "1px solid var(--wp-border-light)", padding: "5px 0" }}>
                <span>{check.label}</span>
                <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ color: "var(--wp-text-muted)", fontSize: 12 }}>{check.detail}</span>
                  <Badge tone={check.status === "ok" ? "good" : check.status === "warning" ? "warn" : "bad"}>{check.status}</Badge>
                </span>
              </li>
            ))}
          </ul>
          <form action={refreshScheduledWorkAction} style={{ marginTop: 12 }}>
            <button type="submit" className="button">
              Run scheduled tasks now
            </button>
            <span className="description" style={{ display: "inline-block", marginLeft: 8 }}>
              Publishes approved items past their schedule and runs any due backup.
            </span>
          </form>
        </div>
      </div>
    ),

    /* ------------------------------------------------- Audit trail */
    audit: (
      <div className="postbox dashboard-widget">
        <div className="postbox-header">
          <h2 className="hndle">Recent Administrative Actions</h2>
          <span className="postbox-actions">
            <Link href="/admin/audit">Audit Log</Link>
          </span>
        </div>
        <div className="inside">
          <p className="description">Everything privileged that has been done in this installation.</p>
          <Table head={["When", "User", "Action", "Module", "Result"]} empty={recentAudit.length === 0}>
            {recentAudit.map((row) => (
              <tr key={row.id}>
                <Td>{dt(row.createdAt)}</Td>
                <Td>{row.username}</Td>
                <Td>{row.action}</Td>
                <Td>{row.module}</Td>
                <Td>
                  <Badge tone={row.result === "success" ? "good" : row.result === "denied" ? "warn" : "bad"}>{row.result}</Badge>
                </Td>
              </tr>
            ))}
          </Table>
        </div>
      </div>
    ),
  };

  return (
    <>
      <ScreenMeta widgets={WIDGETS} enabled={enabled} />

      <h1 className="wp-heading-inline">Dashboard</h1>
      <hr className="wp-header-end" />

      {config.system.maintenanceMode ? (
        <div className="notice notice-warning inline">
          <p>
            <strong>Maintenance mode is enabled.</strong> The public website is currently showing a maintenance page. Turn it off
            under Security → Emergency protection.
          </p>
        </div>
      ) : null}

      <DashboardOverview
        stats={overview.stats}
        health={overview.health}
        activity={overview.activity}
        maintenanceEnabled={overview.maintenance.enabled}
        version={overview.version}
        versionLabel={overview.versionLabel}
      />

      <WelcomePanel
        firstName={user.fullName.split(" ")[0]}
        siteName={config.identity.siteName}
        canCreatePost={canCreatePost}
        canAppearance={can(user.permissions, "appearance", "view")}
        canSettings={can(user.permissions, "settings", "view")}
      />

      <div id="dashboard-widgets-wrap">
        {shown.length === 0 ? (
          <div className="notice notice-info inline">
            <p>
              All dashboard boxes are hidden. Use <strong>Screen Options</strong> at the top of the page to bring them back.
            </p>
          </div>
        ) : (
          <div id="dashboard-widgets">
            {shown.map((widget) => (
              <div key={widget.key}>{boxes[widget.key]}</div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
