import Link from "next/link";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { adminSessions, adminUsers, auditLogs, loginAttempts } from "@/db/schema";
import { requirePerm } from "@/lib/admin/auth";
import { getSettings } from "@/lib/admin/settings";
import { getMaintenance } from "@/lib/maintenance";
import { revokeAllSessionsAction, saveSecuritySettingsAction, toggleMaintenanceAction } from "@/app/admin/actions";
import { ActionForm } from "@/components/admin/action-form";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { Alert, Badge, Card, Field, PageHeader, Stat, Table, Td, dt, inputClass } from "@/components/admin/kit";

export const dynamic = "force-dynamic";
export const metadata = { title: "Security" };

export default async function SecurityPage() {
  const viewer = await requirePerm("security", "view");
  const config = await getSettings();
  const maintenance = await getMaintenance();
  const canConfigure = viewer.permissions["*"]?.includes("*") || (viewer.permissions["security"] ?? []).includes("configure");

  const [failed, attempts, sessions, lockouts, permissionChanges] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` }).from(loginAttempts).where(sql`success = false and created_at > now() - interval '24 hours'`),
    db.select().from(loginAttempts).orderBy(desc(loginAttempts.createdAt)).limit(12),
    db.select().from(adminSessions).where(sql`revoked_at is null and expires_at > now()`),
    db.select().from(adminUsers).where(sql`locked_until is not null and locked_until > now()`),
    db.select().from(auditLogs).where(sql`action ilike '%permission%' or action ilike 'user.%' or action ilike 'security.%' or action ilike 'settings.%'`).orderBy(desc(auditLogs.createdAt)).limit(10),
  ]);
  void eq;

  return (
    <>
      <PageHeader
        title="Security Dashboard"
        description="Authentication protection, session control, account lockouts and the security activity feed."
        crumbs={["Security Center", "Security Dashboard"]}
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Failed sign-ins (24h)" value={failed[0]?.count ?? 0} tone={(failed[0]?.count ?? 0) > 10 ? "bad" : "good"} />
        <Stat label="Live sessions" value={sessions.length} tone="good" />
        <Stat label="Locked accounts" value={lockouts.length} tone={lockouts.length > 0 ? "warn" : "good"} />
        <Stat label="Two-factor" value={config.security.twoFactorRequired ? "required" : "optional"} tone={config.security.twoFactorRequired ? "good" : "warn"} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Card title="Password & session policy" description="Applies to new passwords, resets and login attempts.">
          {canConfigure ? (
            <ActionForm action={saveSecuritySettingsAction} submitLabel="Save security policy">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Minimum password length"><input name="minLength" type="number" min={8} max={64} defaultValue={config.security.passwordPolicy.minLength} className={inputClass} /></Field>
                <Field label="Session lifetime (hours)"><input name="sessionHours" type="number" min={1} max={72} defaultValue={config.security.sessionHours} className={inputClass} /></Field>
                <Field label="Failed attempts before lock"><input name="maxFailedAttempts" type="number" min={3} max={20} defaultValue={config.security.maxFailedAttempts} className={inputClass} /></Field>
                <Field label="Lock duration (minutes)"><input name="lockMinutes" type="number" min={5} max={240} defaultValue={config.security.lockMinutes} className={inputClass} /></Field>
              </div>
              <input type="hidden" name="requireUpper_bool" value="false" />
              <input type="hidden" name="requireNumber_bool" value="false" />
              <input type="hidden" name="requireSymbol_bool" value="false" />
              <input type="hidden" name="twoFactorRequired_bool" value="false" />
              <input type="hidden" name="allowNewRegistrations_bool" value="false" />
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="requireUpper_bool" defaultChecked={config.security.passwordPolicy.requireUpper} /> Require uppercase letter</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="requireNumber_bool" defaultChecked={config.security.passwordPolicy.requireNumber} /> Require number</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="requireSymbol_bool" defaultChecked={config.security.passwordPolicy.requireSymbol} /> Require symbol</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="twoFactorRequired_bool" defaultChecked={config.security.twoFactorRequired} /> Require two-factor for all administrators</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="allowNewRegistrations_bool" defaultChecked={config.security.allowNewRegistrations} /> Allow public self-registration (not recommended)</label>
            </ActionForm>
          ) : (
            <Alert tone="info" title="Read-only">Only administrators with the security configure permission can change policy.</Alert>
          )}
        </Card>

        <Card title="Emergency protection" description="Destructive actions require explicit confirmation and are audited.">
          <div className="grid gap-4">
            <div>
              <p className="text-sm font-semibold text-brand-900 dark:text-slate-100">Maintenance mode</p>
              <p className="mb-2 text-xs text-brand-500 dark:text-slate-500">Current state: <Badge tone={maintenance.enabled ? "bad" : "good"}>{maintenance.enabled ? "public site hidden" : "public site live"}</Badge></p>
              <form action={toggleMaintenanceAction} className="flex items-center gap-2">
                <input type="hidden" name="enabled" value={maintenance.enabled ? "false" : "true"} />
                <ConfirmButton danger={!maintenance.enabled} message={maintenance.enabled ? "Re-enable the public website?" : "Hide the public website behind a maintenance page?"}>
                  {maintenance.enabled ? "Disable maintenance mode" : "Enable maintenance mode"}
                </ConfirmButton>
              </form>
            </div>
            <div>
              <p className="text-sm font-semibold text-brand-900 dark:text-slate-100">Revoke all sessions</p>
              <p className="mb-2 text-xs text-brand-500 dark:text-slate-500">Signs out every administrator including yourself. Type REVOKE in the confirm field.</p>
              <form action={revokeAllSessionsAction} className="flex items-center gap-2">
                <input name="confirmation" placeholder="Type REVOKE" className={inputClass} />
                <ConfirmButton danger message="This signs out every administrator immediately. Continue?">Revoke all</ConfirmButton>
              </form>
            </div>
            {lockouts.length > 0 ? (
              <div>
                <p className="text-sm font-semibold text-brand-900 dark:text-slate-100">Locked accounts</p>
                <ul className="mt-1 text-sm text-brand-700 dark:text-slate-300">
                  {lockouts.map((row) => <li key={row.id}>{row.username} — until {dt(row.lockedUntil)}</li>)}
                </ul>
              </div>
            ) : null}
          </div>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Card title="Login attempts" description="Successful and failed authentication, newest first.">
          <Table head={["When", "Account", "Result", "IP", "Agent"]} empty={attempts.length === 0}>
            {attempts.map((row) => (
              <tr key={row.id}>
                <Td>{dt(row.createdAt)}</Td>
                <Td>{row.username}</Td>
                <Td><Badge tone={row.success ? "good" : "bad"}>{row.success ? "success" : "failed"}</Badge></Td>
                <Td>{row.ip ?? "—"}</Td>
                <Td className="max-w-[180px]"><span className="line-clamp-1 text-xs text-brand-500 dark:text-slate-500">{row.userAgent}</span></Td>
              </tr>
            ))}
          </Table>
        </Card>

        <Card title="Security activity" description="Permission, user and settings changes from the audit log." actions={<Link href="/admin/audit" className="text-xs font-bold text-brand-700 hover:underline dark:text-brand-300">Full audit log</Link>}>
          <Table head={["When", "User", "Action", "Result"]} empty={permissionChanges.length === 0}>
            {permissionChanges.map((row) => (
              <tr key={row.id}>
                <Td>{dt(row.createdAt)}</Td>
                <Td>{row.username}</Td>
                <Td>{row.action}</Td>
                <Td><Badge tone={row.result === "success" ? "good" : "warn"}>{row.result}</Badge></Td>
              </tr>
            ))}
          </Table>
        </Card>
      </div>
    </>
  );
}
