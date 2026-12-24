import Link from "next/link";
import { Alert, Card, PageHeader, Stat } from "@/components/admin/kit";
import { SyncNote } from "@/components/admin/sync-note";
import { TeamManager } from "@/components/admin/team/team-manager";
import { requirePerm } from "@/lib/admin/auth";
import { can } from "@/lib/admin/rbac";
import { listTeamForAdmin, teamCountries } from "@/lib/admin/team";

export const metadata = { title: "Team" };
export const dynamic = "force-dynamic";

/**
 * Admin → Team.
 *
 * The people shown on About us → Our Leadership. Each person has a photo, a
 * role, a biography and a position in the list; leaders can be featured above
 * the grid and anybody can be hidden without being deleted.
 */
export default async function TeamPage() {
  const user = await requirePerm("content", "view");
  const [members, countries] = await Promise.all([listTeamForAdmin(), teamCountries()]);

  const canCreate = can(user.permissions, "content", "create");
  const canEdit = can(user.permissions, "content", "edit");
  const canDelete = can(user.permissions, "content", "delete");

  const shown = members.filter((m) => m.enabled).length;
  const featured = members.filter((m) => m.featured).length;

  return (
    <>
      <PageHeader
        title="Team"
        crumbs={["Content", "Team"]}
        description="The people shown on the Our Leadership page. Add, edit, reorder, feature or hide anybody — the public page updates immediately."
        actions={
          <>
            <a className="page-title-action" href="/about-us/our-leadership" target="_blank" rel="noreferrer">
              View team page
            </a>
            <Link className="page-title-action" href="/admin/site-content">
              Site content
            </Link>
          </>
        }
      />

      {members.length === 0 ? (
        <Alert tone="warn" title="The team page is still showing the people that shipped with the site.">
          Import them below to take control of each person — photo, role, biography and order. Until you do, the public page keeps showing the
          original list and nothing is broken.
        </Alert>
      ) : null}

      <div className="wp-stat-grid">
        <Stat label="People" value={members.length} hint={`${shown} shown on the site`} />
        <Stat label="Featured leaders" value={featured} hint="Shown above the team grid" />
        <Stat label="Countries" value={countries.length} hint={countries.slice(0, 3).join(", ") || "Not set"} />
        <Stat label="Hidden" value={members.length - shown} hint="Saved but not published" />
      </div>

      <SyncNote type="team" label="Team" count={members.length} publicHref="/about-us/our-leadership" publicLabel="Our Leadership" canRestore={canEdit} />
      <TeamManager
        members={members.map((m) => ({
          id: m.id,
          name: m.name,
          slug: m.slug,
          role: m.role,
          bio: m.bio,
          image: m.image,
          country: m.country,
          group: m.group,
          email: m.email,
          linkedin: m.linkedin,
          featured: m.featured,
          enabled: m.enabled,
          sortOrder: m.sortOrder,
        }))}
        countries={countries}
        canCreate={canCreate}
        canEdit={canEdit}
        canDelete={canDelete}
      />
    </>
  );
}
