import Link from "next/link";
import { Alert, PageHeader, Stat } from "@/components/admin/kit";
import { SyncNote } from "@/components/admin/sync-note";
import { ListManager, type ListConfig } from "@/components/admin/collections/list-manager";
import { requirePerm } from "@/lib/admin/auth";
import { can } from "@/lib/admin/rbac";
import { listForAdmin } from "@/lib/admin/site-lists";

export const metadata = { title: "Projects & programmes" };
export const dynamic = "force-dynamic";

const CONFIG: ListConfig = {
  kind: "project",
  noun: "project",
  plural: "projects",
  addLabel: "Add project",
  importLabel: "Import from the website",
  emptyTitle: "No projects have been added yet.",
  emptyText: "Add the first project, or import what the public projects page already shows.",
  showImage: true,
  imageLabel: "Project picture",
  showCategory: true,
  categoryLabel: "Thematic area",
  categoryHint: "The programme area this project belongs to.",
  showRegion: true,
  regionLabel: "Country / region",
  showSummary: true,
  summaryLabel: "Short description",
  showBody: true,
  bodyLabel: "Full description",
  urlLabel: "Project page",
  urlHint: "Optional. A page on this site or an external address.",
  showDate: false,
  dateLabel: "Date",
  showClosing: false,
  showHref: true,
  showStatus: true,
  showImages: false,
  describeFields: ["region", "category"],
  viewPath: "/projects-and-programs",
  describeFallback: "No country set",
};

/** Admin → Projects & programmes. Shown on /projects-and-programs and the country pages. */
export default async function ProjectsPage() {
  const user = await requirePerm("content", "view");
  const items = await listForAdmin("project");
  const canCreate = can(user.permissions, "content", "create");
  const canEdit = can(user.permissions, "content", "edit");
  const canDelete = can(user.permissions, "content", "delete");

  return (
    <>
      <PageHeader
        title="Projects & programmes"
        crumbs={["Content", "Projects"]}
        description="The projects listed on the Projects & Programs page and on the country pages."
        actions={
          <>
            <a className="page-title-action" href="/projects-and-programs" target="_blank" rel="noreferrer">
              View page
            </a>
            <Link className="page-title-action" href="/admin/thematic">
              Thematic areas
            </Link>
          </>
        }
      />
      {items.length === 0 ? (
        <Alert tone="info" title="The public page currently says there are no projects to display.">
          Add your first project below and it appears on the website immediately — no import needed.
        </Alert>
      ) : null}
      <div className="wp-stat-grid">
        <Stat label="Projects" value={items.length} hint={`${items.filter((i) => i.enabled).length} shown on the site`} />
        <Stat label="Countries" value={new Set(items.map((i) => i.region).filter(Boolean)).size} hint="With at least one project" />
        <Stat label="Thematic areas" value={new Set(items.map((i) => i.category).filter(Boolean)).size} hint="Covered by projects" />
        <Stat label="Public address" value="/projects-and-programs" hint="In the main menu" />
      </div>
      <SyncNote type="project" label="Projects" count={items.length} publicHref="/projects-and-programs" publicLabel="Projects & Programs" canRestore={canEdit} />
      <ListManager config={CONFIG} items={items} canCreate={canCreate} canEdit={canEdit} canDelete={canDelete} />
    </>
  );
}
