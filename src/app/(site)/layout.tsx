import type { ReactNode } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { VisitTracker } from "@/components/admin/visit-tracker";
import { MaintenanceGate } from "@/components/admin/maintenance-gate";
import { getSettings } from "@/lib/admin/settings";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const config = await getSettings();
  return (
    <MaintenanceGate enabled={config.system.maintenanceMode} message={config.system.maintenanceMessage}>
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        <VisitTracker />
      </div>
    </MaintenanceGate>
  );
}
