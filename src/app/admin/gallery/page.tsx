import Link from "next/link";
import { Alert, PageHeader, Stat } from "@/components/admin/kit";
import { SyncNote } from "@/components/admin/sync-note";
import { ListManager, type ListConfig } from "@/components/admin/collections/list-manager";
import { requirePerm } from "@/lib/admin/auth";
import { can } from "@/lib/admin/rbac";
import { listForAdmin } from "@/lib/admin/site-lists";

export const metadata = { title: "Photo gallery" };
export const dynamic = "force-dynamic";

const CONFIG: ListConfig = {
  kind: "album",
  noun: "album",
  plural: "albums",
  addLabel: "Add album",
  importLabel: "Import the current albums",
  emptyTitle: "The gallery is still showing the albums that shipped with the site.",
  emptyText: "Import them to change titles and photographs, or add a new album of your own.",
  showImage: true,
  imageLabel: "Cover photograph",
  showCategory: true,
  categoryLabel: "Section",
  categoryHint: "Photo gallery by default.",
  showRegion: false,
  regionLabel: "Country",
  showSummary: true,
  summaryLabel: "Short description",
  showBody: false,
  bodyLabel: "Description",
  urlLabel: "Album link",
  urlHint: "Optional. Leave empty to show the photographs on this site.",
  showDate: false,
  dateLabel: "Date",
  showClosing: false,
  showHref: false,
  showStatus: false,
  showImages: true,
  describeFields: ["count"],
  viewPath: "/photo-gallery",
  describeFallback: "No photographs yet",
};

/** Admin → Photo gallery. */
export default async function GalleryPage() {
  const user = await requirePerm("content", "view");
  const items = await listForAdmin("album");
  const canCreate = can(user.permissions, "content", "create");
  const canEdit = can(user.permissions, "content", "edit");
  const canDelete = can(user.permissions, "content", "delete");
  const photos = items.reduce((sum, item) => sum + Number((item.extra as { count?: number }).count ?? 0), 0);

  return (
    <>
      <PageHeader
        title="Photo gallery"
        crumbs={["Content", "Photo gallery"]}
        description="The photo albums shown on the Photo Gallery page. Each album has a cover, a title and its photographs."
        actions={
          <>
            <a className="page-title-action" href="/photo-gallery" target="_blank" rel="noreferrer">
              View gallery
            </a>
            <Link className="page-title-action" href="/admin/media">
              Media library
            </Link>
          </>
        }
      />
      {items.length === 0 ? (
        <Alert tone="warn" title="The gallery is still showing the albums that shipped with the site.">
          Import them below to take control of every album. Until you do, nothing on the website changes.
        </Alert>
      ) : null}
      <div className="wp-stat-grid">
        <Stat label="Albums" value={items.length} hint={`${items.filter((i) => i.enabled).length} shown on the site`} />
        <Stat label="Photographs" value={photos} hint="Across every album" />
        <Stat label="With a cover" value={items.filter((i) => i.image).length} hint="Shown on the gallery page" />
        <Stat label="Public address" value="/photo-gallery" hint="In the main menu" />
      </div>
      <SyncNote type="album" label="Albums" count={items.length} publicHref="/photo-gallery" publicLabel="Photo Gallery" canRestore={canEdit} />
      <ListManager config={CONFIG} items={items} canCreate={canCreate} canEdit={canEdit} canDelete={canDelete} />
    </>
  );
}
