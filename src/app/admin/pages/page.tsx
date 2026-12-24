import Link from "next/link";
import { Alert, Badge, Card, PageHeader, Stat, Td, Table } from "@/components/admin/kit";
import { PageEditor } from "@/components/admin/pages/page-editor";
import { requirePerm } from "@/lib/admin/auth";
import { can } from "@/lib/admin/rbac";
import { listPageStates, shippedPageBody } from "@/lib/admin/pages";
import { DEFAULT_SITE_CONTENT } from "@/lib/site-content";
import { getSiteContent } from "@/lib/site-content";

export const metadata = { title: "Pages" };
export const dynamic = "force-dynamic";

/**
 * Admin → Pages.
 *
 * Every public page of the website in one list. Interior pages can be rewritten
 * here — title, banner image, intro line, the whole body, and whether the green
 * call-to-action band closes the page. Pages that are driven by a manager
 * (Team, FAQ, Thematic areas, Posts) link straight to it instead.
 */
export default async function PagesPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const user = await requirePerm("content", "view");
  const params = await searchParams;
  const [states, content] = await Promise.all([listPageStates(), getSiteContent()]);

  const canEdit = can(user.permissions, "content", "edit");
  const editedCount = states.filter((s) => s.edited).length;
  const bodyEditable = states.filter((s) => s.entry.editableBody);

  const selectedPath = params.page;
  const selected = selectedPath ? states.find((s) => s.entry.path === selectedPath) : undefined;
  const shipped = selected && selected.entry.editableBody ? shippedPageBody(selected.entry.path) : "";

  return (
    <>
      <PageHeader
        title="Pages"
        crumbs={["Content", "Pages"]}
        description="Every page of the public website. Open any one of them to change its title, banner, wording or pictures."
        actions={
          <>
            <a className="page-title-action" href="/" target="_blank" rel="noreferrer">
              View site
            </a>
            <Link className="page-title-action" href="/admin/site-content">
              Site content
            </Link>
          </>
        }
      />

      <div className="wp-stat-grid">
        <Stat label="Pages" value={states.length} hint="Listed below" />
        <Stat label="Editable here" value={bodyEditable.length} hint="Full page body" />
        <Stat label="Edited" value={editedCount} hint={editedCount === 0 ? "Everything follows the original" : "Showing your own version"} tone={editedCount > 0 ? "warn" : undefined} />
        <Stat label="Default banner" value={content.identity.defaultBanner ? "Set" : "None"} hint="Used when a page has no banner image" />
      </div>

      {selected && selected.entry.editableBody ? (
        <Card
          title={`Editing “${selected.entry.label}”`}
          description={`Public address: ${selected.entry.path}`}
          actions={
            <Link className="button" href="/admin/pages">
              ← All pages
            </Link>
          }
        >
          <PageEditor
            key={selected.entry.path}
            path={selected.entry.path}
            label={selected.entry.label}
            title={selected.override.title ?? ""}
            image={selected.override.image ?? ""}
            intro={selected.override.intro ?? ""}
            html={selected.override.html ?? shipped}
            shippedTitle={selected.entry.shippedTitle}
            defaultBanner={content.identity.defaultBanner}
            ctaEnabled={selected.override.ctaEnabled !== false}
            edited={Boolean(selected.override.html)}
            canEdit={canEdit}
          />
        </Card>
      ) : (
        <>
          <Alert tone="info" title="Nothing on the website changes until you save.">
            Each page keeps the wording and pictures that shipped with the site. Editing a page stores your own version on top of it, and “Restore original”
            puts it back at any time.
          </Alert>

          <Card title="Interior pages" description="The wording, pictures and layout of these pages can be rewritten in full.">
            <Table head={["Page", "Address", "Status", ""]}>
              {states
                .filter((s) => s.entry.editableBody)
                .map(({ entry, edited }) => (
                  <tr key={entry.path}>
                    <Td>
                      <strong>{entry.label}</strong>
                    </Td>
                    <Td>{entry.path}</Td>
                    <Td>{edited ? <Badge tone="good">Edited</Badge> : <Badge tone="neutral">Original</Badge>}</Td>
                    <Td>
                      <span className="row-actions">
                        <Link className="button button-small" href={`/admin/pages?page=${encodeURIComponent(entry.path)}`}>
                          Edit
                        </Link>
                        <a className="button button-small" href={entry.path} target="_blank" rel="noreferrer">
                          View
                        </a>
                      </span>
                    </Td>
                  </tr>
                ))}
            </Table>
          </Card>

          <Card title="Pages managed elsewhere" description="These pages are driven by their own manager, so their content stays in one place.">
            <Table head={["Page", "Address", "Where to edit it", ""]}>
              {states
                .filter((s) => !s.entry.editableBody)
                .map(({ entry, edited }) => (
                  <tr key={entry.path}>
                    <Td>
                      <strong>{entry.label}</strong>
                    </Td>
                    <Td>{entry.path}</Td>
                    <Td>{entry.builtInNote}</Td>
                    <Td>
                      <span className="row-actions">
                        {edited ? <Badge tone="good">Banner edited</Badge> : null}
                        <a className="button button-small" href={entry.path} target="_blank" rel="noreferrer">
                          View
                        </a>
                      </span>
                    </Td>
                  </tr>
                ))}
            </Table>
            <p className="description" style={{ marginTop: 12 }}>
              {DEFAULT_SITE_CONTENT.identity.siteName} — titles and banners for these pages can still be changed in{" "}
              <Link href="/admin/site-content">Site content → Page banners</Link>.
            </p>
          </Card>
        </>
      )}
    </>
  );
}
