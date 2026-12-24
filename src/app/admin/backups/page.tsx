import Link from "next/link";
import { requirePerm } from "@/lib/admin/auth";
import { can } from "@/lib/admin/rbac";
import { getSettings } from "@/lib/admin/settings";
import { BACKUP_TYPES, backupDiskUsage, listBackups } from "@/lib/admin/backup";
import { createBackupAction, deleteBackupAction, pruneBackupsAction, restoreBackupAction, runBackupScheduleAction, saveSettingsAction, verifyBackupAction } from "@/app/admin/actions";
import { ActionForm } from "@/components/admin/action-form";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { Alert, Badge, Card, Field, PageHeader, Stat, Table, Td, btnPrimary, bytes, dt, inputClass , Pagination, readAdminPage } from "@/components/admin/kit";

export const dynamic = "force-dynamic";
export const metadata = { title: "Backups" };

const PER_PAGE = 20;

export default async function BackupsPage({ searchParams }: { searchParams: Promise<{ note?: string; page?: string }> }) {
  const viewer = await requirePerm("backups", "view");
  const params = await searchParams;
  const [allRows, config, usage] = await Promise.all([listBackups(500), getSettings(), Promise.resolve(backupDiskUsage())]);
  const pages = Math.max(1, Math.ceil(allRows.length / PER_PAGE));
  const currentPage = Math.min(readAdminPage(params.page), pages);
  const rows = allRows.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);
  const canCreate = can(viewer.permissions, "backups", "create");
  const canDelete = can(viewer.permissions, "backups", "delete");
  const canRestore = can(viewer.permissions, "backups", "restore");
  const canConfigure = can(viewer.permissions, "settings", "manage_settings");

  return (
    <>
      <PageHeader
        title="Backups & Restore"
        description="Real pg_dump archives written outside the public web root, with SHA-256 verification, pre-restore snapshots and scheduled runs."
        crumbs={["Backup & Recovery", "Backups & Restore"]}
        actions={canCreate ? <form action={runBackupScheduleAction}><button type="submit" className={btnPrimary}>Run schedule now</button></form> : null}
      />

      {params.note ? <Alert tone="info" title={params.note} /> : null}
      <Alert tone="info" title="Restore safety">
        Restoring a SQL backup overwrites the current database. A verified pre-restore snapshot is created automatically first, and the
        operation requires typing RESTORE as confirmation. Only Super Administrators and roles with the restore permission can run it.
      </Alert>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Archives" value={allRows.length} />
        <Stat label="Storage used" value={bytes(usage.bytes)} hint={`${usage.files} file(s) on disk`} />
        <Stat label="Retention" value={`${config.backup.retainCount} backups`} hint={`Schedule: ${config.backup.schedule}`} />
        <Stat label="Storage target" value="Local private" hint="Outside the public web root" tone="good" />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <Card title={`Backup archive (${allRows.length})`} description="Each archive is verified with SHA-256 when created and can be re-verified at any time.">
          <Table head={["Name", "Type", "Size", "Checksum", "Verified", "Trigger", "Actions"]} empty={rows.length === 0}>
            {rows.map((row) => (
              <tr key={row.id}>
                <Td>
                  <span className="block font-semibold">{row.name}</span>
                  <span className="block text-xs text-brand-500 dark:text-slate-500">{dt(row.createdAt)} • by {row.createdByName ?? "system"}</span>
                </Td>
                <Td><Badge tone={row.type === "full" || row.type === "database" ? "info" : "neutral"}>{row.type}</Badge></Td>
                <Td>{bytes(row.sizeBytes)}</Td>
                <Td className="max-w-[140px]"><span className="line-clamp-1 text-xs text-brand-500 dark:text-slate-500">{row.checksum?.slice(0, 16)}…</span></Td>
                <Td>{row.verifiedAt ? <Badge tone="good">verified</Badge> : <Badge tone="warn">not verified</Badge>}</Td>
                <Td>{row.trigger}</Td>
                <Td>
                  <div className="flex flex-wrap gap-1.5">
                    <Link href={`/api/admin/backups/${row.id}/download`} className="inline-flex items-center rounded-lg border border-brand-200 px-3 py-2 text-sm font-semibold text-brand-700 hover:border-brand-500 dark:border-slate-700 dark:text-slate-300">Download</Link>
                    <form action={verifyBackupAction}>
                      <input type="hidden" name="id" value={row.id} />
                      <ConfirmButton message="Re-verify this archive integrity?">Verify</ConfirmButton>
                    </form>
                    {canDelete ? (
                      <form action={deleteBackupAction}>
                        <input type="hidden" name="id" value={row.id} />
                        <ConfirmButton danger message={`Delete archive ${row.fileName}? This removes the file from disk.`}>Delete</ConfirmButton>
                      </form>
                    ) : null}
                  </div>
                </Td>
              </tr>
            ))}
          </Table>
          <Pagination page={currentPage} pages={pages} basePath="/admin/backups" total={allRows.length} perPage={PER_PAGE} noun="archive" nounPlural="archives" />
          {rows.length > 0 && canDelete ? (
            <form action={pruneBackupsAction} className="mt-3">
              <ConfirmButton danger message={`Delete all but the newest ${config.backup.retainCount} archives?`}>Prune to retention limit</ConfirmButton>
            </form>
          ) : null}
        </Card>

        <div className="space-y-5">
          {canCreate ? (
            <Card title="Create backup" description="Choose what to include.">
              <form action={createBackupAction} className="grid gap-3">
                <Field label="Backup type">
                  <select name="type" className={inputClass} defaultValue="full">
                    {BACKUP_TYPES.map((type) => <option key={type.type} value={type.type}>{type.label}</option>)}
                  </select>
                </Field>
                <Field label="Note (optional)"><input name="note" className={inputClass} placeholder="Before annual report upload" /></Field>
                <button type="submit" className={btnPrimary}>Create backup</button>
              </form>
              <ul className="mt-3 space-y-1 text-xs text-brand-500 dark:text-slate-500">
                {BACKUP_TYPES.map((type) => <li key={type.type}><strong>{type.label}:</strong> {type.description}</li>)}
              </ul>
            </Card>
          ) : null}

          {canRestore ? (
            <Card title="Restore a backup" description="Type RESTORE to confirm. A pre-restore snapshot is written automatically.">
              <form action={restoreBackupAction} className="grid gap-3">
                <Field label="Archive">
                  <select name="id" className={inputClass}>
                    {rows.filter((row) => row.type === "full" || row.type === "database").map((row) => (
                      <option key={row.id} value={row.id}>{row.name} ({bytes(row.sizeBytes)})</option>
                    ))}
                  </select>
                </Field>
                <Field label="Confirmation" hint="Exactly RESTORE — anything else aborts."><input name="confirmation" className={inputClass} placeholder="RESTORE" /></Field>
                <ConfirmButton danger message="Restoring overwrites the live database. The pre-restore snapshot will be created first. Continue?">Restore database</ConfirmButton>
              </form>
            </Card>
          ) : null}

          {canConfigure ? (
            <Card title="Backup schedule & retention">
              <ActionForm action={saveSettingsAction} submitLabel="Save schedule">
                <input type="hidden" name="group" value="backup" />
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Frequency">
                    <select name="schedule" defaultValue={config.backup.schedule} className={inputClass}>
                      <option value="none">Disabled</option>
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                    </select>
                  </Field>
                  <Field label="Retain (archives)"><input name="retainCount_num" type="number" min={1} max={100} defaultValue={config.backup.retainCount} className={inputClass} /></Field>
                </div>
                <input type="hidden" name="includeDatabase_bool" value={String(config.backup.includeDatabase)} />
                <input type="hidden" name="includeContent_bool" value={String(config.backup.includeContent)} />
                <input type="hidden" name="includeMedia_bool" value={String(config.backup.includeMedia)} />
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="includeDatabase_bool" defaultChecked={config.backup.includeDatabase} /> Include database dump in scheduled backups</label>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="includeContent_bool" defaultChecked={config.backup.includeContent} /> Include content export</label>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="includeMedia_bool" defaultChecked={config.backup.includeMedia} /> Include media manifest</label>
                <Field label="Remote target (optional)" hint="e.g. s3://bucket/path — remote copy is recorded in the archive metadata.">
                  <input name="remoteTarget" defaultValue={config.backup.remoteTarget} className={inputClass} />
                </Field>
              </ActionForm>
            </Card>
          ) : null}
        </div>
      </div>
    </>
  );
}
