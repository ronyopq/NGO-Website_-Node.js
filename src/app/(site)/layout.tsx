import type { ReactNode } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { VisitTracker } from "@/components/admin/visit-tracker";
import { MaintenanceGate } from "@/components/admin/maintenance-gate";
import { getChrome } from "@/lib/site-chrome";
import { designCss, getDesign } from "@/lib/site-design";

/**
 * The public website.
 *
 * Rendered on every request rather than served from a prerendered copy, so that
 * anything an administrator changes — maintenance mode above all — is visible on
 * the very next page load. Without this, roughly a dozen of the public pages were
 * baked at build time and the maintenance switch never reached them.
 */
export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const [{ header, footer, showHeader, showFooter }, design] = await Promise.all([getChrome(), getDesign()]);
  const css = designCss(design);

  return (
    <MaintenanceGate>
      {css ? <style id="saf-design" dangerouslySetInnerHTML={{ __html: css }} /> : null}
      {design.customHeadHtml ? <div hidden dangerouslySetInnerHTML={{ __html: design.customHeadHtml }} /> : null}
      <div className="flex min-h-screen flex-col">
        {/* Keyboard and screen-reader visitors can jump straight past the menu. */}
        <a href="#main-content" className="saf-skip-link">
          Skip to the main content
        </a>
        {showHeader ? <SiteHeader {...header} /> : null}
        <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        {showFooter ? <SiteFooter {...footer} /> : null}
        <VisitTracker />
      </div>
    </MaintenanceGate>
  );
}
