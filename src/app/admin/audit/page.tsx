import Link from "next/link";
import { and, desc, eq, ilike, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { auditLogs } from "@/db/schema";
import { requirePerm } from "@/lib/admin/auth";
import { Alert, Badge, Card, PageHeader, Pagination, Table, Td, btnGhost, dt, inputClass } from "@/components/admin/kit";

export const dynamic = "force-dynamic";
export const metadata = { title: "Audit Log" };

export default async function AuditPage({ searchParams }: { searchParams: Promise<{ q?: string; user?: string; module?: string; result?: string; page?: string }> }) {
  await requirePerm("audit", "view");
  const params = await searchParams;
  const page = Math.max(1, Number(params.page ?? 1) || 1);
  const perPage = 40;
  const filters: SQL[] = [];
  if (params.q) filters.push(ilike(auditLogs.action, `%${params.q}%`));
  if (params.user) filters.push(eq(auditLogs.username, params.user));
  if (params.module) filters.push(eq(auditLogs.module, params.module));
  if (params.result) filters.push(eq(auditLogs.result, params.result));
  const where = filters.length > 0 ? and(...filters) : undefined;

  const [rows, totals, users, modules] = await Promise.all([
    db.select().from(auditLogs).where(where).orderBy(desc(auditLogs.createdAt)).limit(perPage).offset((page - 1) * perPage),
    db.select({ count: sql<number>`count(*)::int` }).from(auditLogs).where(where),
    db.select({ username: auditLogs.username, count: sql<number>`count(*)::int` }).from(auditLogs).groupBy(auditLogs.username),
    db.select({ module: auditLogs.module, count: sql<number>`count(*)::int` }).from(auditLogs).groupBy(auditLogs.module),
  ]);
  const total = totals[0]?.count ?? 0;
  const pages = Math.max(1, Math.ceil(total / perPage));
  const query = (extra: string) => {
    const search = new URLSearchParams();
    if (params.q) search.set("q", params.q);
    if (params.user) search.set("user", params.user);
    if (params.module) search.set("module", params.module);
    if (params.result) search.set("result", params.result);
    if (extra) search.set("page", extra);
    return `/admin/audit?${search.toString()}`;
  };

  return (
    <>
      <PageHeader
        title="Audit Log"
        description="Immutable record of privileged actions with user, module, record, IP address and result. Passwords and secrets are never logged."
        crumbs={["Security Center", "Audit Log"]}
        actions={<Link href="/api/admin/export?kind=audit" className={btnGhost}>Export CSV</Link>}
      />

      <Card title={`Filter (${total} entries)`} description="Combine search, user, module and result.">
        <form method="get" className="grid gap-3 sm:grid-cols-5">
          <input name="q" defaultValue={params.q ?? ""} placeholder="Action contains…" className={inputClass} />
          <select name="user" defaultValue={params.user ?? ""} className={inputClass}>
            <option value="">All users</option>
            {users.map((row) => <option key={row.username ?? "unknown"} value={row.username ?? ""}>{row.username} ({row.count})</option>)}
          </select>
          <select name="module" defaultValue={params.module ?? ""} className={inputClass}>
            <option value="">All modules</option>
            {modules.map((row) => <option key={row.module} value={row.module}>{row.module} ({row.count})</option>)}
          </select>
          <select name="result" defaultValue={params.result ?? ""} className={inputClass}>
            <option value="">Any result</option>
            {["success", "failed", "denied"].map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
          <button type="submit" className={btnGhost}>Apply filters</button>
        </form>
      </Card>

      <div className="mt-5">
        <Card title="Entries" description={`Page ${page} of ${pages}`}>
          <Table head={["When", "User", "Action", "Module", "Record", "IP", "Result", "Detail"]} empty={rows.length === 0}>
            {rows.map((row) => (
              <tr key={row.id}>
                <Td>{dt(row.createdAt)}</Td>
                <Td>{row.username}</Td>
                <Td className="font-medium">{row.action}</Td>
                <Td>{row.module}</Td>
                <Td>{row.recordId ?? "—"}</Td>
                <Td>{row.ip ?? "—"}</Td>
                <Td><Badge tone={row.result === "success" ? "good" : row.result === "denied" ? "warn" : "bad"}>{row.result}</Badge></Td>
                <Td className="max-w-[220px]"><span className="line-clamp-2 text-xs text-brand-500 dark:text-slate-500">{row.meta && Object.keys(row.meta as object).length > 0 ? JSON.stringify(row.meta) : "—"}</span></Td>
              </tr>
            ))}
          </Table>
          <Pagination page={page} pages={pages} basePath="/admin/audit" />
        </Card>
      </div>

      <div className="mt-5">
        <Alert tone="info" title="Log integrity">
          Audit rows are append-only. Ordinary administrators cannot edit or delete entries, and every permission change is written with
          before/after values so an administrator cannot grant themselves higher privileges unnoticed.
        </Alert>
      </div>
    </>
  );
}
