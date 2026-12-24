import Link from "next/link";
import type { DashStat, HealthItem, ActivityItem } from "@/lib/admin/dashboard";

const TONE_ICON: Record<string, React.ReactNode> = {
  good: <path d="M5 13l4 4L19 7" />,
  warn: <path d="M12 9v4m0 3h.01M10.3 3.9L2.6 17a2 2 0 001.7 3h15.4a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z" />,
  bad: <path d="M6 6l12 12M18 6L6 18" />,
  info: <path d="M12 16v-5m0-3h.01" />,
};

const STAT_ICONS: Record<string, React.ReactNode> = {
  published: <path d="M4 5h11l5 5v9a1 1 0 01-1 1H4a1 1 0 01-1-1V6a1 1 0 011-1zm10 0v5h5M8 13h8M8 17h5" />,
  team: <path d="M16 20v-2a4 4 0 00-4-4H7a4 4 0 00-4 4v2M9.5 7a3.5 3.5 0 100 7 3.5 3.5 0 000-7zM21 20v-2a4 4 0 00-3-3.9M16 3.1a4 4 0 010 7.8" />,
  partners: <path d="M9 12l2 2 4-4M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />,
  messages: <path d="M21 11.5a8.4 8.4 0 01-9 8.4 8.5 8.5 0 01-3.8-.9L3 21l1.9-5.2A8.4 8.4 0 013 11.5a8.5 8.5 0 019-8.4 8.4 8.4 0 019 8.4z" />,
  donations: <path d="M12 21s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 11c0 5.6-7 10-7 10z" />,
  media: <path d="M4 5h16v14H4zM4 15l4-4 3 3 4-4 5 5" />,
};

const QUICK_ACTIONS = [
  { label: "Write an article", href: "/admin/content?tab=posts&new=1", icon: "M12 5v14M5 12h14", tone: "primary" },
  { label: "Edit the homepage", href: "/admin/site-content", icon: "M4 5h16v14H4zM4 10h16", tone: "" },
  { label: "Upload pictures", href: "/admin/media?upload=1", icon: "M12 19V5m0 0L7 10m5-5l5 5", tone: "" },
  { label: "Our Leadership", href: "/admin/team", icon: "M16 20v-2a4 4 0 00-4-4H7a4 4 0 00-4 4v2", tone: "" },
  { label: "Donors & Partners", href: "/admin/partners", icon: "M9 12l2 2 4-4M21 12a9 9 0 11-18 0 9 9 0 0118 0z", tone: "" },
  { label: "Everything on the site", href: "/admin/site-map", icon: "M4 6h16M4 12h16M4 18h10", tone: "" },
];

/**
 * The top of the dashboard.
 *
 * Built around the three things an administrator actually wants to know: is the
 * website healthy, what needs attention, and where do I go next. Everything is
 * a link, so the answer is always one click away.
 */
export function DashboardOverview({
  stats,
  health,
  activity,
  maintenanceEnabled,
  version,
  versionLabel,
}: {
  stats: DashStat[];
  health: HealthItem[];
  activity: ActivityItem[];
  maintenanceEnabled: boolean;
  version: string;
  versionLabel: string;
}) {
  const attention = health.filter((item) => item.tone === "warn" || item.tone === "bad");
  const allWell = attention.length === 0;

  return (
    <div className="wp-dash">
      {/* --------------------------------------------------- status strip */}
      <div className={`wp-dash-status${maintenanceEnabled ? " is-maintenance" : ""}`}>
        <div className="wp-dash-status-main">
          <span className="wp-dash-status-dot" aria-hidden="true" />
          <div>
            <strong>{maintenanceEnabled ? "The website is in maintenance mode" : "The website is live"}</strong>
            <span>
              {allWell
                ? "Nothing needs your attention right now."
                : `${attention.length} thing${attention.length === 1 ? "" : "s"} could use your attention.`}
              {" · "}
              {versionLabel}
            </span>
          </div>
        </div>
        <div className="wp-dash-status-actions">
          <a className="button" href="/" target="_blank" rel="noreferrer">
            View the website
          </a>
          <Link className={`button ${maintenanceEnabled ? "button-primary" : ""}`} href="/admin/settings?tab=maintenance">
            {maintenanceEnabled ? "Turn maintenance off" : "Maintenance mode"}
          </Link>
        </div>
      </div>

      {/* --------------------------------------------------------- stats */}
      <div className="wp-dash-stats">
        {stats.map((stat) => (
          <Link key={stat.key} href={stat.href} className={`wp-dash-stat tone-${stat.tone}`}>
            <span className="wp-dash-stat-icon" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                {STAT_ICONS[stat.key] ?? STAT_ICONS.published}
              </svg>
            </span>
            <span className="wp-dash-stat-value">{typeof stat.value === "number" ? stat.value.toLocaleString("en-GB") : stat.value}</span>
            <span className="wp-dash-stat-label">{stat.label}</span>
            <span className="wp-dash-stat-hint">{stat.hint}</span>
          </Link>
        ))}
      </div>

      <div className="wp-dash-cols">
        {/* ------------------------------------------------------- health */}
        <section className="wp-dash-card">
          <header>
            <h2>Website health</h2>
            <Link href="/admin/system">Site health →</Link>
          </header>
          <ul className="wp-dash-health">
            {health.map((item) => (
              <li key={item.key} className={`tone-${item.tone}`}>
                <span className="wp-dash-health-icon" aria-hidden="true">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    {TONE_ICON[item.tone] ?? TONE_ICON.info}
                  </svg>
                </span>
                <div>
                  <strong>{item.label}</strong>
                  <p>{item.detail}</p>
                </div>
                <Link href={item.href} className="wp-dash-health-action">
                  {item.actionLabel}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* ------------------------------------------------ quick actions */}
        <section className="wp-dash-card">
          <header>
            <h2>What would you like to do?</h2>
          </header>
          <div className="wp-dash-actions">
            {QUICK_ACTIONS.map((action) => (
              <Link key={action.href} href={action.href} className={`wp-dash-action${action.tone ? ` is-${action.tone}` : ""}`}>
                <span aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d={action.icon} />
                  </svg>
                </span>
                {action.label}
              </Link>
            ))}
          </div>
          <p className="wp-dash-tip">
            Press <kbd>⌘</kbd>
            <kbd>K</kbd> (or <kbd>Ctrl</kbd>
            <kbd>K</kbd>) anywhere in the admin to jump to any screen or search your content. The admin is running v{version}.
          </p>
        </section>
      </div>

      {/* ------------------------------------------------------ activity */}
      {activity.length > 0 ? (
        <section className="wp-dash-card">
          <header>
            <h2>Recent activity</h2>
            <Link href="/admin/audit">Full audit log →</Link>
          </header>
          <ul className="wp-dash-activity">
            {activity.map((item) => (
              <li key={item.id}>
                <span className="wp-dash-activity-dot" aria-hidden="true" />
                <span className="wp-dash-activity-text">
                  <strong>{item.who || "system"}</strong> {item.action.replace(/[._]/g, " ")}
                </span>
                <span className="wp-dash-activity-module">{item.module}</span>
                <time dateTime={item.when}>{new Date(item.when).toISOString().slice(0, 16).replace("T", " ")}</time>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
