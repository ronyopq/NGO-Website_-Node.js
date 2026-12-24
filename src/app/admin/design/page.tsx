import Link from "next/link";
import { Alert, PageHeader } from "@/components/admin/kit";
import { DesignEditor } from "@/components/admin/content/design-editor";
import { requirePerm } from "@/lib/admin/auth";
import { can } from "@/lib/admin/rbac";
import { getDesign } from "@/lib/site-design";

export const metadata = { title: "Design" };
export const dynamic = "force-dynamic";

/**
 * Admin → Appearance → Design.
 *
 * Colours, fonts, spacing, shapes and custom CSS for the public website. The
 * values are emitted as CSS custom properties, and only the ones you actually
 * change are applied — so an untouched site stays byte-for-byte as designed.
 */
export default async function DesignPage() {
  const user = await requirePerm("appearance", "view");
  const design = await getDesign();

  return (
    <>
      <PageHeader
        title="Design"
        crumbs={["Appearance", "Design"]}
        description="Change the colours, fonts, spacing and shapes of the whole website, with a live preview as you type."
        actions={
          <>
            <a className="page-title-action" href="/" target="_blank" rel="noreferrer">
              View site
            </a>
            <Link className="page-title-action" href="/admin/site-content">
              Site content
            </Link>
            <Link className="page-title-action" href="/admin/menus">
              Menus
            </Link>
          </>
        }
      />

      <Alert tone="info" title="Changes are applied live.">
        Only the settings you actually change are applied to the website, so anything you leave alone keeps the design it has today.
        Use “Reset to original theme” at any point to go back to how the site shipped.
      </Alert>

      <DesignEditor design={design as unknown as Record<string, unknown>} canEdit={can(user.permissions, "appearance", "edit")} canReset={can(user.permissions, "appearance", "configure")} />
    </>
  );
}
