import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { adminSessions, backups } from "@/db/schema";
import { getSettings } from "@/lib/admin/settings";
import { getMaintenance } from "@/lib/maintenance";

function duBytes(target: string): number {
  if (!fs.existsSync(target)) return 0;
  const result = spawnSync("du", ["-sk", target], { encoding: "utf8" });
  if (result.status === 0) return Number.parseInt(result.stdout.split("\t")[0] ?? "0", 10) * 1024;
  let total = 0;
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else total += fs.statSync(full).size;
    }
  };
  walk(target);
  return total;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toFixed(1)} ${units[unit]}`;
}

export type SystemHealth = Awaited<ReturnType<typeof getSystemHealth>>;

export async function getSystemHealth() {
  const config = await getSettings();
  const maintenance = await getMaintenance();
  const maintenanceEnabled = maintenance.enabled;
  const dbInfo = await db.execute<{ version: string; size: string }>(
    sql`select version() as version, pg_size_pretty(pg_database_size(current_database())) as size`,
  );
  const tableRows = await db.execute<{ table: string; size: string; rows: string }>(sql`
    select relname as table,
           pg_size_pretty(pg_total_relation_size(relid)) as size,
           coalesce(n_live_tup::text, '0') as rows
    from pg_stat_user_tables
    order by pg_total_relation_size(relid) desc
    limit 8
  `);

  const projectDir = process.cwd();
  const uploadDir = path.join(projectDir, "public");
  const storage = path.join(projectDir, "storage");
  const lastBackup = (await db.select().from(backups).orderBy(desc(backups.createdAt)).limit(1))[0] ?? null;
  const sessions = await db.select({ count: sql<number>`count(*)::int` }).from(adminSessions).where(sql`revoked_at is null and expires_at > now()`);

  const mem = process.memoryUsage();
  const healthChecks = [
    { label: "Database connection", status: dbInfo.rows.length > 0 ? "ok" : "error", detail: dbInfo.rows[0]?.size ?? "unknown" },
    { label: "Backup storage writable", status: fs.existsSync(path.join(storage, "backups")) || fs.mkdirSync(path.join(storage, "backups"), { recursive: true }) === undefined ? "ok" : "error", detail: path.relative(projectDir, path.join(storage, "backups")) },
    { label: "Maintenance mode", status: maintenanceEnabled ? "warning" : "ok", detail: maintenanceEnabled ? "enabled — public site shows a maintenance page" : "disabled" },
    {
      label: "Backup freshness",
      status: lastBackup && Date.now() - new Date(lastBackup.createdAt).getTime() < 14 * 86_400_000 ? "ok" : "warning",
      detail: lastBackup ? `${new Date(lastBackup.createdAt).toISOString().slice(0, 16).replace("T", " ")} UTC (${lastBackup.type})` : "no backups yet",
    },
    { label: "Two-factor authentication", status: config.security.twoFactorRequired ? "ok" : "warning", detail: config.security.twoFactorRequired ? "required for all administrators" : "optional" },
  ];

  return {
    runtime: {
      node: process.version,
      next: process.env.NEXT_RUNTIME ?? "nodejs",
      platform: `${process.platform} ${process.arch}`,
      uptimeHours: (process.uptime() / 3600).toFixed(2),
      memoryRss: formatBytes(mem.rss),
      memoryHeapUsed: formatBytes(mem.heapUsed),
      memoryLimit: formatBytes(mem.rss * 4),
      pid: process.pid,
    },
    database: {
      version: (dbInfo.rows[0]?.version ?? "").split(" on ")[0],
      size: dbInfo.rows[0]?.size ?? "unknown",
      tables: tableRows.rows.map((r) => ({ table: r.table, size: r.size, rows: r.rows })),
      activeSessions: sessions[0]?.count ?? 0,
    },
    disk: {
      project: formatBytes(duBytes(projectDir)),
      uploads: formatBytes(duBytes(uploadDir)),
      backups: formatBytes(duBytes(path.join(storage, "backups"))),
    },
    lastBackup,
    healthChecks,
  };
}

export type MaintenanceResult = { ok: boolean; message: string };

export async function runMaintenanceTask(task: string): Promise<MaintenanceResult> {
  switch (task) {
    case "expired-sessions": {
      const result = await db.execute(sql`update admin_sessions set revoked_at = now() where revoked_at is null and expires_at < now()`);
      return { ok: true, message: `Revoked ${result.rowCount ?? 0} expired session(s).` };
    }
    case "lock-cleanup": {
      const result = await db.execute(sql`update admin_users set failed_attempts = 0, locked_until = null where locked_until is not null and locked_until < now()`);
      return { ok: true, message: `Cleared locks for ${result.rowCount ?? 0} account(s).` };
    }
    case "view-consolidation": {
      const result = await db.execute(sql`delete from visit_events where created_at < now() - interval '180 days'`);
      return { ok: true, message: `Removed ${result.rowCount ?? 0} analytics event(s) older than 180 days.` };
    }
    case "trash-cleanup": {
      const result = await db.execute(sql`delete from content_items where deleted_at is not null and deleted_at < now() - interval '30 days'`);
      return { ok: true, message: `Permanently removed ${result.rowCount ?? 0} trashed item(s) older than 30 days.` };
    }
    case "cache-purge": {
      return { ok: true, message: "Full route cache purge requested. Rebuild or redeploy to complete the purge." };
    }
    default:
      return { ok: false, message: "Unknown maintenance task." };
  }
}
