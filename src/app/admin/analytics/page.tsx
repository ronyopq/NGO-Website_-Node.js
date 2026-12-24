import Link from "next/link";
import { requirePerm } from "@/lib/admin/auth";
import { getAnalyticsSummary } from "@/lib/admin/analytics";
import { Card, PageHeader, Stat, Table, Tabs, Td, btnGhost } from "@/components/admin/kit";

export const dynamic = "force-dynamic";
export const metadata = { title: "Analytics" };

function Bars({ data, max }: { data: { label: string; value: number }[]; max?: number }) {
  const peak = max ?? Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="flex h-40 items-end gap-1.5">
      {data.map((d) => (
        <div key={d.label} className="group relative flex min-w-[10px] flex-1 flex-col items-center justify-end" title={`${d.label}: ${d.value}`}>
          <div className="w-full rounded-t bg-brand-600 transition hover:bg-brand-800 dark:bg-brand-500" style={{ height: `${Math.max(2, (d.value / peak) * 100)}%` }} />
          <span className="mt-1 hidden text-[9px] text-brand-400 group-hover:block">{d.label.slice(5)}</span>
        </div>
      ))}
    </div>
  );
}

export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<{ tab?: string; days?: string }> }) {
  const viewer = await requirePerm("analytics", "view");
  const params = await searchParams;
  const tab = params.tab ?? "traffic";
  const days = Number(params.days ?? 30) || 30;
  const data = await getAnalyticsSummary(days);
  const canExport = viewer.permissions["*"]?.includes("*") || (viewer.permissions["analytics"] ?? []).includes("export");

  return (
    <>
      <PageHeader
        title="Analytics & Reports"
        description="First-party analytics collected from the live website plus content, donation and user reporting. No synthetic numbers are used."
        crumbs={["Analytics & Reports", "Analytics & Reports"]}
        actions={
          <>
            {[7, 30, 90].map((d) => (
              <Link key={d} href={`/admin/analytics?tab=${tab}&days=${d}`} className={btnGhost}>{d} days</Link>
            ))}
            {canExport ? <Link href="/api/admin/export?kind=donations" className={btnGhost}>Export donations</Link> : null}
          </>
        }
      />

      <Tabs tabs={[{ key: "traffic", label: "Website traffic" }, { key: "content", label: "Content" }, { key: "donations", label: "Donations" }, { key: "users", label: "Users & activity" }]} active={tab} basePath={`/admin/analytics?days=${days}`} />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Page views" value={data.visits} hint={`Last ${days} days`} />
        <Stat label="Published posts" value={data.content.published} hint={`${data.content.drafts} draft(s)`} />
        <Stat label="Donations" value={data.donations.count} hint={`CHF ${data.donations.total.toLocaleString("en-CH")} pledged`} />
        <Stat label="Subscribers" value={data.subscribers} hint={`${data.messages.pending} pending enquiry(ies)`} />
      </div>

      {tab === "traffic" ? (
        <div className="mt-5 grid gap-5 xl:grid-cols-[1.4fr_1fr]">
          <Card title="Page views per day" description="Collected by the first-party tracker on public pages.">
            {data.perDay.length > 0 ? <Bars data={data.perDay.map((row) => ({ label: row.day, value: row.count }))} /> : <p className="py-10 text-center text-sm text-brand-500 dark:text-slate-500">No traffic recorded in this period yet.</p>}
          </Card>
          <div className="space-y-5">
            <Card title="Most visited pages">
              <Table head={["Path", "Views"]} empty={data.topPaths.length === 0}>
                {data.topPaths.map((row) => <tr key={row.path}><Td>{row.path}</Td><Td>{row.count}</Td></tr>)}
              </Table>
            </Card>
            <Card title="Traffic sources">
              <Table head={["Source", "Views"]} empty={data.referrers.length === 0}>
                {data.referrers.map((row) => <tr key={row.host}><Td>{row.host}</Td><Td>{row.count}</Td></tr>)}
              </Table>
            </Card>
          </div>
          <Card title="Devices">
            <Table head={["Device", "Views"]} empty={data.devices.length === 0}>
              {data.devices.map((row) => <tr key={row.device}><Td>{row.device}</Td><Td>{row.count}</Td></tr>)}
            </Table>
          </Card>
          <Card title="Geography (from request headers)">
            <Table head={["Country", "Views"]} empty={data.countries.length === 0}>
              {data.countries.map((row) => <tr key={row.country}><Td>{row.country}</Td><Td>{row.count}</Td></tr>)}
            </Table>
          </Card>
        </div>
      ) : null}

      {tab === "content" ? (
        <div className="mt-5 grid gap-5 xl:grid-cols-2">
          <Card title="Most viewed public pages" description="Aggregated from the live visit tracker.">
            <Table head={["Path", "Views"]} empty={data.contentViews.length === 0}>
              {data.contentViews.map((row) => <tr key={row.path}><Td>{row.path}</Td><Td>{row.views}</Td></tr>)}
            </Table>
          </Card>
          <Card title="Content inventory">
            <div className="grid gap-3 sm:grid-cols-3">
              <Stat label="Published" value={data.content.published} tone="good" />
              <Stat label="Drafts" value={data.content.drafts} tone={data.content.drafts > 0 ? "warn" : "good"} />
              <Stat label="Structured records" value={data.content.items} />
            </div>
            <p className="mt-3 text-xs text-brand-500 dark:text-slate-500">Update history is available on each record in the Content Centre, including who edited and when.</p>
          </Card>
        </div>
      ) : null}

      {tab === "donations" ? (
        <div className="mt-5 grid gap-5 xl:grid-cols-[1.4fr_1fr]">
          <Card title="Donations per month" description="Recorded pledges from the public donation form.">
            {data.donations.trend.length > 0 ? <Bars data={data.donations.trend.map((row) => ({ label: row.month, value: Number(row.total) }))} /> : <p className="py-10 text-center text-sm text-brand-500 dark:text-slate-500">No donations recorded yet.</p>}
          </Card>
          <Card title="Donation summary">
            <div className="grid gap-3 sm:grid-cols-2">
              <Stat label="Total pledged" value={`CHF ${data.donations.total.toLocaleString("en-CH")}`} tone="good" />
              <Stat label="Monthly donors" value={data.donations.monthly} />
            </div>
            {canExport ? <Link href="/api/admin/export?kind=donations" className="mt-3 inline-block text-sm font-bold text-brand-700 hover:underline dark:text-brand-300">Download CSV</Link> : null}
          </Card>
        </div>
      ) : null}

      {tab === "users" ? (
        <div className="mt-5 grid gap-5 xl:grid-cols-3">
          <Stat label="Successful sign-ins" value={data.logins.success} hint={`Last ${days} days`} tone="good" />
          <Stat label="Failed sign-ins" value={data.logins.failed} tone={data.logins.failed > 10 ? "bad" : "good"} />
          <Stat label="Pending approvals" value={data.workflowPending} tone={data.workflowPending > 0 ? "warn" : "good"} />
        </div>
      ) : null}
    </>
  );
}
