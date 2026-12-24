import { desc } from "drizzle-orm";
import { db } from "@/db";
import { importJobs } from "@/db/schema";
import { requirePerm } from "@/lib/admin/auth";
import { importDataAction } from "@/app/admin/actions";
import { ActionForm } from "@/components/admin/action-form";
import { Alert, Badge, Card, Field, PageHeader, Table, Td, btnGhost, dt } from "@/components/admin/kit";

export const dynamic = "force-dynamic";
export const metadata = { title: "Import & Export" };

export default async function ImportExportPage() {
  await requirePerm("settings", "view");
  const jobs = await db.select().from(importJobs).orderBy(desc(importJobs.createdAt)).limit(15);

  return (
    <>
      <PageHeader title="Import & Export Centre" description="JSON and CSV exports for every record type, plus validated imports with duplicate detection and an explicit conflict policy." crumbs={["System Administration", "Import & Export"]} />

      <div className="grid gap-5 xl:grid-cols-2">
        <Card title="Export" description="Downloads are generated live from the database and gated by permission.">
          <div className="grid gap-2 sm:grid-cols-2">
            {[
              { kind: "stories", label: "Posts & news (JSON)" },
              { kind: "content", label: "Structured content (CSV)" },
              { kind: "donations", label: "Donations (CSV)" },
              { kind: "messages", label: "Contact messages (CSV)" },
              { kind: "subscribers", label: "Subscribers (CSV)" },
              { kind: "users", label: "Administrators (CSV)" },
              { kind: "audit", label: "Audit log (CSV)" },
              { kind: "settings", label: "Settings (JSON)" },
            ].map((item) => (
              <a key={item.kind} href={`/api/admin/export?kind=${item.kind}`} className="rounded-lg border border-brand-200 px-3 py-2.5 text-sm font-semibold text-brand-800 transition hover:border-brand-500 dark:border-slate-700 dark:text-slate-200">
                {item.label}
              </a>
            ))}
          </div>
        </Card>

        <Card title="Import" description="Paste or upload a JSON array or CSV file. Existing records are never overwritten without choosing Overwrite.">
          <ActionForm action={importDataAction} submitLabel="Run import">
            <Field label="Import kind">
              <select name="kind" className="w-full rounded-lg border border-brand-200 bg-white px-3 py-2 text-sm dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100" defaultValue="content">
                <option value="content">Structured content</option>
                <option value="subscribers">Newsletter subscribers</option>
              </select>
            </Field>
            <Field label="Conflict policy" hint="Skip keeps existing records untouched; overwrite updates them.">
              <select name="conflictPolicy" className="w-full rounded-lg border border-brand-200 bg-white px-3 py-2 text-sm dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100" defaultValue="skip">
                <option value="skip">Skip duplicates</option>
                <option value="overwrite">Overwrite existing</option>
              </select>
            </Field>
            <Field label="Upload file" hint="JSON array/object or CSV with a header row.">
              <input type="file" name="file" accept=".json,.csv,text/csv,application/json" className="w-full rounded-lg border border-brand-200 bg-white px-3 py-2 text-sm dark:bg-slate-900 dark:border-slate-700" />
            </Field>
            <Field label="Or paste payload"><textarea name="payload" rows={6} className="w-full rounded-lg border border-brand-200 bg-white px-3 py-2 text-sm dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100" placeholder='[{"title":"Example","type":"project","summary":"…"}]' /></Field>
          </ActionForm>
        </Card>
      </div>

      <div className="mt-5">
        <Card title="Import history" description="Every import records counts and errors for traceability.">
          <Table head={["When", "Kind", "File", "Total", "Created", "Updated", "Skipped", "Policy", "By"]} empty={jobs.length === 0}>
            {jobs.map((job) => (
              <tr key={job.id}>
                <Td>{dt(job.createdAt)}</Td>
                <Td>{job.kind}</Td>
                <Td>{job.fileName ?? "pasted"}</Td>
                <Td>{job.total}</Td>
                <Td><Badge tone="good">{job.created}</Badge></Td>
                <Td><Badge tone="info">{job.updated}</Badge></Td>
                <Td><Badge tone={job.skipped > 0 ? "warn" : "neutral"}>{job.skipped}</Badge></Td>
                <Td>{job.conflictPolicy}</Td>
                <Td>{job.username}</Td>
              </tr>
            ))}
          </Table>
        </Card>
      </div>

      <div className="mt-5">
        <Alert tone="warn" title="Validation and safety">
          Imports run inside a permission check, record an audit entry, and never overwrite content unless the conflict policy is set to
          overwrite. Rows without a usable title or email are skipped and reported instead of failing the whole batch.
        </Alert>
      </div>
    </>
  );
}
