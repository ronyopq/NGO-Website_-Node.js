import { desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { messages, subscribers } from "@/db/schema";
import { requirePerm } from "@/lib/admin/auth";
import { getSettings } from "@/lib/admin/settings";
import { eraseSubjectAction, savePrivacySettingsAction, unsubscribeAction } from "@/app/admin/actions";
import { ActionForm } from "@/components/admin/action-form";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { Alert, Card, Field, PageHeader, Table, Td, btnGhost, dt, inputClass } from "@/components/admin/kit";

export const dynamic = "force-dynamic";
export const metadata = { title: "Privacy & Data" };

export default async function PrivacyPage() {
  const viewer = await requirePerm("privacy", "view");
  const config = await getSettings();
  const [subs, msgs] = await Promise.all([
    db.select().from(subscribers).orderBy(desc(subscribers.createdAt)).limit(25),
    db.select().from(messages).orderBy(desc(messages.createdAt)).limit(25),
  ]);
  const canEdit = viewer.permissions["*"]?.includes("*") || (viewer.permissions["privacy"] ?? []).includes("edit");

  return (
    <>
      <PageHeader
        title="Privacy & Data Management"
        description="Handle data export, erasure and consent without exposing unrelated personal data."
        crumbs={["System Administration", "Privacy & Data"]}
        /* eslint-disable-next-line @next/next/no-html-link-for-pages -- API download endpoint, not a page route */
        actions={<a href="/api/admin/export?kind=subscribers" className={btnGhost}>Export subscriber CSV</a>}
      />

      <Alert tone="info" title="Erasure behaviour">
        Current mode: <strong>{config.privacy.anonymiseOnErase ? "anonymise" : "delete"}</strong>. Anonymising keeps reporting intact while
        removing the personal data. Every erasure is written to the audit log with the requesting administrator recorded.
      </Alert>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Card title="Consent & retention">
          {canEdit ? (
            <ActionForm action={savePrivacySettingsAction} submitLabel="Save privacy settings">
              <input type="hidden" name="cookieConsent_bool" value="false" />
              <input type="hidden" name="anonymiseOnErase_bool" value="false" />
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="cookieConsent_bool" defaultChecked={config.privacy.cookieConsent} /> Show cookie consent banner on the public site</label>
              <Field label="Cookie message"><textarea name="cookieMessage" rows={2} defaultValue={config.privacy.cookieMessage} className={inputClass} /></Field>
              <Field label="Data retention (months)"><input name="dataRetentionMonths" type="number" min={3} max={120} defaultValue={config.privacy.dataRetentionMonths} className={inputClass} /></Field>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="anonymiseOnErase_bool" defaultChecked={config.privacy.anonymiseOnErase} /> Anonymise on erasure instead of deleting</label>
              <Field label="Privacy policy URL"><input name="privacyPolicyUrl" defaultValue={config.privacy.privacyPolicyUrl} className={inputClass} /></Field>
            </ActionForm>
          ) : (
            <Alert tone="info" title="Read-only">Only roles with privacy edit permission can change these values.</Alert>
          )}
        </Card>

        <Card title="Individual rights requests" description="Enter the email address supplied in the request.">
          <form action={eraseSubjectAction} className="mb-4 grid gap-3">
            <Field label="Erase personal data" hint="Messages, subscriptions and author records for that address are anonymised or deleted.">
              <input name="email" type="email" placeholder="person@example.org" className={inputClass} />
            </Field>
            <ConfirmButton danger message="Erase or anonymise all personal data for this address? This cannot be undone.">Erase data</ConfirmButton>
          </form>
          <form action={unsubscribeAction} className="grid gap-3">
            <Field label="Unsubscribe from newsletters"><input name="email" type="email" placeholder="person@example.org" className={inputClass} /></Field>
            <ConfirmButton message="Remove this address from the newsletter list?">Unsubscribe</ConfirmButton>
          </form>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Card title={`Newsletter subscribers (${subs.length})`} description="Newest 25 records.">
          <Table head={["Email", "Source", "Joined"]} empty={subs.length === 0}>
            {subs.map((row) => <tr key={row.id}><Td>{row.email}</Td><Td>{row.source}</Td><Td>{dt(row.createdAt)}</Td></tr>)}
          </Table>
        </Card>
        <Card title={`Contact messages (${msgs.length})`} description="Newest 25 records — check here when handling a data request.">
          <Table head={["Name", "Email", "Subject", "Received"]} empty={msgs.length === 0}>
            {msgs.map((row) => <tr key={row.id}><Td>{row.name}</Td><Td>{row.email}</Td><Td>{row.subject}</Td><Td>{dt(row.createdAt)}</Td></tr>)}
          </Table>
        </Card>
      </div>
    </>
  );
}
