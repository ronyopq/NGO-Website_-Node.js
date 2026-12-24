import Link from "next/link";
import { Alert, PageHeader, Stat } from "@/components/admin/kit";
import { SyncNote } from "@/components/admin/sync-note";
import { ListManager, type ListConfig } from "@/components/admin/collections/list-manager";
import { requirePerm } from "@/lib/admin/auth";
import { can } from "@/lib/admin/rbac";
import { listForAdmin } from "@/lib/admin/site-lists";

export const metadata = { title: "Donors & Partners" };
export const dynamic = "force-dynamic";

const CONFIG: ListConfig = {
  kind: "partner",
  noun: "partner",
  plural: "partners",
  addLabel: "Add partner",
  importLabel: "Import the current partners",
  emptyTitle: "No partners yet.",
  emptyText: "Add the first one — a name, a logo and an optional link to their website.",
  showImage: true,
  imageLabel: "Logo",
  showCategory: true,
  categoryLabel: "Type",
  categoryHint: "Donor, Partner, Implementation partner…",
  showRegion: false,
  regionLabel: "Country",
  showSummary: false,
  summaryLabel: "Description",
  showBody: false,
  bodyLabel: "Description",
  urlLabel: "Website",
  urlHint: "Optional. Their logo on the site links to this address.",
  showDate: false,
  dateLabel: "Date",
  showClosing: false,
  showHref: false,
  showStatus: false,
  showImages: false,
  describeFields: ["category"],
  viewPath: "/donors-and-partners",
  describeFallback: "Partner",
};

/** Admin → Donors & Partners. The logo wall on /donors-and-partners. */
export default async function PartnersPage() {
  const user = await requirePerm("content", "view");
  const items = await listForAdmin("partner");
  const canCreate = can(user.permissions, "content", "create");
  const canEdit = can(user.permissions, "content", "edit");
  const canDelete = can(user.permissions, "content", "delete");

  return (
    <>
      <PageHeader
        title="Donors & Partners"
        crumbs={["Content", "Donors & Partners"]}
        description="Every logo on the Donors & Partners page. Add a donor or partner, upload their logo, set the order, or hide one without deleting it."
        actions={
          <>
            <a className="page-title-action" href="/donors-and-partners" target="_blank" rel="noreferrer">
              View page
            </a>
            <Link className="page-title-action" href="/admin/media">
              Media library
            </Link>
          </>
        }
      />
      <div className="wp-stat-grid">
        <Stat label="Partners" value={items.length} hint={`${items.filter((i) => i.enabled).length} shown on the site`} />
        <Stat label="With a logo" value={items.filter((i) => i.image).length} hint="Displayed on the page" />
        <Stat label="With a website" value={items.filter((i) => i.url).length} hint="Their logo becomes a link" />
        <Stat label="Types" value={new Set(items.map((i) => i.category).filter(Boolean)).size} hint="Donor, Partner…" />
      </div>
      <SyncNote type="partner" label="Partners" count={items.length} publicHref="/donors-and-partners" publicLabel="Donors & Partners" canRestore={canEdit} />
      <Alert tone="info" title="Names and logos">
        The 50 logos that came with the website are listed below in the order the public page shows them. Most of them arrived
        without a readable name, so they are called “Partner 01”, “Partner 02”… — click any row to type the real organisation name and,
        if you like, their website address, which turns the logo into a link. Use the arrows to change the order, or “Hide from the
        site” to take a logo off the page without deleting it.
      </Alert>

      <ListManager config={CONFIG} items={items} canCreate={canCreate} canEdit={canEdit} canDelete={canDelete} />
    </>
  );
}
