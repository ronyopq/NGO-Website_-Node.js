import Link from "next/link";
import { requirePerm } from "@/lib/admin/auth";
import { getSettings } from "@/lib/admin/settings";
import { resetSettingsAction, saveSettingsAction } from "@/app/admin/actions";
import { ActionForm } from "@/components/admin/action-form";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { Alert, Card, Field, PageHeader, Tabs, btnGhost, inputClass } from "@/components/admin/kit";

export const dynamic = "force-dynamic";
export const metadata = { title: "Settings" };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const viewer = await requirePerm("settings", "view");
  const params = await searchParams;
  const tab = params.tab ?? "general";
  const canManage = viewer.permissions["*"]?.includes("*") || (viewer.permissions["settings"] ?? []).includes("manage_settings");
  const config = await getSettings();
  const email = config.email as unknown as Record<string, string | boolean>;
  const performance = config.performance as unknown as Record<string, string | number | boolean>;
  const uploads = config.uploads as unknown as Record<string, string | number | boolean>;

  const boolField = (name: string, label: string, value: boolean) => (
    <label key={name} className="flex items-center gap-2 text-sm"><input type="checkbox" name={`${name}_bool`} defaultChecked={value} /> {label}</label>
  );

  return (
    <>
      <PageHeader
        title="Global Settings"
        description="Central configuration centre. Values are validated, versioned in the audit log and exportable."
        crumbs={["Settings", "Global Settings"]}
        /* eslint-disable-next-line @next/next/no-html-link-for-pages -- API download endpoint, not a page route */
        actions={<a href="/api/admin/export?kind=settings&format=json" className={btnGhost}>Export settings JSON</a>}
      />

      {!canManage ? <Alert tone="info" title="Read-only">You can inspect settings but not change them.</Alert> : null}

      <Tabs
        tabs={[{ key: "general", label: "General" }, { key: "email", label: "Email & notifications" }, { key: "performance", label: "Performance" }, { key: "backup", label: "Backup" }, { key: "security", label: "Security" }, { key: "privacy", label: "Privacy" }]}
        active={tab}
        basePath="/admin/settings"
      />

      {tab === "general" ? (
        <div className="grid gap-5 xl:grid-cols-2">
          <Card title="Website presentation" description="Links to the identity and theme modules where the full editors live.">
            <ul className="space-y-2 text-sm text-brand-700 dark:text-slate-300">
              <li>Website name: <strong>{config.identity.siteName}</strong></li>
              <li>Tagline: <strong>{config.identity.siteTagline}</strong></li>
              <li>Organisation: <strong>{config.identity.organizationName}</strong></li>
              <li>Copyright: <strong>{config.identity.copyright}</strong></li>
            </ul>
            <div className="mt-4 flex gap-2">
              <Link href="/admin/website" className={btnGhost}>Edit identity</Link>
              <Link href="/admin/appearance" className={btnGhost}>Edit theme</Link>
            </div>
          </Card>
          <Card title="Time & locale" description="Stored per administrator on the profile page so personal preferences never leak into global settings.">
            <ul className="space-y-2 text-sm text-brand-700 dark:text-slate-300">
              <li>Default timezone: <strong>Europe/Zurich</strong></li>
              <li>Date format: <strong>dd MMM yyyy</strong></li>
              <li>Language: <strong>English</strong></li>
            </ul>
            <Link href="/admin/profile" className={`${btnGhost} mt-4`}>Change my preferences</Link>
          </Card>
        </div>
      ) : null}

      {tab === "email" ? (
        <Card title="Email & notification settings" description="Used for alerts from the notification centre. SMTP credentials live under Integrations.">
          <ActionForm action={saveSettingsAction} submitLabel="Save email settings">
            <input type="hidden" name="group" value="email" />
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="From name"><input name="fromName" defaultValue={String(email.fromName ?? "")} className={inputClass} /></Field>
              <Field label="From email"><input name="fromEmail" defaultValue={String(email.fromEmail ?? "")} className={inputClass} /></Field>
              <Field label="Administrator alert email"><input name="adminAlertEmail" defaultValue={String(email.adminAlertEmail ?? "")} className={inputClass} /></Field>
            </div>
            {boolField("notifyNewMessage", "Notify on new contact message", Boolean(email.notifyNewMessage))}
            {boolField("notifyNewDonation", "Notify on new donation", Boolean(email.notifyNewDonation))}
            {boolField("notifyBackup", "Notify on backup completion", Boolean(email.notifyBackup))}
            {boolField("notifySecurity", "Notify on security alerts", Boolean(email.notifySecurity))}
          </ActionForm>
        </Card>
      ) : null}

      {tab === "performance" ? (
        <Card title="Performance settings">
          <ActionForm action={saveSettingsAction} submitLabel="Save performance settings">
            <input type="hidden" name="group" value="performance" />
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Cache TTL (minutes)"><input name="cacheTtlMinutes_num" type="number" min={0} defaultValue={Number(performance.cacheTtlMinutes ?? 10)} className={inputClass} /></Field>
              <Field label="Pagination size"><input name="paginateSize_num" type="number" min={5} max={100} defaultValue={Number(performance.paginateSize ?? 20)} className={inputClass} /></Field>
            </div>
            {boolField("lazyLoadImages", "Lazy load images", Boolean(performance.lazyLoadImages))}
          </ActionForm>
        </Card>
      ) : null}

      {tab === "performance" ? (
        <Card
          title="Image uploads"
          description="Every picture is resized and compressed in the browser before it is uploaded, so a photo straight off a phone camera arrives a fraction of its original size."
        >
          <ActionForm action={saveSettingsAction} submitLabel="Save upload settings">
            <input type="hidden" name="group" value="uploads" />
            {boolField("optimiseImages", "Optimise pictures on upload", uploads.optimiseImages !== false)}
            <div className="form-table-grid">
              <Field label="Longest edge (pixels)" hint="Bigger pictures are scaled down to this width or height. 2000 px is sharp on any screen.">
                <input name="maxImageEdge_num" type="number" min={600} max={4000} step={100} defaultValue={Number(uploads.maxImageEdge ?? 2000)} className={inputClass} />
              </Field>
              <Field label="Quality (%)" hint="80–85 is the sweet spot: visibly identical, far smaller.">
                <input name="imageQuality_num" type="number" min={40} max={100} step={5} defaultValue={Number(uploads.imageQuality ?? 82)} className={inputClass} />
              </Field>
              <Field label="Leave pictures under (KB) alone" hint="Small images and icons are uploaded untouched.">
                <input name="skipBelowKb_num" type="number" min={0} max={2048} step={10} defaultValue={Number(uploads.skipBelowKb ?? 180)} className={inputClass} />
              </Field>
            </div>
          </ActionForm>
        </Card>
      ) : null}

      {tab === "backup" ? (
        <Card title="Backup configuration" description="Full scheduling controls live in the Backup & Recovery module.">
          <ul className="space-y-2 text-sm text-brand-700 dark:text-slate-300">
            <li>Schedule: <strong>{config.backup.schedule}</strong></li>
            <li>Retention: <strong>{config.backup.retainCount} archives</strong></li>
            <li>Include database: <strong>{config.backup.includeDatabase ? "yes" : "no"}</strong></li>
            <li>Remote target: <strong>{config.backup.remoteTarget || "not configured"}</strong></li>
          </ul>
          <Link href="/admin/backups" className={`${btnGhost} mt-4`}>Open backup centre</Link>
        </Card>
      ) : null}

      {tab === "security" ? (
        <Card title="Security configuration" description="Managed from the Security Center with policy enforcement.">
          <ul className="space-y-2 text-sm text-brand-700 dark:text-slate-300">
            <li>Minimum password length: <strong>{config.security.passwordPolicy.minLength}</strong></li>
            <li>Session lifetime: <strong>{config.security.sessionHours} h</strong></li>
            <li>Lockout after: <strong>{config.security.maxFailedAttempts} attempts / {config.security.lockMinutes} min</strong></li>
            <li>Two-factor required: <strong>{config.security.twoFactorRequired ? "yes" : "no"}</strong></li>
          </ul>
          <Link href="/admin/security" className={`${btnGhost} mt-4`}>Open security center</Link>
        </Card>
      ) : null}

      {tab === "privacy" ? (
        <Card title="Privacy configuration" description="Managed from the Privacy & Data module.">
          <ul className="space-y-2 text-sm text-brand-700 dark:text-slate-300">
            <li>Cookie consent: <strong>{config.privacy.cookieConsent ? "enabled" : "disabled"}</strong></li>
            <li>Data retention: <strong>{config.privacy.dataRetentionMonths} months</strong></li>
            <li>Erase behaviour: <strong>{config.privacy.anonymiseOnErase ? "anonymise" : "delete"}</strong></li>
          </ul>
          <Link href="/admin/privacy" className={`${btnGhost} mt-4`}>Open privacy module</Link>
        </Card>
      ) : null}

      {canManage ? (
        <div className="mt-5">
          <Card title="Reset" description="Resetting a group restores the shipped defaults. The action is recorded in the audit log.">
            <div className="flex flex-wrap gap-2">
              {["identity", "appearance", "header", "footer", "homepage", "email", "security", "backup", "performance", "uploads", "privacy"].map((group) => (
                <form key={group} action={resetSettingsAction}>
                  <input type="hidden" name="group" value={group} />
                  <ConfirmButton message={`Reset ${group} settings to defaults?`}>Reset {group}</ConfirmButton>
                </form>
              ))}
            </div>
          </Card>
        </div>
      ) : null}
    </>
  );
}
