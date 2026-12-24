import Link from "next/link";
import { Alert, PageHeader, Stat } from "@/components/admin/kit";
import { SyncNote } from "@/components/admin/sync-note";
import { ThematicManager } from "@/components/admin/collections/thematic-manager";
import { requirePerm } from "@/lib/admin/auth";
import { can } from "@/lib/admin/rbac";
import { listThematicForAdmin } from "@/lib/admin/collections";

export const metadata = { title: "Thematic areas" };
export const dynamic = "force-dynamic";

/** Admin → Thematic areas. The programme areas shown on /thematic-areas. */
export default async function ThematicPage() {
  const user = await requirePerm("content", "view");
  const areas = await listThematicForAdmin();
  const canCreate = can(user.permissions, "content", "create");
  const canEdit = can(user.permissions, "content", "edit");
  const canDelete = can(user.permissions, "content", "delete");
  const shown = areas.filter((a) => a.enabled).length;

  return (
    <>
      <PageHeader
        title="Thematic areas"
        crumbs={["Content", "Thematic areas"]}
        description="The programme areas of the foundation. Each one has its own page with a banner, a picture and its own wording."
        actions={
          <>
            <a className="page-title-action" href="/thematic-areas" target="_blank" rel="noreferrer">
              View thematic areas
            </a>
            <Link className="page-title-action" href="/admin/pages">
              All pages
            </Link>
          </>
        }
      />

      {areas.length === 0 ? (
        <Alert tone="warn" title="The thematic pages are still showing the areas that shipped with the site.">
          Import them below to take control of every title, picture and paragraph. Until you do, the public pages are unchanged.
        </Alert>
      ) : null}

      <div className="wp-stat-grid">
        <Stat label="Areas" value={areas.length} hint={`${shown} shown on the site`} />
        <Stat label="Hidden" value={areas.length - shown} hint="Saved but not published" />
        <Stat label="With a picture" value={areas.filter((a) => a.image).length} hint="Shown at the top of each page" />
        <Stat label="Public address" value="/thematic-areas" hint="Listed in the main menu" />
      </div>

      <SyncNote type="thematic" label="Thematic areas" count={areas.length} publicHref="/thematic-areas" publicLabel="Thematic Areas" canRestore={canEdit} />
      <ThematicManager areas={areas} canCreate={canCreate} canEdit={canEdit} canDelete={canDelete} />
    </>
  );
}
