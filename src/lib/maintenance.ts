import "server-only";
import { cache } from "react";
import { getSettingRow, getSettings } from "@/lib/admin/settings";

/**
 * Everything the maintenance screen needs, resolved once per request.
 *
 * `enabled` is the single switch that matters. Two things keep it honest:
 *
 *   • the public website is rendered per request (see the layout), so turning
 *     the switch on takes effect on the very next page load — there is no
 *     cached copy of a page to wait for;
 *   • if an "automatic reopening" time has been set and has passed, the screen
 *     considers itself off even if nobody has flicked the switch back.
 */
export type MaintenanceConfig = {
  enabled: boolean;
  title: string;
  message: string;
  eyebrow: string;
  autoDisableAt: string;
  showCountdown: boolean;
  showContact: boolean;
  contactLabel: string;
  contactEmail: string;
  showSocial: boolean;
  showLogo: boolean;
  showProgress: boolean;
  backgroundImage: string;
  accent: string;
  allowPaths: string;
  noIndex: boolean;
  footnote: string;
  bypassSignedIn: boolean;
  /** True when the switch is on but the automatic reopening time has passed. */
  expired: boolean;
  /** True when a reopening time is set and still in the future. */
  hasDeadline: boolean;
};

export const getMaintenance = cache(async (): Promise<MaintenanceConfig> => {
  const config = await getSettings();
  // The raw row, not the merged config: `getSettings()` always fills the gaps
  // with the shipped defaults, so the only way to tell whether the real switch
  // has ever been saved is to look at the row itself.
  const storedRow = await getSettingRow("maintenance").catch(() => null);
  const stored = (config.maintenance ?? {}) as unknown as Record<string, unknown>;
  const legacy = config.system ?? ({} as Record<string, unknown>);

  const str = (key: string, fallback: string) => (typeof stored[key] === "string" && stored[key] !== "" ? (stored[key] as string) : fallback);
  const flag = (key: string, fallback: boolean) => (stored[key] === undefined ? fallback : Boolean(stored[key]));

  /**
   * Which switch wins.
   *
   * `maintenance.enabled` is the real switch, edited in Settings → Maintenance
   * mode. `system.maintenanceMode` is the older one, used by the Security and
   * System screens. They used to be combined with OR, which meant that once the
   * old one had been switched on it could keep the whole website behind the
   * maintenance screen even after the real switch had been turned off — the
   * website stayed down while the admin said it was live.
   *
   * So: if the real switch has ever been saved it is the only one that counts.
   * The old one is only consulted on a site that has never saved the new
   * settings, purely so an existing maintenance period survives the upgrade.
   */
  const storedValue = (storedRow?.value ?? null) as Record<string, unknown> | null;
  const storedHasSwitch = Boolean(storedValue) && storedValue!.enabled !== undefined && storedValue!.enabled !== null;
  const enabled = storedHasSwitch ? Boolean(stored.enabled) : Boolean((legacy as Record<string, unknown>).maintenanceMode);

  const autoDisableAt = str("autoDisableAt", "");
  const target = autoDisableAt ? new Date(autoDisableAt) : null;
  const targetIsValid = Boolean(target && !Number.isNaN(target.getTime()));
  const expired = targetIsValid && target!.getTime() <= Date.now();

  return {
    enabled: enabled && !expired,
    title: str("title", "We’ll be back shortly"),
    message: str("message", String((legacy as Record<string, unknown>).maintenanceMessage ?? "")),
    eyebrow: str("eyebrow", "Scheduled maintenance"),
    autoDisableAt,
    showCountdown: flag("showCountdown", true),
    showContact: flag("showContact", true),
    contactLabel: str("contactLabel", "Need to reach us?"),
    contactEmail: str("contactEmail", config.identity.email || ""),
    showSocial: flag("showSocial", true),
    showLogo: flag("showLogo", true),
    showProgress: flag("showProgress", true),
    backgroundImage: str("backgroundImage", ""),
    accent: str("accent", "#971512"),
    allowPaths: str("allowPaths", ""),
    noIndex: flag("noIndex", true),
    footnote: str("footnote", ""),
    bypassSignedIn: flag("bypassSignedIn", true),
    expired,
    hasDeadline: targetIsValid && !expired,
  };
});

/** Is this path allowed through while the site is down? */
export function maintenanceAllowsPath(path: string, allowPaths: string): boolean {
  if (!allowPaths.trim()) return false;
  return allowPaths
    .split(/[,\n]/)
    .map((entry) => entry.trim())
    .filter(Boolean)
    .some((entry) => path === entry || path.startsWith(entry.endsWith("/") ? entry : `${entry}/`));
}
