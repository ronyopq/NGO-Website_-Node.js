import type { WpIconName } from "@/components/admin/wp/icons";
import { can, CONTENT_TYPES, type PermissionMap } from "@/lib/admin/rbac";

/**
 * The WordPress-style admin menu.
 *
 * The menu is built on the server (so every entry is filtered against the
 * signed-in user's real permissions) and handed to the client shell as plain,
 * serialisable data — exactly like WordPress' `$_menu` / `$_submenu` globals.
 */

export type AdminMenuChild = {
  label: string;
  href: string;
  badge?: number;
};

export type AdminMenuItem = {
  key: string;
  label: string;
  href: string;
  icon: WpIconName;
  /** Match the href exactly instead of by prefix (used by "Dashboard"). */
  exact?: boolean;
  /** Red "awaiting moderation" bubble, like WordPress' Comments count. */
  badge?: number;
  children?: AdminMenuChild[];
};

export type AdminMenuBadges = {
  approvals?: number;
  messages?: number;
};

type MenuSpec = {
  key: string;
  label: string;
  href: string;
  icon: WpIconName;
  module: string;
  exact?: boolean;
  badgeKey?: keyof AdminMenuBadges;
  children?: { label: string; href: string; module: string; badgeKey?: keyof AdminMenuBadges }[];
};

/**
 * Ordered exactly like wp-admin: Dashboard, content, moderation, appearance,
 * users, security, tools, settings.
 */
const MENU: MenuSpec[] = [
  {
    key: "dashboard",
    label: "Dashboard",
    href: "/admin",
    icon: "dashboard",
    module: "dashboard",
    exact: true,
  },
  {
    key: "content",
    label: "Content",
    href: "/admin/content",
    icon: "post",
    module: "content",
    badgeKey: "messages",
    children: [
      { label: "Everything on your website", href: "/admin/site-map", module: "content" },
      { label: "All Posts", href: "/admin/content?tab=posts", module: "content" },
      { label: "Add New Post", href: "/admin/content?tab=posts&new=1", module: "content" },
      { label: "Pages", href: "/admin/pages", module: "content" },
      { label: "Team / Our Leadership", href: "/admin/team", module: "content" },
      { label: "Donors & Partners", href: "/admin/partners", module: "content" },
      { label: "Projects", href: "/admin/projects", module: "content" },
      { label: "Thematic Areas", href: "/admin/thematic", module: "content" },
      { label: "Reports & Publications", href: "/admin/reports", module: "content" },
      { label: "EOI & Tenders", href: "/admin/tenders", module: "content" },
      { label: "Photo Gallery", href: "/admin/gallery", module: "content" },
      { label: "FAQs", href: "/admin/faqs", module: "content" },
      { label: "Site Content", href: "/admin/site-content", module: "content" },
      { label: "Website Wording", href: "/admin/site-text", module: "content" },
      { label: "Messages", href: "/admin/content?tab=messages", module: "content", badgeKey: "messages" },
      ...Object.entries(CONTENT_TYPES)
        // These have their own screens now, so they are not repeated here.
        .filter(([type]) => !["team", "faq", "thematic", "partner", "document", "tender", "album", "project"].includes(type))
        .map(([type, config]) => ({
          label: config.label,
          href: `/admin/content?tab=${type}`,
          module: "content",
        })),
      { label: "Trash", href: "/admin/content?tab=trash", module: "content" },
    ],
  },
  {
    key: "media",
    label: "Media",
    href: "/admin/media",
    icon: "media",
    module: "media",
    children: [
      { label: "Library", href: "/admin/media", module: "media" },
      { label: "Add New", href: "/admin/media?upload=1", module: "media" },
      { label: "Photo Gallery", href: "/admin/gallery", module: "content" },
    ],
  },
  {
    key: "approvals",
    label: "Approvals",
    href: "/admin/approvals",
    icon: "comments",
    module: "approvals",
    badgeKey: "approvals",
  },
  {
    key: "appearance",
    label: "Appearance",
    href: "/admin/appearance",
    icon: "appearance",
    module: "appearance",
    children: [
      { label: "Design", href: "/admin/design", module: "appearance" },
      { label: "Menus", href: "/admin/menus", module: "menus" },
      { label: "Site Content", href: "/admin/site-content", module: "content" },
      { label: "Website Wording", href: "/admin/site-text", module: "content" },
      { label: "Theme & Layout", href: "/admin/appearance", module: "appearance" },
      { label: "Website Identity", href: "/admin/website", module: "website" },
      { label: "Pages", href: "/admin/pages", module: "content" },
    ],
  },
  {
    key: "users",
    label: "Users",
    href: "/admin/users",
    icon: "users",
    module: "users",
    children: [
      { label: "Users & Departments", href: "/admin/users", module: "users" },
      { label: "Roles & Permissions", href: "/admin/roles", module: "users" },
      { label: "My Profile", href: "/admin/profile", module: "dashboard" },
    ],
  },
  {
    key: "security",
    label: "Security",
    href: "/admin/security",
    icon: "shield",
    module: "security",
    children: [
      { label: "Security Dashboard", href: "/admin/security", module: "security" },
      { label: "Audit Log", href: "/admin/audit", module: "audit" },
      { label: "Privacy & Data", href: "/admin/privacy", module: "privacy" },
    ],
  },
  {
    key: "backups",
    label: "Backups",
    href: "/admin/backups",
    icon: "backup",
    module: "backups",
  },
  {
    key: "analytics",
    label: "Analytics",
    href: "/admin/analytics",
    icon: "chart",
    module: "analytics",
  },
  {
    key: "tools",
    label: "Tools",
    href: "/admin/system",
    icon: "tools",
    module: "system",
    children: [
      { label: "System Health", href: "/admin/system", module: "system" },
      { label: "Plugins & Modules", href: "/admin/plugins", module: "system" },
      { label: "Import & Export", href: "/admin/import-export", module: "settings" },
    ],
  },
  {
    key: "settings",
    label: "Settings",
    href: "/admin/settings",
    icon: "settings",
    module: "settings",
    children: [
      { label: "General Settings", href: "/admin/settings", module: "settings" },
      { label: "Maintenance Mode", href: "/admin/settings?tab=maintenance", module: "settings" },
      { label: "Reading & Dates", href: "/admin/settings?tab=reading", module: "settings" },
      { label: "Media & Uploads", href: "/admin/settings?tab=media", module: "settings" },
      { label: "Search Engines", href: "/admin/settings?tab=seo", module: "settings" },
      { label: "Email & Alerts", href: "/admin/settings?tab=email", module: "settings" },
      { label: "Performance", href: "/admin/settings?tab=performance", module: "settings" },
      { label: "Advanced", href: "/admin/settings?tab=advanced", module: "settings" },
      { label: "Integrations", href: "/admin/integrations", module: "integrations" },
      { label: "Notification Centre", href: "/admin/notifications", module: "dashboard" },
    ],
  },
];

/**
 * Filter the menu for one user. A top-level item survives when the user may
 * view its own module, or when at least one of its children is visible.
 */
export function buildAdminMenu(permissions: PermissionMap | null | undefined, badges: AdminMenuBadges = {}): AdminMenuItem[] {
  const visible = (module: string) => can(permissions, module, "view");

  const items: AdminMenuItem[] = [];

  for (const spec of MENU) {
    const children = (spec.children ?? [])
      .filter((child) => visible(child.module))
      .map((child) => ({
        label: child.label,
        href: child.href,
        badge: child.badgeKey ? badges[child.badgeKey] || undefined : undefined,
      }));

    const allowed = visible(spec.module) || children.length > 0;
    if (!allowed) continue;

    // The href may itself be forbidden — fall back to the first allowed child.
    const href = visible(spec.module) ? spec.href : children[0]?.href ?? spec.href;
    if (!visible(spec.module) && children.length === 0) continue;

    items.push({
      key: spec.key,
      label: spec.label,
      href,
      icon: spec.icon,
      exact: spec.exact,
      badge: spec.badgeKey ? badges[spec.badgeKey] || undefined : undefined,
      children: children.length > 0 ? children : undefined,
    });
  }

  return items;
}

/** "Quick draft" style shortcuts shown in the admin bar "+ New" menu. */
export function buildQuickNew(permissions: PermissionMap | null | undefined) {
  const items: { label: string; href: string }[] = [];
  if (can(permissions, "content", "create")) {
    items.push({ label: "Post", href: "/admin/content?tab=posts&new=1" });
    for (const [type, config] of Object.entries(CONTENT_TYPES)) {
      items.push({ label: config.label.replace(/s$/, ""), href: `/admin/content?tab=${type}&new=1` });
    }
  }
  if (can(permissions, "media", "create")) items.push({ label: "Media file", href: "/admin/media?upload=1" });
  if (can(permissions, "users", "manage_users")) items.push({ label: "User", href: "/admin/users?new=1" });
  return items;
}
