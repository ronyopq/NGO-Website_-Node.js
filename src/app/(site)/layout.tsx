import type { ReactNode } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { VisitTracker } from "@/components/admin/visit-tracker";
import { MaintenanceGate } from "@/components/admin/maintenance-gate";
import { getSettings } from "@/lib/admin/settings";
import { getChrome } from "@/lib/site-chrome";
import { designCss, getDesign } from "@/lib/site-design";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const config = await getSettings();
  const [{ header, footer, showHeader, showFooter }, design] = await Promise.all([getChrome(), getDesign()]);
  const css = designCss(design);

  return (
    <MaintenanceGate enabled={config.system.maintenanceMode} message={config.system.maintenanceMessage}>
      {css ? <style id="saf-design" dangerouslySetInnerHTML={{ __html: css }} /> : null}
      {design.customHeadHtml ? <div hidden dangerouslySetInnerHTML={{ __html: design.customHeadHtml }} /> : null}
      <div className="flex min-h-screen flex-col">
        {showHeader ? <SiteHeader {...header} /> : null}
        <main className="flex-1">{children}</main>
        {showFooter ? <SiteFooter {...footer} /> : null}
        <VisitTracker />
      </div>
    </MaintenanceGate>
  );
}
