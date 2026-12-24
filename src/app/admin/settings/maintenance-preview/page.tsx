import Link from "next/link";
import { requirePerm } from "@/lib/admin/auth";
import { getSiteContent } from "@/lib/site-content";
import { getMaintenance } from "@/lib/maintenance";
import { MaintenanceScreen } from "@/components/maintenance/maintenance-screen";

export const dynamic = "force-dynamic";
export const metadata = { title: "Maintenance screen preview" };

/**
 * Admin → Settings → Maintenance mode → Preview.
 *
 * Renders the maintenance screen exactly as a visitor would see it, using the
 * current wording — but without switching the website off. Administrators can
 * check their text, colours and countdown before they flip the switch.
 */
export default async function MaintenancePreview() {
  await requirePerm("settings", "view");
  const [config, content] = await Promise.all([getMaintenance(), getSiteContent()]);
  const social = (content.social ?? []).filter((item) => item.enabled && item.href).map((item) => ({ label: item.label, href: item.href }));

  return (
    <>
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 10,
          background: "#1c1917",
          color: "#fff",
          padding: "8px 16px",
          fontSize: 13,
          textAlign: "center",
        }}
      >
        Preview only — the website is {config.enabled ? "currently in maintenance mode" : "still open to visitors"}.{" "}
        <Link href="/admin/settings?tab=maintenance" style={{ color: "#fff", textDecoration: "underline" }}>
          Back to the settings
        </Link>
      </div>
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
    </>
  );
}
