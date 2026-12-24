import Link from "next/link";
import { Alert, Card, PageHeader, Stat } from "@/components/admin/kit";
import { SyncNote } from "@/components/admin/sync-note";
import { FaqManager } from "@/components/admin/collections/faq-manager";
import { requirePerm } from "@/lib/admin/auth";
import { can } from "@/lib/admin/rbac";
import { listFaqsForAdmin } from "@/lib/admin/collections";

export const metadata = { title: "FAQs" };
export const dynamic = "force-dynamic";

/** Admin → FAQs. The questions shown on the public /faq page. */
export default async function FaqsPage() {
  const user = await requirePerm("content", "view");
  const faqs = await listFaqsForAdmin();
  const canCreate = can(user.permissions, "content", "create");
  const canEdit = can(user.permissions, "content", "edit");
  const canDelete = can(user.permissions, "content", "delete");
  const shown = faqs.filter((f) => f.enabled).length;

  return (
    <>
      <PageHeader
        title="FAQs"
        crumbs={["Content", "FAQs"]}
        description="The questions and answers shown on the public FAQ page. Drag-free ordering, show or hide each one, and rewrite any answer."
        actions={
          <>
            <a className="page-title-action" href="/faq" target="_blank" rel="noreferrer">
              View FAQ page
            </a>
            <Link className="page-title-action" href="/admin/pages">
              All pages
            </Link>
          </>
        }
      />

      {faqs.length === 0 ? (
        <Alert tone="warn" title="The FAQ page is still showing the questions that shipped with the site.">
          Import them below to edit each question and answer yourself. Until you do, the public page is unchanged.
        </Alert>
      ) : null}

      <div className="wp-stat-grid">
        <Stat label="Questions" value={faqs.length} hint={`${shown} shown on the site`} />
        <Stat label="Hidden" value={faqs.length - shown} hint="Saved but not published" />
        <Stat label="Longest answer" value={faqs.reduce((n, f) => Math.max(n, f.answer.length), 0)} hint="Characters" />
        <Stat label="Public address" value="/faq" hint="Shown in the footer menu" />
      </div>

      <SyncNote type="faq" label="Questions" count={faqs.length} publicHref="/faq" publicLabel="the FAQ page" canRestore={canEdit} />
      <FaqManager
        faqs={faqs}
        canCreate={canCreate}
        canEdit={canEdit}
        canDelete={canDelete}
      />
    </>
  );
}
