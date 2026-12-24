import { asc } from "drizzle-orm";
import { db } from "@/db";
import { integrations } from "@/db/schema";
import { requirePerm } from "@/lib/admin/auth";
import { saveIntegrationAction, testIntegrationAction } from "@/app/admin/actions";
import { ActionForm } from "@/components/admin/action-form";
import { ConfirmButton, SubmitButton } from "@/components/admin/confirm-button";
import { Alert, Badge, Card, Field, PageHeader, inputClass, dt } from "@/components/admin/kit";

export const dynamic = "force-dynamic";
export const metadata = { title: "Integrations" };

export default async function IntegrationsPage() {
  await requirePerm("integrations", "view");
  const rows = await db.select().from(integrations).orderBy(asc(integrations.key));

  return (
    <>
      <PageHeader title="API & Integration Management" description="Connection status, credentials and health checks for external services." crumbs={["System Administration", "Integrations"]} />

      <Alert tone="info" title="Credential handling">
        Secret fields are write-only: the server stores them but never renders them back to the browser, and they are excluded from exports.
        Leaving a secret field blank keeps the existing value. “Test connection” validates the configuration shape and reports exactly which
        checks were performed — it never reports a fake success.
      </Alert>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        {rows.map((integration) => {
          const config = integration.config as Record<string, unknown>;
          const secretFields = /secret|password|apikey|accesskey/i;
          return (
            <Card
              key={integration.key}
              title={integration.name}
              description={`Key: ${integration.key}`}
              actions={
                <span className="flex items-center gap-2">
                  <Badge tone={integration.enabled ? "good" : integration.status === "incomplete" ? "warn" : "neutral"}>{integration.enabled ? "enabled" : integration.status}</Badge>
                  <form action={testIntegrationAction}>
                    <input type="hidden" name="key" value={integration.key} />
                    <ConfirmButton message="Validate this configuration?">Test</ConfirmButton>
                  </form>
                </span>
              }
            >
              <ActionForm action={saveIntegrationAction} submitLabel="Save integration">
                <input type="hidden" name="key" value={integration.key} />
                <input type="hidden" name="enabled_bool" value={String(integration.enabled)} />
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="enabled_bool" defaultChecked={integration.enabled} /> Enabled</label>
                <div className="grid gap-3 sm:grid-cols-2">
                  {Object.entries(config).map(([field, value]) => (
                    <Field key={field} label={field} hint={secretFields.test(field) ? "Stored write-only" : undefined}>
                      <input
                        name={field}
                        type={/secret|password|key/i.test(field) ? "password" : typeof value === "number" ? "number" : "text"}
                        defaultValue={secretFields.test(field) ? "" : String(value ?? "")}
                        placeholder={secretFields.test(field) && value ? "•••••••• (saved)" : ""}
                        className={inputClass}
                      />
                    </Field>
                  ))}
                </div>
                <p className="text-xs text-brand-500 dark:text-slate-500">
                  Status: {integration.status} • Last checked {integration.lastCheckedAt ? dt(integration.lastCheckedAt) : "never"}
                </p>
                <SubmitButton>Save integration</SubmitButton>
              </ActionForm>
            </Card>
          );
        })}
      </div>
    </>
  );
}
