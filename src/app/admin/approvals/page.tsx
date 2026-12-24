import Link from "next/link";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { workflowItems } from "@/db/schema";
import { requirePerm } from "@/lib/admin/auth";
import { applyScheduledPublishing } from "@/lib/admin/content";
import { can } from "@/lib/admin/rbac";
import { decideWorkflowAction, refreshScheduledWorkAction, scheduleWorkflowAction } from "@/app/admin/actions";
import { ConfirmButton, SubmitButton } from "@/components/admin/confirm-button";
import { Alert, Badge, Card, PageHeader, Pagination, Stat, Table, Td, btnPrimary, dt, inputClass, readAdminPage } from "@/components/admin/kit";

export const dynamic = "force-dynamic";
export const metadata = { title: "Approvals" };

const PER_PAGE = 20;

export default async function ApprovalsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const viewer = await requirePerm("approvals", "view");
  const { page: pageParam } = await searchParams;
  const published = await applyScheduledPublishing({ id: viewer.id, username: viewer.username });
  const allRows = await db.select().from(workflowItems).orderBy(desc(workflowItems.createdAt)).limit(500);
  const pages = Math.max(1, Math.ceil(allRows.length / PER_PAGE));
  const currentPage = Math.min(readAdminPage(pageParam), pages);
  const rows = allRows.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);
  const canApprove = can(viewer.permissions, "approvals", "approve");

  const count = (status: string) => allRows.filter((row) => row.status === status).length;

  return (
    <>
      <PageHeader
        title="Approval Workflow"
        description="Draft → Submitted → Under review → Approved → Published. Rejections and revision requests notify the author with your comment."
        crumbs={["Website Management", "Approval Workflow"]}
        actions={
          <form action={refreshScheduledWorkAction}>
            <button type="submit" className={btnPrimary}>Run scheduled tasks</button>
          </form>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Stat label="Submitted" value={count("submitted")} tone={count("submitted") > 0 ? "warn" : "good"} />
        <Stat label="Under review" value={count("under_review")} />
        <Stat label="Changes requested" value={count("changes_requested")} tone={count("changes_requested") > 0 ? "warn" : "good"} />
        <Stat label="Approved" value={count("approved")} tone="good" />
        <Stat label="Published" value={count("published")} tone="good" hint={published > 0 ? `${published} auto-published on load` : undefined} />
      </div>

      {!canApprove ? <div className="mt-5"><Alert tone="info" title="Read-only workflow">You can follow the queue, but only reviewers with the approve permission can change state.</Alert></div> : null}

      <div className="mt-5">
        <Card title="Workflow queue" description="Newest first. Approved items publish immediately unless a schedule is set.">
          <Table head={["Item", "Type", "Status", "Submitted", "Decision", "Actions"]} empty={rows.length === 0}>
            {rows.map((row) => (
              <tr key={row.id}>
                <Td>
                  <span className="block font-semibold">{row.title}</span>
                  <span className="block text-xs text-brand-500 dark:text-slate-500">{row.comment ? `Comment: ${row.comment}` : "No comment"}</span>
                </Td>
                <Td>{row.entityType === "story" ? "Blog post" : "Content record"}</Td>
                <Td><Badge tone={row.status === "published" ? "good" : row.status === "rejected" ? "bad" : row.status === "approved" ? "info" : "warn"}>{row.status.replace("_", " ")}</Badge></Td>
                <Td>
                  <span className="block">{row.submittedByName ?? "—"}</span>
                  <span className="block text-xs text-brand-500 dark:text-slate-500">{dt(row.createdAt)}</span>
                </Td>
                <Td>{row.decisionByName ?? "—"}<span className="block text-xs text-brand-500 dark:text-slate-500">{row.scheduledAt ? `scheduled ${dt(row.scheduledAt)}` : ""}</span></Td>
                <Td>
                  {canApprove ? (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <form action={decideWorkflowAction}>
                        <input type="hidden" name="id" value={row.id} />
                        <input type="hidden" name="decision" value="review" />
                        <ConfirmButton message="Move this item to under review?">Review</ConfirmButton>
                      </form>
                      <form action={decideWorkflowAction}>
                        <input type="hidden" name="id" value={row.id} />
                        <input type="hidden" name="decision" value="request" />
                        <input type="hidden" name="comment" value="Please revise and resubmit." />
                        <ConfirmButton message="Request changes from the author?">Request changes</ConfirmButton>
                      </form>
                      <form action={decideWorkflowAction}>
                        <input type="hidden" name="id" value={row.id} />
                        <input type="hidden" name="decision" value="reject" />
                        <input type="hidden" name="comment" value="Rejected by reviewer." />
                        <ConfirmButton danger message="Reject this submission?">Reject</ConfirmButton>
                      </form>
                      <form action={decideWorkflowAction} className="flex items-center gap-1.5">
                        <input type="hidden" name="id" value={row.id} />
                        <input type="hidden" name="decision" value="approve" />
                        <input name="comment" placeholder="Approval note (optional)" className={`${inputClass} w-40`} />
                        <SubmitButton submitClass="inline-flex items-center rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700">Approve</SubmitButton>
                      </form>
                      <form action={scheduleWorkflowAction} className="flex items-center gap-1.5">
                        <input type="hidden" name="id" value={row.id} />
                        <input type="datetime-local" name="scheduledAt" className={`${inputClass} w-52`} />
                        <ConfirmButton message="Schedule publication for this item?">Schedule</ConfirmButton>
                      </form>
                    </div>
                  ) : (
                    <span className="text-xs text-brand-400">—</span>
                  )}
                </Td>
              </tr>
            ))}
          </Table>
          <Pagination page={currentPage} pages={pages} basePath="/admin/approvals" total={allRows.length} perPage={PER_PAGE} noun="item" nounPlural="items" />
        </Card>
      </div>
    </>
  );
}
