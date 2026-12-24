import { eq } from "drizzle-orm";
import { db } from "@/db";
import { adminUsers, revisions, userPrefs, workflowItems } from "@/db/schema";
import { requirePerm } from "@/lib/admin/auth";
import { generateTotpSecret, totpUri } from "@/lib/admin/auth";
import { getSettings } from "@/lib/admin/settings";
import { WIDGET_KEYS } from "@/lib/admin/widgets";
import { changeOwnPasswordAction, confirmTwoFactorAction, disableTwoFactorAction, savePreferencesAction, startTwoFactorAction } from "@/app/admin/actions";
import { ActionForm } from "@/components/admin/action-form";
import { ConfirmButton, SubmitButton } from "@/components/admin/confirm-button";
import { Alert, Badge, Card, Field, PageHeader, Table, Td, dt, inputClass } from "@/components/admin/kit";

export const dynamic = "force-dynamic";
export const metadata = { title: "Profile" };

export default async function ProfilePage() {
  const viewer = await requirePerm("dashboard", "view");
  const [rows, prefs, myRevisions, myWorkflows, config] = await Promise.all([
    db.select().from(adminUsers).where(eq(adminUsers.id, viewer.id)).limit(1),
    db.select().from(userPrefs).where(eq(userPrefs.userId, viewer.id)).limit(1),
    db.select().from(revisions).where(eq(revisions.userId, viewer.id)).orderBy(revisions.createdAt).limit(6),
    db.select().from(workflowItems).where(eq(workflowItems.submittedBy, viewer.id)).orderBy(workflowItems.createdAt).limit(6),
    getSettings(),
  ]);
  const me = rows[0];
  const saved = prefs[0];
  const selected = (saved?.widgets as string[] | undefined) ?? WIDGET_KEYS.map((w) => w.key);

  return (
    <>
      <PageHeader title="My Profile & Preferences" description="Personal settings are kept separate from global website configuration." crumbs={["Settings", "My Profile"]} />

      <div className="grid gap-5 xl:grid-cols-2">
        <Card title="Account" description="Contact your Super Administrator to change role, email or department.">
          <dl className="grid gap-2 text-sm">
            {[
              ["Full name", me?.fullName ?? "—"],
              ["Username", me?.username ?? "—"],
              ["Email", me?.email ?? "—"],
              ["Role", viewer.roleName],
              ["Job title", me?.jobTitle ?? "—"],
              ["Status", me?.status ?? "—"],
              ["Last sign-in", dt(me?.lastLoginAt)],
              ["Password changed", dt(me?.passwordChangedAt)],
              ["Two-factor", me?.twoFactorEnabled ? "enabled" : "disabled"],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3 border-b border-brand-50 pb-1.5 last:border-0 dark:border-slate-800">
                <dt className="text-brand-500 dark:text-slate-500">{label}</dt>
                <dd className="font-semibold text-brand-800 dark:text-slate-200">{value}</dd>
              </div>
            ))}
          </dl>
          {me?.mustChangePassword ? <div className="mt-4"><Alert tone="warn" title="Password change required">An administrator asked you to set a new password.</Alert></div> : null}
        </Card>

        <Card title="Change my password" description={`Policy: minimum ${config.security.passwordPolicy.minLength} characters${config.security.passwordPolicy.requireUpper ? ", upper case" : ""}${config.security.passwordPolicy.requireNumber ? ", number" : ""}${config.security.passwordPolicy.requireSymbol ? ", symbol" : ""}.`}>
          <ActionForm action={changeOwnPasswordAction} submitLabel="Update password">
            <Field label="Current password"><input name="current" type="password" required className={inputClass} /></Field>
            <Field label="New password"><input name="password" type="password" required className={inputClass} /></Field>
          </ActionForm>
        </Card>

        <Card title="Personal preferences" description="Dashboard widgets, theme, locale and landing page.">
          <ActionForm action={savePreferencesAction} submitLabel="Save preferences">
            <div className="grid gap-2">
              {WIDGET_KEYS.map((widget) => (
                <label key={widget.key} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="widgets" value={widget.key} defaultChecked={selected.includes(widget.key)} /> {widget.label}
                </label>
              ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Admin theme">
                <select name="theme" defaultValue={saved?.theme ?? "light"} className={inputClass}>
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                </select>
              </Field>
              <Field label="Language">
                <select name="language" defaultValue={saved?.language ?? "en"} className={inputClass}>
                  <option value="en">English</option>
                  <option value="bn">বাংলা</option>
                  <option value="de">Deutsch</option>
                </select>
              </Field>
              <Field label="Timezone">
                <select name="timezone" defaultValue={saved?.timezone ?? "Europe/Zurich"} className={inputClass}>
                  {["Europe/Zurich", "Europe/London", "Asia/Dhaka", "Africa/Nairobi", "Asia/Jakarta", "UTC"].map((tz) => <option key={tz} value={tz}>{tz}</option>)}
                </select>
              </Field>
              <Field label="Date format">
                <select name="dateFormat" defaultValue={saved?.dateFormat ?? "dd MMM yyyy"} className={inputClass}>
                  {["dd MMM yyyy", "yyyy-MM-dd", "MM/dd/yyyy"].map((format) => <option key={format} value={format}>{format}</option>)}
                </select>
              </Field>
              <Field label="Default landing page">
                <select name="landingPage" defaultValue={saved?.landingPage ?? "/admin"} className={inputClass}>
                  {["/admin", "/admin/content", "/admin/approvals", "/admin/analytics", "/admin/backups"].map((path) => <option key={path} value={path}>{path}</option>)}
                </select>
              </Field>
            </div>
          </ActionForm>
        </Card>

        <Card title="Two-factor authentication" description="Time-based one-time passwords (TOTP, 6 digits, 30 s).">
          {me?.twoFactorEnabled ? (
            <form action={disableTwoFactorAction}>
              <Badge tone="good">2FA is enabled on this account</Badge>
              <div className="mt-3"><ConfirmButton danger message="Disable two-factor authentication for your account?">Disable 2FA</ConfirmButton></div>
            </form>
          ) : me?.twoFactorSecret ? (
            <div className="grid gap-3">
              <p className="text-sm text-brand-700 dark:text-slate-300">Scan or paste this secret into your authenticator app, then confirm a code:</p>
              <code className="block overflow-x-auto rounded-lg bg-brand-50 px-3 py-2 text-xs font-bold text-brand-900 dark:bg-slate-800 dark:text-slate-100">{me.twoFactorSecret}</code>
              <a href={totpUri(me.twoFactorSecret, me.email)} className="text-xs font-semibold text-brand-700 underline dark:text-brand-300">Open in authenticator app</a>
              <form action={confirmTwoFactorAction} className="flex items-end gap-2">
                <Field label="6-digit code"><input name="code" inputMode="numeric" className={inputClass} /></Field>
                <SubmitButton>Confirm & enable</SubmitButton>
              </form>
            </div>
          ) : (
            <form action={startTwoFactorAction}>
              <p className="mb-3 text-sm text-brand-600 dark:text-slate-400">Generate a secret to set up an authenticator app.</p>
              <SubmitButton>Generate 2FA secret</SubmitButton>
            </form>
          )}
        </Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Card title="My recent edits" description="Revisions recorded against your account.">
          <Table head={["When", "Record", "Note"]} empty={myRevisions.length === 0}>
            {myRevisions.map((row) => <tr key={row.id}><Td>{dt(row.createdAt)}</Td><Td>{row.entityLabel ?? row.entityType}</Td><Td>{row.note ?? "—"}</Td></tr>)}
          </Table>
        </Card>
        <Card title="My workflow submissions" description="Items you have sent for approval.">
          <Table head={["Item", "Status", "Updated"]} empty={myWorkflows.length === 0}>
            {myWorkflows.map((row) => <tr key={row.id}><Td>{row.title}</Td><Td><Badge tone={row.status === "published" ? "good" : "warn"}>{row.status}</Badge></Td><Td>{dt(row.createdAt)}</Td></tr>)}
          </Table>
        </Card>
      </div>
    </>
  );
}
