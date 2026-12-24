import { requirePerm } from "@/lib/admin/auth";
import { getSettings } from "@/lib/admin/settings";
import { saveSettingsAction } from "@/app/admin/actions";
import { ActionForm } from "@/components/admin/action-form";
import { Alert, Card, Field, PageHeader, inputClass } from "@/components/admin/kit";

export const dynamic = "force-dynamic";
export const metadata = { title: "Website Identity" };

export default async function WebsiteIdentityPage() {
  await requirePerm("website", "view");
  const config = await getSettings();
  const identity = config.identity as unknown as Record<string, string>;

  const text = (name: string, label: string, hint?: string, area = false) => (
    <Field label={label} hint={hint} className={area ? "sm:col-span-2" : ""}>
      {area ? <textarea name={name} defaultValue={identity[name] ?? ""} rows={3} className={inputClass} /> : <input name={name} defaultValue={identity[name] ?? ""} className={inputClass} />}
    </Field>
  );

  return (
    <>
      <PageHeader
        title="Website Identity"
        description="Centralised organisation information. Saving here updates the values the public website reads — the current design is preserved unless you change a value."
        crumbs={["Website Management", "Website Identity"]}
      />

      <Alert tone="info" title="How this connects to the site">
        Footer contact details, copyright and the newsletter block read these values at render time. Nothing changes until you press save,
        and every change is recorded in the audit log with before/after values.
      </Alert>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Card title="Website & organisation">
          <ActionForm action={saveSettingsAction} submitLabel="Save identity settings">
            <input type="hidden" name="group" value="identity" />
            <div className="grid gap-3 sm:grid-cols-2">
              {text("siteName", "Website name")}
              {text("siteTagline", "Website tagline")}
              {text("organizationName", "Organisation name", undefined, true)}
              {text("organizationDescription", "Organisation description", undefined, true)}
              {text("logoUrl", "Main logo URL")}
              {text("logoFooterUrl", "Footer logo URL")}
              {text("faviconUrl", "Favicon URL")}
            </div>
          </ActionForm>
        </Card>

        <Card title="Contact & legal">
          <ActionForm action={saveSettingsAction} submitLabel="Save contact details">
            <input type="hidden" name="group" value="identity" />
            <div className="grid gap-3 sm:grid-cols-2">
              {text("address", "Official address", undefined, true)}
              {text("phone", "Phone number")}
              {text("email", "Email address")}
              {text("officeHours", "Office hours")}
              {text("registration", "Registration information", undefined, true)}
              {text("copyright", "Copyright text")}
              {text("mapsQuery", "Google Maps location")}
            </div>
          </ActionForm>
        </Card>
      </div>
    </>
  );
}
