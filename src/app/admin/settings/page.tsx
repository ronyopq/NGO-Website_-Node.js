import Link from "next/link";
import { Alert, Card, PageHeader, Stat, Tabs } from "@/components/admin/kit";
import { SettingsEditor } from "@/components/admin/settings/settings-editor";
import { requirePerm } from "@/lib/admin/auth";
import { getSettings, DEFAULT_SETTINGS } from "@/lib/admin/settings";
import { ALL_SETTING_GROUPS, SETTING_TABS } from "@/lib/admin/settings-schema";
import { getMaintenance } from "@/lib/maintenance";
import { APP_VERSION } from "@/lib/version";

export const dynamic = "force-dynamic";
export const metadata = { title: "Settings" };

/**
 * Admin → Settings.
 *
 * Every switch in the application, organised into tabs, with search across all
 * of them, a marker on anything changed from its original value, a per-card
 * reset, and JSON import/export.
 */
export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const viewer = await requirePerm("settings", "view");
  const params = await searchParams;
  const tab = SETTING_TABS.some((t) => t.key === params.tab) ? (params.tab as string) : "general";
  const canManage = viewer.permissions["*"]?.includes("*") || (viewer.permissions["settings"] ?? []).includes("manage_settings");

  const [config, maintenance] = await Promise.all([getSettings(), getMaintenance()]);

  const values: Record<string, Record<string, unknown>> = {};
  const defaults: Record<string, Record<string, unknown>> = {};
  for (const group of ALL_SETTING_GROUPS) {
    values[group.group] = (config[group.group as keyof typeof config] ?? {}) as unknown as Record<string, unknown>;
    defaults[group.group] = (DEFAULT_SETTINGS[group.group as keyof typeof DEFAULT_SETTINGS] ?? {}) as unknown as Record<string, unknown>;
  }

  const changedTotal = ALL_SETTING_GROUPS.reduce(
    (n, g) => n + g.fields.filter((f) => String(values[g.group]?.[f.key] ?? "") !== String(defaults[g.group]?.[f.key] ?? "")).length,
    0,
  );
  const totalFields = ALL_SETTING_GROUPS.reduce((n, g) => n + g.fields.length, 0);
  const activeTab = SETTING_TABS.find((t) => t.key === tab);

  return (
    <>
      <PageHeader
        title="Settings"
        description="The control centre for the whole website. Every value here is live — press save and the public site changes on the next page load."
        crumbs={["Settings", activeTab?.label ?? "General"]}
        actions={
          <>
            <a className="page-title-action" href="/" target="_blank" rel="noreferrer">
              View site
            </a>
            <Link className="page-title-action" href="/admin/system">
              Site health
            </Link>
          </>
        }
      />

      {!canManage ? <Alert tone="info" title="Read-only">You can look through the settings but not change them.</Alert> : null}

      <div className="wp-stat-grid">
        <Stat
          label="Website"
          value={maintenance.enabled ? "Maintenance" : "Live"}
          hint={maintenance.enabled ? "Visitors see the holding screen" : "Open to everybody"}
          tone={maintenance.enabled ? "warn" : "good"}
        />
        <Stat label="Settings" value={totalFields} hint={`across ${ALL_SETTING_GROUPS.length} cards`} />
        <Stat label="Changed from original" value={changedTotal} hint={changedTotal === 0 ? "Everything is at its default" : "Marked “changed” below"} />
        <Stat label="Version" value={`v${APP_VERSION}`} hint="See the release notes in Site Health" />
      </div>

      <Tabs tabs={SETTING_TABS.map((t) => ({ key: t.key, label: t.label }))} active={tab} basePath="/admin/settings" />

      {activeTab ? <p className="wp-set-tabdesc">{activeTab.description}</p> : null}

      <SettingsEditor groups={ALL_SETTING_GROUPS} values={values} defaults={defaults} canManage={canManage} tab={tab} />

      {tab === "maintenance" ? (
        <Card
          title="What a visitor sees"
          description="Open the preview to see the maintenance screen with your current wording, without actually taking the website offline."
        >
          <div className="flex flex-wrap gap-2">
            <a className="button button-primary" href="/admin/settings/maintenance-preview" target="_blank" rel="noreferrer">
              Preview the maintenance screen
            </a>
            <Link className="button" href="/admin/security">
              Security centre
            </Link>
          </div>
        </Card>
      ) : null}

      {canManage ? (
        <Card title="Reset a whole area" description="Puts every value in one area back to what the website shipped with. Recorded in the audit log.">
          <div className="flex flex-wrap gap-2">
            {ALL_SETTING_GROUPS.map((group) => (
              <ResetGroup key={group.group} group={group.group} title={group.title} />
            ))}
          </div>
        </Card>
      ) : null}
    </>
  );
}

import { ConfirmButton } from "@/components/admin/confirm-button";
import { resetSettingsAction } from "@/app/admin/actions";

function ResetGroup({ group, title }: { group: string; title: string }) {
  return (
    <form action={resetSettingsAction}>
      <input type="hidden" name="group" value={group} />
      <ConfirmButton message={`Reset every value in “${title}” to the shipped defaults?`} className="button">
        {title}
      </ConfirmButton>
    </form>
  );
}
