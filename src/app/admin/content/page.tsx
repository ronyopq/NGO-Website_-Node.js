import Link from "next/link";
import type { Metadata } from "next";
import { asc, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { contentItems, departments, messages, revisions, stories, workflowItems } from "@/db/schema";
import { requirePerm } from "@/lib/admin/auth";
import { can, CONTENT_TYPES, type ContentTypeKey } from "@/lib/admin/rbac";
import { listContent, listStories, storyStatusCounts } from "@/lib/admin/content";
import {
  bulkContentAction,
  deleteMessageAction,
  markMessageHandledAction,
  saveContentItemAction,
} from "@/app/admin/actions";
import { ActionForm } from "@/components/admin/action-form";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { Alert, Badge, Card, Field, Pagination, Table, Tabs, Td, dt, inputClass } from "@/components/admin/kit";
import { SelectAllCheckbox } from "@/components/admin/wp/list-table";
import { PostRowActions } from "@/components/admin/wp/post-row-actions";
import { bulkPostsAction, emptyTrashAction, restoreRevisionAction } from "@/app/admin/site-actions";
import { PostEditorForm, type EditorPost } from "@/components/admin/wp/post-editor";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Posts" };

const POST_CATEGORIES = ["Blog", "News", "Story", "Report", "Press release", "Event"];
const POST_REGIONS = ["Global", "Bangladesh", "Africa", "Kenya", "Asia"];

export default async function ContentPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; type?: string; q?: string; page?: string; status?: string; edit?: string; new?: string }>;
}) {
  const viewer = await requirePerm("content", "view");
  const params = await searchParams;
  // Older links and the ⌘K search palette address screens with ?type=… — honour both spellings.
  const typeKeys = Object.keys(CONTENT_TYPES) as ContentTypeKey[];
  const rawTab = params.tab ?? params.type ?? "posts";
  const tab = rawTab === "story" || rawTab === "stories" ? "posts" : rawTab;
  const page = Number(params.page ?? 1) || 1;
  const status = params.status ?? "all";
  const canCreate = can(viewer.permissions, "content", "create");
  const canEdit = can(viewer.permissions, "content", "edit");
  const canDelete = can(viewer.permissions, "content", "delete");
  const canPublish = can(viewer.permissions, "content", "publish");

  const isStructured = typeKeys.includes(tab as ContentTypeKey);
  const type = isStructured ? (tab as ContentTypeKey) : undefined;

  const editId = Number(params.edit ?? 0);
  const createNew = params.new === "1";

  const [departmentRows, workflow] = await Promise.all([
    db.select().from(departments).orderBy(asc(departments.name)),
    db.select().from(workflowItems).orderBy(desc(workflowItems.createdAt)).limit(10),
  ]);

  const structured = type ? await listContent({ type, search: params.q, page, status }) : null;
  const storyList = tab === "posts" ? await listStories(params.q, page, 20, status) : null;
  const storyCounts = tab === "posts" ? await storyStatusCounts() : { all: 0, published: 0, draft: 0, trash: 0 };
  const enquiryRows = tab === "messages" ? await db.select().from(messages).orderBy(desc(messages.createdAt)).limit(50) : [];
  const revisionRows = editId ? await db.select().from(revisions).where(eq(revisions.entityId, editId)).orderBy(desc(revisions.createdAt)).limit(5) : [];

  /* ---------------------------------------------------------------- *
   * WordPress post editor: /admin/content?tab=posts&new=1 | &edit=<id>
   * ---------------------------------------------------------------- */
  if (tab === "posts" && (createNew || editId > 0)) {
    const rows = editId > 0 ? await db.select().from(stories).where(eq(stories.id, editId)).limit(1) : [];
    const row = rows[0];
    const post: EditorPost | null = row
      ? {
          id: row.id,
          title: row.title,
          slug: row.slug,
          excerpt: row.excerpt,
          body: row.body,
          category: row.category,
          country: row.country,
          imageUrl: row.imageUrl,
          author: row.author,
          featured: row.featured,
          published: row.published,
          publishedAt: row.publishedAt ? dt(row.publishedAt) : null,
          createdAt: dt(row.createdAt),
        }
      : null;

    if (editId > 0 && !post) {
      return (
        <>
          <h1 className="wp-heading-inline">Post not found</h1>
          <hr className="wp-header-end" />
          <div className="notice notice-error inline">
            <p>That post no longer exists — it may have been deleted.</p>
          </div>
          <p>
            <Link href="/admin/content?tab=posts" className="button">
              Back to All Posts
            </Link>
          </p>
        </>
      );
    }

    if ((createNew && !canCreate) || (editId > 0 && !canEdit)) {
      return (
        <>
          <h1 className="wp-heading-inline">{createNew ? "Add New Post" : "Edit Post"}</h1>
          <hr className="wp-header-end" />
          <div className="notice notice-error inline">
            <p>Sorry, you are not allowed to {createNew ? "create" : "edit"} posts.</p>
          </div>
          <p>
            <Link href="/admin/content?tab=posts" className="button">
              Back to All Posts
            </Link>
          </p>
        </>
      );
    }

    return (
      <>
        <h1 className="wp-heading-inline">{post ? "Edit Post" : "Add New Post"}</h1>
        <p className="wp-heading-actions" style={{ display: "inline-flex", marginLeft: 8 }}>
          <Link href="/admin/content?tab=posts" className="page-title-action">
            All Posts
          </Link>
          {post ? (
            <Link href={`/blogs-and-articles/${post.slug}`} target="_blank" className="page-title-action">
              View Post
            </Link>
          ) : null}
        </p>
        <hr className="wp-header-end" />

        <PostEditorForm
          post={post}
          categories={post && !POST_CATEGORIES.includes(post.category) ? [post.category, ...POST_CATEGORIES] : POST_CATEGORIES}
          countries={post && !POST_REGIONS.includes(post.country) ? [post.country, ...POST_REGIONS] : POST_REGIONS}
          defaultAuthor={viewer.fullName}
          canPublish={canPublish}
          canDelete={canDelete}
        />

        {revisionRows.length > 0 ? (
          <div className="postbox" style={{ marginTop: 20 }}>
            <div className="postbox-header">
              <h2 className="hndle">Revisions</h2>
            </div>
            <div className="inside">
              <Table head={["When", "User", "Note", "Action"]} empty={revisionRows.length === 0}>
                {revisionRows.map((rev) => (
                  <tr key={rev.id}>
                    <Td>{dt(rev.createdAt)}</Td>
                    <Td>{rev.username}</Td>
                    <Td>{rev.note ?? "—"}</Td>
                    <Td>
                      {canEdit ? (
                        <ConfirmButton message="Restore this version? The current text will be replaced." className="button button-small" formAction={restoreRevisionAction}>
                          Restore
                          <input type="hidden" name="id" value={rev.id} />
                        </ConfirmButton>
                      ) : (
                        "—"
                      )}
                    </Td>
                  </tr>
                ))}
              </Table>
            </div>
          </div>
        ) : null}
      </>
    );
  }

  /* ---------------------------------------------------------------- *
   * WordPress "Posts" list table
   * ---------------------------------------------------------------- */
  if (tab === "posts" && storyList) {
    const statusLink = (key: string, label: string, count: number) => (
      <li key={key}>
        <Link
          href={key === "all" ? "/admin/content?tab=posts" : `/admin/content?tab=posts&status=${key}`}
          className={status === key ? "current" : undefined}
          aria-current={status === key ? "page" : undefined}
        >
          {label} <span className="count">({count})</span>
        </Link>
      </li>
    );

    const querySuffix = `&tab=posts${params.q ? `&q=${encodeURIComponent(params.q)}` : ""}${status !== "all" ? `&status=${status}` : ""}`;

    return (
      <>
        <h1 className="wp-heading-inline">Posts</h1>
        {canCreate ? (
          <Link href="/admin/content?tab=posts&new=1" className="page-title-action">
            Add New
          </Link>
        ) : null}
        <hr className="wp-header-end" />

        <div className="wp-list-header">
          <ul className="subsubsub">
            {statusLink("all", "All", storyCounts.all)}
            {statusLink("published", "Published", storyCounts.published)}
            {statusLink("draft", "Draft", storyCounts.draft)}
            {canDelete ? statusLink("trash", "Trash", storyCounts.trash) : null}
          </ul>

          <form method="get" className="search-box">
            <input type="hidden" name="tab" value="posts" />
            {status !== "all" ? <input type="hidden" name="status" value={status} /> : null}
            <label htmlFor="post-search-input">Search Posts</label>
            <input id="post-search-input" type="search" name="q" defaultValue={params.q ?? ""} />
            <button type="submit" className="button">
              Search Posts
            </button>
          </form>
        </div>

        <form action={bulkPostsAction}>
          <div className="tablenav top">
            <div className="actions">
              <label htmlFor="bulk-action-selector-top" className="wp-screen-reader-text">
                Select bulk action
              </label>
              <select id="bulk-action-selector-top" name="bulkAction" defaultValue="">
                <option value="">Bulk actions</option>
                {status === "trash" ? (
                  <>
                    <option value="restore">Restore</option>
                    {canDelete ? <option value="delete">Delete permanently</option> : null}
                  </>
                ) : (
                  <>
                    {canPublish ? <option value="publish">Publish</option> : null}
                    {canEdit ? <option value="draft">Switch to draft</option> : null}
                    {canCreate ? <option value="duplicate">Duplicate</option> : null}
                    {canDelete ? <option value="trash">Move to Trash</option> : null}
                  </>
                )}
              </select>
              <button type="submit" className="button" disabled={!canEdit}>
                Apply
              </button>
            </div>
            <span className="displaying-num">
              {storyList.total} item{storyList.total === 1 ? "" : "s"}
              {status === "trash" && storyList.total > 0 && canDelete ? (
                <>
                  {" · "}
                  <ConfirmButton
                    message={`Permanently delete all ${storyList.total} post(s) in the trash? This cannot be undone.`}
                    className="button-link-delete"
                    formAction={emptyTrashAction}
                  >
                    Empty Trash
                  </ConfirmButton>
                  <input type="hidden" name="scope" value="posts" />
                </>
              ) : null}
            </span>
          </div>

          <div className="wp-table-wrap">
            <table className="wp-list-table widefat striped">
              <thead>
                <tr>
                  <td className="manage-column column-cb check-column">
                    <SelectAllCheckbox />
                  </td>
                  <th scope="col" className="column-title">
                    Title
                  </th>
                  <th scope="col">Author</th>
                  <th scope="col">Categories</th>
                  <th scope="col">Region</th>
                  <th scope="col">Date</th>
                </tr>
              </thead>
              <tbody>
                {storyList.rows.length === 0 ? (
                  <tr>
                    <td className="no-items" colSpan={6}>
                      {status === "trash" ? (
                        "The trash is empty."
                      ) : (
                        <>
                          No posts found.{" "}
                          {canCreate ? <Link href="/admin/content?tab=posts&new=1">Write your first post</Link> : null}
                        </>
                      )}
                    </td>
                  </tr>
                ) : (
                  storyList.rows.map((row) => (
                    <tr key={row.id}>
                      <th scope="row" className="check-column" data-colname="Select">
                        <input type="checkbox" name="selected" value={row.id} aria-label={`Select ${row.title}`} />
                      </th>
                      <td className="column-title" data-colname="Title">
                        <strong>
                          {canEdit && !row.deletedAt ? (
                            <Link href={`/admin/content?tab=posts&edit=${row.id}`} className="row-title">
                              {row.title}
                            </Link>
                          ) : (
                            row.title
                          )}
                        </strong>
                        {row.deletedAt ? <span className="post-state">Trashed</span> : row.published ? null : <span className="post-state">Draft</span>}
                        {row.featured ? <span className="post-state">Featured</span> : null}
                        <span className="row-slug">/{row.slug}</span>
                        <PostRowActions
                          id={row.id}
                          title={row.title}
                          slug={row.slug}
                          category={row.category}
                          country={row.country}
                          published={row.published}
                          featured={row.featured}
                          trashed={Boolean(row.deletedAt)}
                          canEdit={canEdit}
                          canCreate={canCreate}
                          canDelete={canDelete}
                          categories={POST_CATEGORIES}
                          countries={POST_REGIONS}
                        />
                      </td>
                      <td data-colname="Author">{row.author}</td>
                      <td data-colname="Categories">{row.category}</td>
                      <td data-colname="Region">{row.country}</td>
                      <td data-colname="Date">
                        {row.deletedAt ? (
                          <>
                            Trashed
                            <br />
                            {dt(row.deletedAt)}
                          </>
                        ) : row.published ? (
                          <>
                            Published
                            <br />
                            {dt(row.publishedAt)}
                          </>
                        ) : (
                          <>
                            Last Modified
                            <br />
                            {dt(row.updatedAt ?? row.createdAt)}
                          </>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              <tfoot>
                <tr>
                  <td className="manage-column column-cb check-column" />
                  <th scope="col">Title</th>
                  <th scope="col">Author</th>
                  <th scope="col">Categories</th>
                  <th scope="col">Region</th>
                  <th scope="col">Date</th>
                </tr>
              </tfoot>

            </table>
          </div>

          <div className="tablenav bottom">
            <div className="actions">
              <span className="displaying-num">
                {storyList.total} item{storyList.total === 1 ? "" : "s"}
              </span>
            </div>
            <Pagination page={storyList.page} pages={storyList.pages} basePath="/admin/content" extra={querySuffix} />
          </div>
        </form>

        {workflow.length > 0 ? (
          <div className="postbox" style={{ marginTop: 20 }}>
            <div className="postbox-header">
              <h2 className="hndle">Waiting for review</h2>
              <span className="postbox-actions">
                <Link href="/admin/approvals">Open the approval queue</Link>
              </span>
            </div>
            <div className="inside">
              <Table head={["Item", "Type", "Status", "Submitted by", "Updated"]} empty={workflow.length === 0}>
                {workflow.slice(0, 5).map((row) => (
                  <tr key={row.id}>
                    <Td>{row.title}</Td>
                    <Td>{row.entityType}</Td>
                    <Td>
                      <Badge tone={row.status === "published" ? "good" : row.status === "rejected" ? "bad" : "warn"}>{row.status}</Badge>
                    </Td>
                    <Td>{row.submittedByName ?? "—"}</Td>
                    <Td>{dt(row.createdAt)}</Td>
                  </tr>
                ))}
              </Table>
            </div>
          </div>
        ) : null}
      </>
    );
  }

  /* ---------------------------------------------------------------- *
   * Structured content types, messages and trash
   * ---------------------------------------------------------------- */
  const screenTitle = type ? CONTENT_TYPES[type].label : tab === "messages" ? "Messages" : "Trash";
  const newHref = type ? `/admin/content?tab=${tab}&new=1` : null;

  return (
    <>
      <h1 className="wp-heading-inline">{screenTitle}</h1>
      {type && canCreate && newHref ? (
        <Link href={newHref} className="page-title-action">
          Add New
        </Link>
      ) : null}
      <hr className="wp-header-end" />

      <Tabs
        tabs={[
          { key: "posts", label: "Posts" },
          ...typeKeys.map((key) => ({ key, label: CONTENT_TYPES[key].label })),
          { key: "messages", label: "Messages" },
          { key: "trash", label: "Trash" },
        ]}
        active={tab}
        basePath="/admin/content"
        param="tab"
      />

      {isStructured && structured ? (
        <div className="wp-columns">
          <Card title={`${screenTitle} (${structured.total})`} description="Structured records with status, department scoping and bulk actions.">
            <form method="get" className="tablenav top" style={{ gap: 6 }}>
              <input type="hidden" name="tab" value={tab} />
              <div className="actions">
                <input name="q" defaultValue={params.q ?? ""} placeholder={`Search ${screenTitle.toLowerCase()}…`} className={inputClass} style={{ width: 200 }} />
                <select name="status" defaultValue={status} className={inputClass} style={{ width: "auto" }}>
                  <option value="all">All statuses</option>
                  {["published", "draft", "pending_review", "archived"].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <button type="submit" className="button">
                  Filter
                </button>
              </div>
            </form>
            <form action={bulkContentAction}>
              <Table head={["Select", "Title", "Status", "Region", "Created", ""]} empty={structured.rows.length === 0}>
                {structured.rows.map((row) => (
                  <tr key={row.id}>
                    <Td>
                      <input type="checkbox" name="selected" value={row.id} aria-label={`Select ${row.title}`} />
                    </Td>
                    <Td>
                      <Link href={`/admin/content?tab=${tab}&edit=${row.id}`} style={{ fontWeight: 600 }}>
                        {row.title}
                      </Link>
                      {row.summary ? <span className="row-slug">{row.summary.slice(0, 90)}</span> : null}
                    </Td>
                    <Td>
                      <Badge tone={row.status === "published" ? "good" : row.status === "pending_review" ? "warn" : "neutral"}>{row.status}</Badge>
                    </Td>
                    <Td>{row.region ?? row.category ?? "—"}</Td>
                    <Td>{dt(row.createdAt)}</Td>
                    <Td>
                      <div className="row-actions" style={{ opacity: 1 }}>
                        <Link href={`/admin/content?tab=${tab}&edit=${row.id}`}>Edit</Link>
                        {row.status === "draft" ? <span className="sep"> | draft</span> : null}
                      </div>
                    </Td>
                  </tr>
                ))}
              </Table>
              <div className="tablenav bottom">
                <div className="actions">
                  <select name="bulkAction" className={inputClass} defaultValue="publish" style={{ width: "auto" }}>
                    <option value="publish">Publish</option>
                    <option value="unpublish">Unpublish</option>
                    <option value="submit_for_approval">Submit for approval</option>
                    <option value="trash">Move to trash</option>
                    <option value="restore">Restore from trash</option>
                    {canDelete ? <option value="delete">Delete permanently</option> : null}
                  </select>
                  <button type="submit" className="button button-primary">
                    Apply to selected
                  </button>
                </div>
              </div>
            </form>
            <Pagination page={structured.page} pages={structured.pages} basePath="/admin/content" extra={`&tab=${tab}${params.q ? `&q=${encodeURIComponent(params.q)}` : ""}`} />
          </Card>

          {canCreate || canEdit ? (
            <Card title={editId ? `Edit ${screenTitle.toLowerCase()}` : `Add ${screenTitle.toLowerCase()}`} description="Changes are stored in the revision history before they are applied.">
              <ActionForm action={saveContentItemAction} submitLabel={editId ? "Save" : "Create"}>
                <input type="hidden" name="type" value={tab} />
                {editId ? <input type="hidden" name="id" value={editId} /> : null}
                <Field label="Title">
                  <input name="title" required className={inputClass} />
                </Field>
                <Field label="Slug">
                  <input name="slug" className={inputClass} />
                </Field>
                <Field label="Summary">
                  <textarea name="summary" rows={3} className={inputClass} />
                </Field>
                <Field label="Body">
                  <textarea name="body" rows={6} className={inputClass} />
                </Field>
                <Field label="Image URL">
                  <input name="imageUrl" className={inputClass} />
                </Field>
                <div className="wp-field-row">
                  <Field label="Category">
                    <input name="category" className={inputClass} />
                  </Field>
                  <Field label="Region">
                    <input name="region" className={inputClass} />
                  </Field>
                </div>
                <Field label="Owning department" hint="Restricts visibility to that department.">
                  <select name="departmentId" className={inputClass} defaultValue="">
                    <option value="">Unrestricted</option>
                    {departmentRows.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </Field>
                <div className="wp-field-row">
                  <Field label="Status">
                    <select name="status" className={inputClass} defaultValue="draft">
                      {["draft", "published", "pending_review", "archived"].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Sort order">
                    <input name="sortOrder" type="number" defaultValue={0} className={inputClass} />
                  </Field>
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
                <Td>
                  <span style={{ display: "block", fontWeight: 600 }}>{row.name}</span>
                  <span className="row-slug">{row.email}</span>
                </Td>
                <Td>{row.subject}</Td>
                <Td className="wp-cell-narrow">{row.message.slice(0, 160)}</Td>
                <Td>
                  <Badge tone={row.handled ? "good" : "warn"}>{row.handled ? "handled" : "pending"}</Badge>
                </Td>
                <Td>
                  <div className="row-actions" style={{ opacity: 1 }}>
                    {canEdit ? (
                      <form action={markMessageHandledAction} style={{ display: "inline" }}>
                        <input type="hidden" name="id" value={row.id} />
                        <ConfirmButton message="Mark this message as handled?" className="button-link-delete">
                          {row.handled ? "Reopen" : "Handle"}
                        </ConfirmButton>
                      </form>
                    ) : null}
                    {canEdit && canDelete ? <span className="sep"> | </span> : null}
                    {canDelete ? (
                      <form action={deleteMessageAction} style={{ display: "inline" }}>
                        <input type="hidden" name="id" value={row.id} />
                        <ConfirmButton danger message="Delete this message? This cannot be undone.">
                          Delete
                        </ConfirmButton>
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
            <TrashTable />
            <div className="tablenav bottom">
              <div className="actions">
                <select name="bulkAction" className={inputClass} defaultValue="restore" style={{ width: "auto" }}>
                  <option value="restore">Restore</option>
                  {canDelete ? <option value="delete">Delete permanently</option> : null}
                </select>
                <button type="submit" className="button button-primary">
                  Apply
                </button>
              </div>
            </div>
          </form>
        </Card>
      ) : null}

      {tab !== "messages" && tab !== "trash" ? (
        <div style={{ marginTop: 20 }}>
          <Card
            title="Approval workflow activity"
            description="Latest submissions through Draft → Submitted → Under review → Approved → Published."
            actions={
              <Link href="/admin/approvals" className="button">
                Open workflow
              </Link>
            }
          >
            <Table head={["Item", "Type", "Status", "Submitted by", "Updated"]} empty={workflow.length === 0}>
              {workflow.map((row) => (
                <tr key={row.id}>
                  <Td>{row.title}</Td>
                  <Td>{row.entityType}</Td>
                  <Td>
                    <Badge tone={row.status === "published" ? "good" : row.status === "rejected" ? "bad" : "warn"}>{row.status}</Badge>
                  </Td>
                  <Td>{row.submittedByName ?? "—"}</Td>
                  <Td>{dt(row.createdAt)}</Td>
                </tr>
              ))}
            </Table>
          </Card>
        </div>
      ) : null}

      {type && !canCreate && !canEdit ? (
        <Alert tone="warn" title="Read-only access">
          Your role can view this content but not change it.
        </Alert>
      ) : null}
    </>
  );
}

async function TrashTable() {
  const rows = await db
    .select()
    .from(contentItems)
    .where(sql`${contentItems.deletedAt} is not null`)
    .limit(50);
  if (rows.length === 0) return <p className="wp-empty">Trash is empty.</p>;
  return (
    <Table head={["Select", "Title", "Type", "Trashed"]}>
      {rows.map((row) => (
        <tr key={row.id}>
          <Td>
            <input type="checkbox" name="selected" value={row.id} aria-label={`Select ${row.title}`} />
          </Td>
          <Td>{row.title}</Td>
          <Td>{row.type}</Td>
          <Td>{dt(row.deletedAt)}</Td>
        </tr>
      ))}
    </Table>
  );
}
