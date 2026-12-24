import { requirePerm } from "@/lib/admin/auth";
import { getSystemHealth } from "@/lib/admin/system";
import { getSettings } from "@/lib/admin/settings";
import { getMaintenance } from "@/lib/maintenance";
import { runMaintenanceAction, toggleMaintenanceAction } from "@/app/admin/actions";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { Alert, Badge, Card, CardGrid, PageHeader, Stat, Table, Td, dt } from "@/components/admin/kit";
import { APP_VERSION, APP_VERSION_DATE, CHANGELOG, versionLabel } from "@/lib/version";

export const dynamic = "force-dynamic";
export const metadata = { title: "Site Health" };

const TASKS: { task: string; label: string; impact: string }[] = [
  { task: "expired-sessions", label: "Clean up expired sessions", impact: "Revokes session rows whose expiry has passed. Active sessions are untouched." },
  { task: "lock-cleanup", label: "Clear expired account lockouts", impact: "Resets failed attempt counters for accounts whose lock time has passed." },
  { task: "view-consolidation", label: "Purge analytics older than 180 days", impact: "Permanently deletes visit events older than 180 days to keep the table small." },
  { task: "trash-cleanup", label: "Empty trash older than 30 days", impact: "Permanently deletes trashed structured content older than 30 days." },
  { task: "cache-purge", label: "Request full route cache purge", impact: "Marks cached routes for regeneration on the next deployment." },
];

export default async function SystemPage() {
  await requirePerm("system", "view");
  const health = await getSystemHealth();
  const config = await getSettings();
  const maintenance = await getMaintenance();

  return (
    <>
      <PageHeader title="System Health" description="Runtime, database, storage and scheduled task diagnostics for the whole platform." crumbs={["System Administration", "System Health"]} />

      <div className="wp-stat-grid">
        <Stat label="Application version" value={`v${APP_VERSION}`} hint={`Released ${APP_VERSION_DATE}`} tone="good" />
        <Stat label="Database size" value={health.database.size} hint={health.database.version} />
        <Stat label="Project on disk" value={health.disk.project} hint={`Uploads ${health.disk.uploads}`} />
        <Stat label="Backup storage" value={health.disk.backups} hint="Outside the public web root" />
        <Stat label="Uptime" value={`${health.runtime.uptimeHours} h`} hint={`Node ${health.runtime.node}`} />
      </div>

      <CardGrid>
        <Card title="Health checks" description="Live checks performed on page load.">
          <ul className="space-y-2.5 text-sm">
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

        <Card title="Runtime" description="Server process information.">
          <Table head={["Metric", "Value"]}>
            {[
              ["Node.js", health.runtime.node],
              ["Platform", health.runtime.platform],
              ["Process ID", String(health.runtime.pid)],
              ["Memory (RSS)", health.runtime.memoryRss],
              ["Memory (heap used)", health.runtime.memoryHeapUsed],
              ["Estimated limit", health.runtime.memoryLimit],
              ["Active admin sessions", String(health.database.activeSessions)],
              ["Last backup", health.lastBackup ? `${dt(health.lastBackup.createdAt)} (${health.lastBackup.type})` : "none yet"],
            ].map(([metric, value]) => (
              <tr key={metric}><Td>{metric}</Td><Td className="font-medium">{value}</Td></tr>
            ))}
          </Table>
        </Card>
      </CardGrid>

      <CardGrid>
        <Card title="Largest database tables">
          <Table head={["Table", "Size", "Rows"]} empty={health.database.tables.length === 0}>
            {health.database.tables.map((row) => <tr key={row.table}><Td>{row.table}</Td><Td>{row.size}</Td><Td>{row.rows}</Td></tr>)}
          </Table>
        </Card>

        <Card title="Maintenance tasks" description="Each task states what it affects before you run it. Nothing deletes active content automatically.">
          <div className="grid gap-3">
            {TASKS.map((task) => (
              <form key={task.task} action={runMaintenanceAction} className="rounded-lg border border-brand-100 p-3 dark:border-slate-800">
                <input type="hidden" name="task" value={task.task} />
                <p className="text-sm font-semibold text-brand-900 dark:text-slate-100">{task.label}</p>
                <p className="mt-0.5 text-xs text-brand-500 dark:text-slate-500">{task.impact}</p>
                <div className="mt-2"><ConfirmButton message={`${task.label}\n\n${task.impact}\n\nRun this task now?`}>Run task</ConfirmButton></div>
              </form>
            ))}
          </div>
        </Card>
      </CardGrid>

      <div style={{ marginTop: 20 }}>
        <Card title="Version & release notes" description={`Currently running ${versionLabel()}.`}>
          <Table head={["Version", "Released", "What changed"]}>
            {CHANGELOG.map((release) => (
              <tr key={release.version}>
                <Td>
                  <strong>v{release.version}</strong>
                  {release.version === APP_VERSION ? <> <Badge tone="good">current</Badge></> : null}
                </Td>
                <Td>{release.date}</Td>
                <Td>
                  <strong>{release.title}</strong>
                  <ul className="wp-release-notes">
                    {release.notes.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                </Td>
              </tr>
            ))}
          </Table>
        </Card>
      </div>

      <div style={{ marginTop: 20 }}>
        <Card title="Emergency controls" description="Maintenance mode is also available from the Security Center.">
          <div className="flex flex-wrap items-center gap-4">
            <p className="text-sm text-brand-700 dark:text-slate-300">
              Maintenance mode: <Badge tone={maintenance.enabled ? "bad" : "good"}>{maintenance.enabled ? "enabled" : "disabled"}</Badge>
            </p>
            <form action={toggleMaintenanceAction}>
              <input type="hidden" name="enabled" value={maintenance.enabled ? "false" : "true"} />
              <ConfirmButton danger={!maintenance.enabled} message="Toggle maintenance mode for the public website?">Toggle maintenance mode</ConfirmButton>
            </form>
          </div>
          <p className="mt-3 text-xs text-brand-500 dark:text-slate-500">{maintenance.message || config.system.maintenanceMessage}</p>
        </Card>
      </div>

      <div style={{ marginTop: 20 }}>
        <Alert tone="info" title="Scheduled tasks">
          Scheduled publishing and automated backups run whenever an administrator opens the dashboard, the approvals screen or the backup
          centre (equivalent to WP-Cron in WordPress). Use “Run scheduled tasks now” on the dashboard to trigger them on demand.
        </Alert>
      </div>
    </>
  );
}
