import Link from "next/link";
import { Alert, PageHeader, Stat } from "@/components/admin/kit";
import { SyncNote } from "@/components/admin/sync-note";
import { ListManager, type ListConfig } from "@/components/admin/collections/list-manager";
import { requirePerm } from "@/lib/admin/auth";
import { can } from "@/lib/admin/rbac";
import { listForAdmin } from "@/lib/admin/site-lists";

export const metadata = { title: "Reports & publications" };
export const dynamic = "force-dynamic";

const CONFIG: ListConfig = {
  kind: "document",
  noun: "publication",
  plural: "publications",
  addLabel: "Add publication",
  importLabel: "Import the current publications",
  emptyTitle: "The publications list is still showing what shipped with the site.",
  emptyText: "Import them to edit every title, date and PDF link yourself.",
  showImage: true,
  imageLabel: "Cover picture",
  showCategory: true,
  categoryLabel: "Type",
  categoryHint: "Report, Publication, Impact Assessment, Seed Systems…",
  showRegion: false,
  regionLabel: "Country",
  showSummary: false,
  summaryLabel: "Summary",
  showBody: false,
  bodyLabel: "Description",
  urlLabel: "PDF download link",
  urlHint: "Upload the PDF in the Media library, then paste its address here.",
  showDate: true,
  dateLabel: "Published on",
  showClosing: false,
  showHref: false,
  showStatus: false,
  showImages: false,
  describeFields: ["category", "date"],
  viewPath: "/reports-and-publications",
  describeFallback: "No type set",
};

/** Admin → Reports & publications. */
export default async function ReportsPage() {
  const user = await requirePerm("content", "view");
  const items = await listForAdmin("document");
  const canCreate = can(user.permissions, "content", "create");
  const canEdit = can(user.permissions, "content", "edit");
  const canDelete = can(user.permissions, "content", "delete");

  return (
    <>
      <PageHeader
        title="Reports & publications"
        crumbs={["Content", "Reports & publications"]}
        description="Every report and publication listed on the website, with its cover picture and PDF download link."
        actions={
          <>
            <a className="page-title-action" href="/reports-and-publications" target="_blank" rel="noreferrer">
              View page
            </a>
            <Link className="page-title-action" href="/admin/media">
              Media library
            </Link>
          </>
        }
      />
      {items.length === 0 ? (
        <Alert tone="warn" title="The public page is still showing the publications that shipped with the site.">
          Import them below to take control of each title, date and download link. Until you do, nothing on the website changes.
        </Alert>
      ) : null}
      <div className="wp-stat-grid">
        <Stat label="Publications" value={items.length} hint={`${items.filter((i) => i.enabled).length} shown on the site`} />
        <Stat label="Types" value={new Set(items.map((i) => i.category).filter(Boolean)).size} hint="Report, Publication…" />
        <Stat label="With a PDF" value={items.filter((i) => i.url).length} hint="Downloadable from the site" />
        <Stat label="Public address" value="/reports-and-publications" hint="In the main menu" />
      </div>
      <SyncNote type="document" label="Publications" count={items.length} publicHref="/reports-and-publications" publicLabel="Reports & Publications" canRestore={canEdit} />
      <ListManager config={CONFIG} items={items} canCreate={canCreate} canEdit={canEdit} canDelete={canDelete} />
    </>
  );
}
