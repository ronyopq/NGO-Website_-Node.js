import Link from "next/link";
import { Alert, PageHeader } from "@/components/admin/kit";
import { SiteContentEditor } from "@/components/admin/content/site-content-editor";
import { requirePerm } from "@/lib/admin/auth";
import { can } from "@/lib/admin/rbac";
import { getSiteContent } from "@/lib/site-content";

export const metadata = { title: "Site Content" };
export const dynamic = "force-dynamic";

/**
 * Admin → Site Content.
 *
 * Every word, picture, list and on/off switch the public website renders. The
 * values shown are exactly what the site is displaying right now — including
 * the wording it shipped with, which is the default until you change it.
 */
export default async function SiteContentPage() {
  const user = await requirePerm("content", "view");
  const content = await getSiteContent();

  return (
    <>
      <PageHeader
        title="Site Content"
        crumbs={["Website", "Site Content"]}
        description="Edit everything the website says and shows — headlines, paragraphs, images, partner logos, impact numbers, videos, page banners and search engine details."
        actions={
          <>
            <a className="page-title-action" href="/" target="_blank" rel="noreferrer">
              View site
            </a>
            <Link className="page-title-action" href="/admin/site-text">
              Website wording
            </Link>
            <Link className="page-title-action" href="/admin/menus">
              Menus
            </Link>
            <Link className="page-title-action" href="/admin/design">
              Design
            </Link>
          </>
        }
      />

      <Alert tone="info" title="Nothing here is hardcoded any more.">
        What you see below is what the public website is displaying right now. Edit a section, press Save, and the change goes
        live immediately — no deployment, no developer. Every section also has a “Restore defaults” button if you want the original
        wording back.
      </Alert>

      <SiteContentEditor content={content as unknown as Record<string, unknown>} canEdit={can(user.permissions, "content", "edit")} canReset={can(user.permissions, "content", "manage_settings")} />
    </>
  );
}
