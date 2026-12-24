import Link from "next/link";
import { Alert, PageHeader, Stat } from "@/components/admin/kit";
import { SyncNote } from "@/components/admin/sync-note";
import { ListManager, type ListConfig } from "@/components/admin/collections/list-manager";
import { requirePerm } from "@/lib/admin/auth";
import { can } from "@/lib/admin/rbac";
import { listForAdmin } from "@/lib/admin/site-lists";

export const metadata = { title: "EOI & tenders" };
export const dynamic = "force-dynamic";

const CONFIG: ListConfig = {
  kind: "tender",
  noun: "tender",
  plural: "tenders",
  addLabel: "Add tender",
  importLabel: "Import the current tenders",
  emptyTitle: "The tender list is still showing what shipped with the site.",
  emptyText: "Import them to edit every title, date of issue, closing date and document.",
  showImage: false,
  imageLabel: "Picture",
  showCategory: true,
  categoryLabel: "Type",
  categoryHint: "Tender, EOI, Request for Quotation…",
  showRegion: false,
  regionLabel: "Country",
  showSummary: false,
  summaryLabel: "Summary",
  showBody: true,
  bodyLabel: "Details",
  urlLabel: "Document link",
  urlHint: "Upload the PDF in the Media library, then paste its address here.",
  showDate: true,
  dateLabel: "Date of issue",
  showClosing: true,
  showHref: false,
  showStatus: false,
  showImages: false,
  describeFields: ["date", "closing"],
  viewPath: "/eoi-and-tender",
  describeFallback: "No dates set",
  datePrefix: "Issued ",
};

/** Admin → EOI & tenders. */
export default async function TendersPage() {
  const user = await requirePerm("content", "view");
  const items = await listForAdmin("tender");
  const canCreate = can(user.permissions, "content", "create");
  const canEdit = can(user.permissions, "content", "edit");
  const canDelete = can(user.permissions, "content", "delete");

  return (
    <>
      <PageHeader
        title="EOI & tenders"
        crumbs={["Content", "EOI & tenders"]}
        description="The tender and expression-of-interest notices published on the website, with their issue and closing dates."
        actions={
          <>
            <a className="page-title-action" href="/eoi-and-tender" target="_blank" rel="noreferrer">
              View page
            </a>
            <Link className="page-title-action" href="/admin/media">
              Media library
            </Link>
          </>
        }
      />
      {items.length === 0 ? (
        <Alert tone="warn" title="The public page is still showing the tenders that shipped with the site.">
          Import them below to take control of every notice. Until you do, nothing on the website changes.
        </Alert>
      ) : null}
      <div className="wp-stat-grid">
        <Stat label="Notices" value={items.length} hint={`${items.filter((i) => i.enabled).length} shown on the site`} />
        <Stat label="Open" value={items.filter((i) => i.enabled).length} hint="Visible to visitors" />
        <Stat label="With a document" value={items.filter((i) => i.url).length} hint="Downloadable from the site" />
        <Stat label="Public address" value="/eoi-and-tender" hint="In the main menu" />
      </div>
      <SyncNote type="tender" label="Notices" count={items.length} publicHref="/eoi-and-tender" publicLabel="EOI & Tenders" canRestore={canEdit} />
      <ListManager config={CONFIG} items={items} canCreate={canCreate} canEdit={canEdit} canDelete={canDelete} />
    </>
  );
}
