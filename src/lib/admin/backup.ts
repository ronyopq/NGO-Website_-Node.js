import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { backups, contentItems, roles, settings as settingsTable, stories, type BackupRecord } from "@/db/schema";
import { getSettings } from "@/lib/admin/settings";

/** Storage lives outside the public web root — never served statically. */
export function storageDir(): string {
  return process.env.SAF_STORAGE_DIR ?? path.join(process.cwd(), "storage", "backups");
}

function ensureDir(): string {
  const dir = storageDir();
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function safeName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 200);
}

export function resolveBackupFile(fileName: string): string | null {
  const dir = ensureDir();
  const resolved = path.resolve(/*turbopackIgnore: true*/ dir, safeName(fileName));
  if (!resolved.startsWith(path.resolve(dir) + path.sep)) return null;
  if (!fs.existsSync(resolved)) return null;
  return resolved;
}

export type BackupType = "full" | "database" | "content" | "configuration" | "media";

export const BACKUP_TYPES: { type: BackupType; label: string; description: string }[] = [
  { type: "full", label: "Full website backup", description: "Complete database dump (content, users, roles, settings, audit data)." },
  { type: "database", label: "Database backup", description: "SQL dump of the whole PostgreSQL database." },
  { type: "content", label: "Content backup", description: "JSON export of posts and structured content records." },
  { type: "configuration", label: "Configuration backup", description: "JSON export of website settings, roles and integrations." },
  { type: "media", label: "Media library manifest", description: "JSON index of every referenced media URL (files are not copied)." },
];

function databaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not configured");
  return url;
}

function runDump(target: string): { ok: boolean; output: string } {
  const result = spawnSync("pg_dump", ["--no-owner", "--no-privileges", "--file", target, databaseUrl()], {
    encoding: "utf8",
    timeout: 120_000,
  });
  return { ok: result.status === 0, output: (result.stderr || result.stdout || "").slice(0, 500) };
}

async function writeJson(fileName: string, payload: unknown) {
  const dir = ensureDir();
  const target = path.join(dir, fileName);
  fs.writeFileSync(target, JSON.stringify(payload, null, 2), "utf8");
  return target;
}

async function contentData() {
  const postRows = await db.select().from(stories);
  const items = await db.select().from(contentItems);
  return { generatedAt: new Date().toISOString(), kind: "content", stories: postRows, contentItems: items };
}

async function configurationData() {
  const rows = await db.select().from(settingsTable);
  const roleRows = await db.select().from(roles);
  return {
    generatedAt: new Date().toISOString(),
    kind: "configuration",
    settings: rows.filter((r) => !r.key.startsWith("__")),
    roles: roleRows,
  };
}

async function mediaData() {
  const [items, posts] = await Promise.all([
    db.select({ imageUrl: contentItems.imageUrl }).from(contentItems),
    db.select({ imageUrl: stories.imageUrl }).from(stories),
  ]);
  const urls = Array.from(new Set([...items, ...posts].map((r) => r.imageUrl).filter(Boolean)));
  return { generatedAt: new Date().toISOString(), kind: "media-manifest", count: urls.length, media: urls };
}

export async function createBackup(input: {
  type: BackupType;
  user?: { id: number; username: string } | null;
  trigger?: "manual" | "scheduled" | "pre-restore" | "pre-update";
  note?: string;
}): Promise<{ ok: true; record: BackupRecord } | { ok: false; error: string }> {
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const label = BACKUP_TYPES.find((t) => t.type === input.type)?.label ?? input.type;
  const fileName = safeName(`${input.type}-${stamp}.${input.type === "content" || input.type === "configuration" || input.type === "media" ? "json" : "sql"}`);
  try {
    const dir = ensureDir();
    const target = path.join(dir, fileName);

    if (input.type === "full" || input.type === "database") {
      const result = runDump(target);
      if (!result.ok || !fs.existsSync(target) || fs.statSync(target).size === 0) {
        return { ok: false, error: `pg_dump failed: ${result.output || "no output written"}` };
      }
    } else if (input.type === "content") {
      await writeJson(fileName, await contentData());
    } else if (input.type === "configuration") {
      await writeJson(fileName, await configurationData());
    } else {
      await writeJson(fileName, await mediaData());
    }

    const buffer = fs.readFileSync(target);
    const record = (
      await db
        .insert(backups)
        .values({
          name: `${label} — ${stamp}`,
          type: input.type,
          status: "completed",
          sizeBytes: buffer.byteLength,
          checksum: createHash("sha256").update(buffer).digest("hex").slice(0, 64),
          storage: "local-private",
          fileName,
          createdBy: input.user?.id ?? null,
          createdByName: input.user?.username ?? "system",
          trigger: input.trigger ?? "manual",
          note: input.note ?? null,
          verifiedAt: new Date(),
        })
        .returning()
    )[0];
    return { ok: true, record };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Backup failed" };
  }
}

export async function listBackups(limit = 100): Promise<BackupRecord[]> {
  return db.select().from(backups).orderBy(desc(backups.createdAt)).limit(limit);
}

export async function verifyBackup(id: number, user?: { id: number; username: string } | null) {
  const rows = await db.select().from(backups).where(eq(backups.id, id)).limit(1);
  const record = rows[0];
  if (!record) return { ok: false, error: "Backup not found" };
  const file = resolveBackupFile(record.fileName);
  if (!file) return { ok: false, error: "Archive file is missing on disk" };
  const buffer = fs.readFileSync(file);
  const checksum = createHash("sha256").update(buffer).digest("hex").slice(0, 64);
  const valid = checksum === record.checksum;
  await db
    .update(backups)
    .set({ verifiedAt: valid ? new Date() : null, status: valid ? "completed" : "corrupt", sizeBytes: buffer.byteLength })
    .where(eq(backups.id, id));
  return { ok: true, valid, checksum };
}

export async function deleteBackup(id: number) {
  const rows = await db.select().from(backups).where(eq(backups.id, id)).limit(1);
  const record = rows[0];
  if (!record) return { ok: false, error: "Backup not found" };
  const file = resolveBackupFile(record.fileName);
  if (file) fs.unlinkSync(file);
  await db.delete(backups).where(eq(backups.id, id));
  return { ok: true };
}

/**
 * Restores a SQL backup. A pre-restore backup is always written first so the
 * operation is reversible; restore never runs without an explicit confirmation.
 */
export async function restoreBackup(
  id: number,
  user: { id: number; username: string } | null,
  confirmation: string,
): Promise<{ ok: true; preRestore: string } | { ok: false; error: string }> {
  if (confirmation !== "RESTORE") return { ok: false, error: 'Type RESTORE exactly to confirm this destructive operation.' };
  const rows = await db.select().from(backups).where(eq(backups.id, id)).limit(1);
  const record = rows[0];
  if (!record) return { ok: false, error: "Backup not found" };
  if (record.type !== "full" && record.type !== "database") {
    return { ok: false, error: "Only SQL backups (full or database) can be restored." };
  }
  const file = resolveBackupFile(record.fileName);
  if (!file) return { ok: false, error: "Archive file is missing on disk" };
  const verify = await verifyBackup(id, user);
  if (!verify.ok || !verify.valid) return { ok: false, error: "Archive failed integrity verification — restore aborted." };

  const pre = await createBackup({ type: "database", user, trigger: "pre-restore", note: `Automatic pre-restore snapshot before restoring #${id}` });
  if (!pre.ok) return { ok: false, error: `Pre-restore snapshot failed, restore aborted: ${pre.error}` };

  const result = spawnSync("psql", [databaseUrl(), "--quiet", "--file", file], { encoding: "utf8", timeout: 180_000 });
  if (result.status !== 0) {
    return { ok: false, error: `Restore failed: ${(result.stderr || result.stdout || "").slice(0, 400)}` };
  }
  return { ok: true, preRestore: pre.record.fileName };
}

/** Lazy scheduler: creates an automated backup when the schedule is due. */
export async function runScheduledBackups(user: { id: number; username: string } | null): Promise<string | null> {
  const config = await getSettings();
  const { schedule } = config.backup;
  if (schedule === "none") return null;
  const last = await db
    .select()
    .from(backups)
    .where(and(eq(backups.trigger, "scheduled")))
    .orderBy(desc(backups.createdAt))
    .limit(1);
  const lastAt = last[0]?.createdAt ? new Date(last[0].createdAt).getTime() : 0;
  const interval = schedule === "daily" ? 86_400_000 : schedule === "weekly" ? 604_800_000 : 2_592_000_000;
  if (Date.now() - lastAt < interval) return null;
  const types: BackupType[] = config.backup.includeDatabase ? ["full"] : ["content"];
  const result = await createBackup({ type: types[0], user, trigger: "scheduled", note: `Automated ${schedule} backup` });
  return result.ok ? result.record.name : null;
}

export async function pruneBackups(): Promise<number> {
  const config = await getSettings();
  const keep = Math.max(1, config.backup.retainCount);
  const rows = await db.select().from(backups).orderBy(desc(backups.createdAt));
  const stale = rows.slice(keep);
  for (const record of stale) await deleteBackup(record.id);
  return stale.length;
}

export function backupDiskUsage(): { files: number; bytes: number } {
  const dir = storageDir();
  if (!fs.existsSync(dir)) return { files: 0, bytes: 0 };
  let files = 0;
  let bytes = 0;
  for (const entry of fs.readdirSync(dir)) {
    const stat = fs.statSync(path.join(dir, entry));
    if (stat.isFile()) {
      files += 1;
      bytes += stat.size;
    }
  }
  return { files, bytes };
}
