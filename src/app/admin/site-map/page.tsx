import Link from "next/link";
import { Badge, Card, PageHeader, Stat } from "@/components/admin/kit";
import { requirePerm } from "@/lib/admin/auth";
import { buildSiteMap } from "@/lib/admin/site-map";
import { ensureSiteMaterialised, isMaterialised } from "@/lib/admin/materialise";

export const metadata = { title: "Everything on your website" };
export const dynamic = "force-dynamic";

/**
 * Admin → Site map.
 *
 * One screen that answers “what is on my website, and where do I change it?”.
 * Every public page and every list, with the number of items it is rendering
 * right now and a direct link to the admin screen that owns it.
 */
export default async function SiteMapPage() {
  const user = await requirePerm("content", "view");
  await ensureSiteMaterialised();
  const [groups, materialised] = await Promise.all([buildSiteMap(), isMaterialised()]);

  const entries = groups.flatMap((g) => g.entries);
  const lists = entries.filter((e) => e.kind === "list");
  const pages = entries.filter((e) => e.kind !== "settings");
  const totalItems = lists.reduce((n, e) => n + (e.count ?? 0), 0);
  // Projects ship empty — the public page deliberately shows "coming soon".
  const empty = Array.from(
    new Set(lists.filter((e) => (e.count ?? 0) === 0 && !e.note).map((e) => e.label)),
  );

  return (
    <>
      <PageHeader
        title="Everything on your website"
        crumbs={["Content", "Everything on your website"]}
        description="Every page and every list the public website shows, and exactly where each one is edited. The counts below are live — they are what visitors see right now."
        actions={
          <>
            <a className="page-title-action" href="/" target="_blank" rel="noreferrer">
              Open the website
            </a>
            <Link className="page-title-action" href="/admin/site-content">
              Edit homepage content
            </Link>
          </>
        }
      />

      <div className="wp-stat-grid">
        <Stat label="Public pages" value={pages.length} hint="Every one of them is editable" />
        <Stat label="Editable lists" value={lists.length} hint={`${totalItems} items in total`} />
        <Stat
          label="Lists with nothing in them"
          value={empty.length}
          hint={empty.length === 0 ? "Nothing is missing — the website and the admin match" : empty.join(", ")}
        />
        <Stat label="Source" value={materialised ? "Database" : "Shipped copy"} hint={materialised ? "The admin and the website always agree" : "Will be written to the database on first load"} />
      </div>

      {groups.map((group) => (
        <Card key={group.key} title={group.label} description={group.description}>
          <div className="wp-sitemap">
            {group.entries.map((entry) => (
              <div className="wp-sitemap-row" key={`${group.key}-${entry.label}-${entry.href}`}>
                <div className="wp-sitemap-main">
                  <div className="wp-sitemap-title">
                    <a href={entry.href} target="_blank" rel="noreferrer">
                      {entry.label}
                    </a>
                    {typeof entry.count === "number" ? (
                      <Badge tone={entry.count > 0 ? "good" : "warn"}>
                        {entry.count} {entry.count === 1 ? "item" : "items"}
                      </Badge>
                    ) : null}
                    {entry.kind === "settings" ? <Badge tone="neutral">Settings</Badge> : null}
                  </div>
                  <code className="wp-sitemap-url">{entry.href}</code>
                  {entry.note ? <p className="wp-sitemap-note">{entry.note}</p> : null}
                </div>
                <div className="wp-sitemap-actions">
                  <Link className="button button-primary" href={entry.adminHref}>
                    Edit in {entry.adminLabel}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </Card>
      ))}
    </>
  );
}
