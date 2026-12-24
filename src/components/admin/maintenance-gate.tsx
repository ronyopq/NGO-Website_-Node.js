import { headers } from "next/headers";
import { currentUser } from "@/lib/admin/auth";
import { getSiteContent } from "@/lib/site-content";
import { getMaintenance, maintenanceAllowsPath } from "@/lib/maintenance";
import { MaintenanceScreen } from "@/components/maintenance/maintenance-screen";

/**
 * Blocks the public website while maintenance mode is switched on.
 *
 * Three details make it behave the way an administrator expects:
 *
 *   1. the session is actually validated (the old gate only checked that *a*
 *      cookie with the right name existed, which anybody could forge);
 *   2. the request path is read from the headers, so individual addresses can
 *      be kept open through the "allowed paths" setting;
 *   3. nothing here is cached — the layout above renders per request, so the
 *      switch takes effect on the very next page load.
 */
export async function MaintenanceGate({ children }: { children: React.ReactNode }) {
  const config = await getMaintenance();
  if (!config.enabled) return <>{children}</>;

  // Signed-in administrators keep seeing the real website, so they can check
  // their work while visitors see the maintenance screen.
  if (config.bypassSignedIn) {
    const user = await currentUser();
    if (user) return <>{children}</>;
  }

  const headerList = await headers();
  const path = headerList.get("x-invoke-path") || headerList.get("x-pathname") || headerList.get("next-url") || "";
  const clean = path.split("?")[0];
  if (clean && maintenanceAllowsPath(clean, config.allowPaths)) return <>{children}</>;

  const content = await getSiteContent();
  const social = (content.social ?? []).filter((item) => item.enabled && item.href).map((item) => ({ label: item.label, href: item.href }));

  return (
    <MaintenanceScreen
      siteName={content.identity.siteName}
      logo={content.identity.logoFooter || content.identity.logo}
      title={config.title}
      message={config.message}
      eyebrow={config.eyebrow}
      autoDisableAt={config.autoDisableAt}
      hasDeadline={config.hasDeadline}
      showCountdown={config.showCountdown}
      showContact={config.showContact}
      contactLabel={config.contactLabel}
      contactEmail={config.contactEmail || content.identity.email}
      showSocial={config.showSocial}
      social={social}
      showLogo={config.showLogo}
      showProgress={config.showProgress}
      backgroundImage={config.backgroundImage}
      accent={config.accent}
      footnote={config.footnote}
    />
  );
}
