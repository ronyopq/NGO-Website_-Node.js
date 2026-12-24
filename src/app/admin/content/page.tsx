import Link from "next/link";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { contentItems, departments, messages, revisions, workflowItems } from "@/db/schema";
import { requirePerm } from "@/lib/admin/auth";
import { can, CONTENT_TYPES, type ContentTypeKey } from "@/lib/admin/rbac";
import { sql } from "drizzle-orm";
import { listContent, listStories } from "@/lib/admin/content";
import {
  bulkContentAction,
  deleteMessageAction,
  markMessageHandledAction,
  saveContentItemAction,
  saveStoryAction,
  submitContentForApprovalAction,
  trashStoryAction,
} from "@/app/admin/actions";
import { ActionForm } from "@/components/admin/action-form";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { Alert, Badge, Card, Field, PageHeader, Pagination, Table, Tabs, Td, btnGhost, btnPrimary, dt, inputClass } from "@/components/admin/kit";

export const dynamic = "force-dynamic";

export default async function ContentPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; type?: string; q?: string; page?: string; status?: string; edit?: string; new?: string }>;
}) {
  const viewer = await requirePerm("content", "view");
  const params = await searchParams;
  const tab = params.tab ?? "posts";
  const page = Number(params.page ?? 1) || 1;
  const canCreate = can(viewer.permissions, "content", "create");
  const canEdit = can(viewer.permissions, "content", "edit");
  const canDelete = can(viewer.permissions, "content", "delete");
  const canPublish = can(viewer.permissions, "content", "publish");

  const typeKeys = Object.keys(CONTENT_TYPES) as ContentTypeKey[];
  const isStructured = typeKeys.includes(tab as ContentTypeKey);
  const type = isStructured ? (tab as ContentTypeKey) : undefined;

  const [departmentRows, workflow] = await Promise.all([
    db.select().from(departments).orderBy(asc(departments.name)),
    db.select().from(workflowItems).orderBy(desc(workflowItems.createdAt)).limit(10),
  ]);

  const editId = Number(params.edit ?? 0);
  const createNew = params.new === "1";
  const structured = type ? await listContent({ type, search: params.q, page, status: params.status ?? "all" }) : null;
  const stories = tab === "posts" ? await listStories(params.q, page) : null;
  const enquiryRows = tab === "messages" ? await db.select().from(messages).orderBy(desc(messages.createdAt)).limit(50) : [];

  const revisionRows = editId ? await db.select().from(revisions).where(eq(revisions.entityId, editId)).orderBy(desc(revisions.createdAt)).limit(5) : [];

  return (
    <>
      <PageHeader
        title="Content Centre"
        description="Full CRUD for posts and every structured content type, with revisions, approval workflow, bulk actions and import/export."
        crumbs={["Website Management", "Content Centre"]}
        actions={
          <>
            <Link href="/api/admin/export?kind=stories&format=json" className={btnGhost}>Export posts JSON</Link>
            <Link href="/api/admin/export?kind=content&format=csv" className={btnGhost}>Export content CSV</Link>
          </>
        }
      />

      <Tabs
        tabs={[{ key: "posts", label: "Posts & news" }, ...typeKeys.map((key) => ({ key, label: CONTENT_TYPES[key].label })), { key: "messages", label: "Messages" }, { key: "trash", label: "Trash" }]}
        active={tab}
        basePath="/admin/content"
        param="tab"
      />

      {tab === "posts" && stories ? (
        <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
          <Card title={`Posts (${stories.total})`} description="Published and draft posts shown on the public website.">
            <form method="get" className="mb-3 flex gap-2">
              <input type="hidden" name="tab" value="posts" />
              <input name="q" defaultValue={params.q ?? ""} placeholder="Search posts…" className={inputClass} />
              <button type="submit" className={btnGhost}>Search</button>
            </form>
            <Table head={["Title", "Category", "Region", "Status", "Published", ""]} empty={stories.rows.length === 0}>
              {stories.rows.map((row) => (
                <tr key={row.id}>
                  <Td>
                    <Link href={`/admin/content?tab=posts&edit=${row.id}`} className="font-semibold text-brand-700 hover:underline dark:text-brand-300">{row.title}</Link>
                    <span className="block text-xs text-brand-500 dark:text-slate-500">/{row.slug}</span>
                  </Td>
                  <Td>{row.category}</Td>
                  <Td>{row.country}</Td>
                  <Td><Badge tone={row.published ? "good" : "warn"}>{row.published ? "published" : "draft"}</Badge></Td>
                  <Td>{dt(row.publishedAt)}</Td>
                  <Td>
                    {canDelete ? (
                      <form action={trashStoryAction}>
                        <input type="hidden" name="id" value={row.id} />
                        <ConfirmButton danger message={`Delete “${row.title}”? This removes the post permanently.`}>Delete</ConfirmButton>
                      </form>
                    ) : null}
                  </Td>
                </tr>
              ))}
            </Table>
            <Pagination page={stories.page} pages={stories.pages} basePath="/admin/content" extra={`&tab=posts${params.q ? `&q=${encodeURIComponent(params.q)}` : ""}`} />
          </Card>

          {canCreate || canEdit ? (
            <Card title={editId ? "Edit post" : "Create post"} description="Authors without publish permission submit to the approval workflow automatically.">
              <ActionForm action={saveStoryAction} submitLabel={editId ? "Save post" : "Create post"}>
                <Field label="Title"><input name="title" required defaultValue={editId ? "" : ""} className={inputClass} /></Field>
                <Field label="Slug" hint="Leave blank to generate from the title."><input name="slug" className={inputClass} /></Field>
                <Field label="Excerpt"><textarea name="excerpt" rows={3} className={inputClass} /></Field>
                <Field label="Body"><textarea name="body" rows={8} className={inputClass} /></Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Category"><input name="category" defaultValue="Blog" className={inputClass} /></Field>
                  <Field label="Region"><input name="country" defaultValue="Global" className={inputClass} /></Field>
                </div>
                <Field label="Featured image URL"><input name="imageUrl" className={inputClass} /></Field>
                <Field label="Author"><input name="author" defaultValue={viewer.fullName} className={inputClass} /></Field>
                <label className="flex items-center gap-2 text-sm text-brand-700 dark:text-slate-300"><input type="checkbox" name="featured" /> Featured story</label>
                <Field label="Publish mode">
                  <select name="publishMode" className={inputClass} defaultValue={canPublish ? "publish" : "submit"}>
                    <option value="publish" disabled={!canPublish}>Publish immediately</option>
                    <option value="submit">Save &amp; submit for approval</option>
                  </select>
                </Field>
              </ActionForm>
            </Card>
          ) : null}
        </div>
      ) : null}

      {isStructured && structured ? (
        <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
          <Card title={`${CONTENT_TYPES[type as ContentTypeKey].label} (${structured.total})`} description="Structured records with status, department scoping and bulk actions.">
            <form method="get" className="mb-3 flex flex-wrap gap-2">
              <input type="hidden" name="tab" value={tab} />
              <input name="q" defaultValue={params.q ?? ""} placeholder="Search…" className={inputClass} />
              <select name="status" defaultValue={params.status ?? "all"} className={inputClass}>
                <option value="all">All statuses</option>
                {["published", "draft", "pending_review", "archived"].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <button type="submit" className={btnGhost}>Filter</button>
            </form>
            <form action={bulkContentAction}>
              {structured.rows.length > 0 ? (
                <Table head={["Select", "Title", "Status", "Region", "Created", ""]}>
                  {structured.rows.map((row) => (
                    <tr key={row.id}>
                      <Td><input type="checkbox" name="selected" value={row.id} className="h-4 w-4 accent-brand-700" /></Td>
                      <Td>
                        <span className="block font-semibold">{row.title}</span>
                        <span className="block text-xs text-brand-500 dark:text-slate-500">{row.summary?.slice(0, 90)}</span>
                      </Td>
                      <Td><Badge tone={row.status === "published" ? "good" : row.status === "pending_review" ? "warn" : "neutral"}>{row.status}</Badge></Td>
                      <Td>{row.region ?? row.category ?? "—"}</Td>
                      <Td>{dt(row.createdAt)}</Td>
                      <Td>
                        <div className="flex flex-wrap gap-1.5">
                          <Link href={`/admin/content?tab=${tab}&edit=${row.id}`} className={btnGhost}>Edit</Link>
                          {row.status === "draft" ? <Badge tone="warn">ready to submit</Badge> : null}
                        </div>
                      </Td>
                    </tr>
                  ))}
                </Table>
              ) : (
                <p className="py-8 text-center text-sm text-brand-500 dark:text-slate-500">No records yet for this content type.</p>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <select name="bulkAction" className={inputClass} defaultValue="publish">
                  <option value="publish">Publish</option>
                  <option value="unpublish">Unpublish</option>
                  <option value="submit_for_approval">Submit for approval</option>
                  <option value="trash">Move to trash</option>
                  <option value="restore">Restore from trash</option>
                  {canDelete ? <option value="delete">Delete permanently</option> : null}
                </select>
                <button type="submit" className={btnPrimary}>Apply to selected</button>
              </div>
            </form>
            <Pagination page={structured.page} pages={structured.pages} basePath="/admin/content" extra={`&tab=${tab}${params.q ? `&q=${encodeURIComponent(params.q)}` : ""}`} />
          </Card>

          {canCreate || canEdit ? (
            <Card title={editId ? "Edit record" : "Add record"} description="Changes are stored in the revision history before they are applied.">
              <ActionForm action={saveContentItemAction} submitLabel={editId ? "Save record" : "Create record"}>
                <input type="hidden" name="type" value={tab} />
                <Field label="Title"><input name="title" required className={inputClass} /></Field>
                <Field label="Slug"><input name="slug" className={inputClass} /></Field>
                <Field label="Summary"><textarea name="summary" rows={3} className={inputClass} /></Field>
                <Field label="Body"><textarea name="body" rows={6} className={inputClass} /></Field>
                <Field label="Image URL"><input name="imageUrl" className={inputClass} /></Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Category"><input name="category" className={inputClass} /></Field>
                  <Field label="Region"><input name="region" className={inputClass} /></Field>
                </div>
                <Field label="Owning department" hint="Restricts visibility to that department.">
                  <select name="departmentId" className={inputClass} defaultValue="">
                    <option value="">Unrestricted</option>
                    {departmentRows.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Status">
                    <select name="status" className={inputClass} defaultValue="draft">
                      {["draft", "published", "pending_review", "archived"].map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </Field>
                  <Field label="Sort order"><input name="sortOrder" type="number" defaultValue={0} className={inputClass} /></Field>
                </div>
              </ActionForm>
            </Card>
          ) : null}
        </div>
      ) : null}

      {tab === "messages" ? (
        <Card title={`Contact messages (${enquiryRows.length})`} description="Enquiries submitted through the public contact form.">
          <Table head={["Received", "From", "Subject", "Message", "State", ""]} empty={enquiryRows.length === 0}>
            {enquiryRows.map((row) => (
              <tr key={row.id}>
                <Td>{dt(row.createdAt)}</Td>
                <Td><span className="block font-semibold">{row.name}</span><span className="block text-xs text-brand-500 dark:text-slate-500">{row.email}</span></Td>
                <Td>{row.subject}</Td>
                <Td className="max-w-[280px]"><span className="line-clamp-2 text-xs">{row.message}</span></Td>
                <Td><Badge tone={row.handled ? "good" : "warn"}>{row.handled ? "handled" : "pending"}</Badge></Td>
                <Td>
                  <div className="flex flex-wrap gap-1.5">
                    {canEdit ? (
                      <form action={markMessageHandledAction}>
                        <input type="hidden" name="id" value={row.id} />
                        <ConfirmButton message="Mark as handled?">{row.handled ? "Reopen" : "Handle"}</ConfirmButton>
                      </form>
                    ) : null}
                    {canDelete ? (
                      <form action={deleteMessageAction}>
                        <input type="hidden" name="id" value={row.id} />
                        <ConfirmButton danger message="Delete this message?">Delete</ConfirmButton>
                      </form>
                    ) : null}
                  </div>
                </Td>
              </tr>
            ))}
          </Table>
        </Card>
      ) : null}

      {tab === "trash" ? (
        <Card title="Trash" description="Trashed structured records. Restore or delete permanently.">
          <form action={bulkContentAction}>
            <TrashTable canDelete={canDelete} />
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <select name="bulkAction" className={inputClass} defaultValue="restore">
                <option value="restore">Restore</option>
                {canDelete ? <option value="delete">Delete permanently</option> : null}
              </select>
              <button type="submit" className={btnPrimary}>Apply</button>
            </div>
          </form>
        </Card>
      ) : null}

      {tab !== "messages" ? (
        <div className="mt-5">
          <Card title="Approval workflow activity" description="Latest submissions through Draft → Submitted → Under review → Approved → Published." actions={<Link href="/admin/approvals" className={btnGhost}>Open workflow</Link>}>
            <Table head={["Item", "Type", "Status", "Submitted by", "Updated"]} empty={workflow.length === 0}>
              {workflow.map((row) => (
                <tr key={row.id}>
                  <Td>{row.title}</Td>
                  <Td>{row.entityType}</Td>
                  <Td><Badge tone={row.status === "published" ? "good" : row.status === "rejected" ? "bad" : "warn"}>{row.status}</Badge></Td>
                  <Td>{row.submittedByName ?? "—"}</Td>
                  <Td>{dt(row.createdAt)}</Td>
                </tr>
              ))}
            </Table>
          </Card>
        </div>
      ) : null}
    </>
  );
}

async function TrashTable({ canDelete }: { canDelete: boolean }) {
  const rows = await db.select().from(contentItems).where(sqlTrash()).limit(50);
  if (rows.length === 0) return <p className="py-8 text-center text-sm text-brand-500 dark:text-slate-500">Trash is empty.</p>;
  return (
    <Table head={["Select", "Title", "Type", "Trashed"]}>
      {rows.map((row) => (
        <tr key={row.id}>
          <Td><input type="checkbox" name="selected" value={row.id} className="h-4 w-4 accent-brand-700" /></Td>
          <Td>{row.title}</Td>
          <Td>{row.type}</Td>
          <Td>{dt(row.deletedAt)}</Td>
        </tr>
      ))}
    </Table>
  );
}

function sqlTrash() {
  return sql`${contentItems.deletedAt} is not null`;
}

