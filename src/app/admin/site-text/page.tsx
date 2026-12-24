import Link from "next/link";
import { Alert, PageHeader } from "@/components/admin/kit";
import { SiteTextEditor } from "@/components/admin/content/site-text-editor";
import { requirePerm } from "@/lib/admin/auth";
import { can } from "@/lib/admin/rbac";
import { getSiteText } from "@/lib/site-text";
import { getSetting } from "@/lib/admin/settings";
import { DEFAULT_SITE_TEXT, SITE_TEXT_GROUPS } from "@/content/site-text";

export const metadata = { title: "Website wording" };
export const dynamic = "force-dynamic";

/**
 * Admin → Site content → Website wording.
 *
 * The headings, empty-state messages and button labels that appear all over the
 * public website. Each field shows the wording the site is using right now;
 * clearing a field brings the original sentence back.
 */
export default async function SiteTextPage() {
  const user = await requirePerm("content", "view");
  const [text, stored] = await Promise.all([getSiteText(), getSetting("siteText")]);
  const overrides = (stored ?? {}) as Record<string, unknown>;
  const changed = Object.keys(overrides).filter((key) => typeof overrides[key] === "string" && String(overrides[key]).trim() !== "");

  return (
    <>
      <PageHeader
        title="Website wording"
        crumbs={["Website", "Site Content", "Wording"]}
        description="The small pieces of wording that appear across the website — section headings, empty messages and button labels. Change any of them and it goes live immediately."
        actions={
          <>
            <Link className="page-title-action" href="/admin/site-content">
              Site content
            </Link>
            <a className="page-title-action" href="/" target="_blank" rel="noreferrer">
              View site
            </a>
          </>
        }
      />

      <Alert tone="info" title={changed.length === 0 ? "Everything is still using the original wording." : `${changed.length} piece${changed.length === 1 ? "" : "s"} of wording changed from the original.`}>
        Each box below shows exactly what the website is displaying right now. Empty a box and save to go back to the sentence the
        website shipped with — nothing here can be broken by clearing it.
      </Alert>

      <SiteTextEditor
        groups={SITE_TEXT_GROUPS}
        values={text as unknown as Record<string, string>}
        defaults={DEFAULT_SITE_TEXT as unknown as Record<string, string>}
        changed={changed}
        canEdit={can(user.permissions, "content", "edit")}
      />
    </>
  );
}
