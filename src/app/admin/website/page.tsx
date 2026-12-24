import Link from "next/link";
import { requirePerm } from "@/lib/admin/auth";
import { can } from "@/lib/admin/rbac";
import { getSettings } from "@/lib/admin/settings";
import { saveSettingsAction } from "@/app/admin/actions";
import { ActionForm } from "@/components/admin/action-form";
import { Alert, Card, CardGrid, Field, PageHeader, inputClass } from "@/components/admin/kit";
import { MediaPickerButton } from "@/components/admin/media/media-picker";
import { LogoFields } from "@/components/admin/logo-fields";

export const dynamic = "force-dynamic";
export const metadata = { title: "Website Identity" };

/**
 * Centralised organisation information.
 *
 * The public website reads these values at render time. The design is
 * preserved unless a value is changed, and every save is written to the audit
 * log with before/after values.
 */
export default async function WebsiteIdentityPage() {
  const user = await requirePerm("website", "view");
  const config = await getSettings();
  const identity = config.identity as unknown as Record<string, string>;
  const canEdit = can(user.permissions, "website", "edit");

  const text = (name: string, label: string, hint?: string, area = false) => (
    <Field label={label} hint={hint} className={area ? "is-wide" : ""}>
      {area ? (
        <textarea name={name} defaultValue={identity[name] ?? ""} rows={3} className={inputClass} disabled={!canEdit} />
      ) : (
        <input name={name} type="text" defaultValue={identity[name] ?? ""} className={inputClass} disabled={!canEdit} />
      )}
    </Field>
  );

  return (
    <>
      <PageHeader
        title="Website Identity"
        description="Centralised organisation information. Saving here updates the values the public website reads — the current design is preserved unless you change a value."
        crumbs={["Website Management", "Website Identity"]}
        actions={
          <>
            <a className="page-title-action" href="/" target="_blank" rel="noreferrer">
              View site
            </a>
            <Link className="page-title-action" href="/admin/site-content">
              Site content
            </Link>
          </>
        }
      />

      <Alert tone="info" title="How this connects to the site.">
        Footer contact details, copyright and the newsletter block read these values at render time. Nothing changes until you press save, and every
        change is recorded in the audit log with before/after values.
      </Alert>

      <CardGrid>
        <Card title="Website & organisation" description="The name, description and logos that identify the organisation.">
          <ActionForm action={saveSettingsAction} submitLabel="Save identity settings" disabled={!canEdit}>
            <input type="hidden" name="group" value="identity" />
            <div className="form-table-grid">
              {text("siteName", "Website name")}
              {text("siteTagline", "Website tagline")}
              {text("organizationName", "Organisation name", undefined, true)}
              {text("organizationDescription", "Organisation description", undefined, true)}
            </div>
            <LogoFields
              logoUrl={identity.logoUrl ?? ""}
              logoFooterUrl={identity.logoFooterUrl ?? ""}
              faviconUrl={identity.faviconUrl ?? ""}
              canEdit={canEdit}
            />
          </ActionForm>
        </Card>

        <Card title="Contact & legal" description="How people reach you, and the legal line in the footer.">
          <ActionForm action={saveSettingsAction} submitLabel="Save contact details" disabled={!canEdit}>
            <input type="hidden" name="group" value="identity" />
            <div className="form-table-grid">
              {text("address", "Official address", undefined, true)}
              {text("phone", "Phone number")}
              {text("email", "Email address")}
              {text("officeHours", "Office hours")}
              {text("registration", "Registration information", undefined, true)}
              {text("copyright", "Copyright text")}
              {text("mapsQuery", "Google Maps location", "Used to build the map link on the contact page.")}
            </div>
          </ActionForm>
        </Card>
      </CardGrid>
    </>
  );
}
