/**
 * Permission catalogue for the SUSAG Foundation manager.
 * Permissions are stored per role as { module: action[] } — "*" grants everything.
 */

export const ACTIONS = [
  "view",
  "create",
  "edit",
  "delete",
  "publish",
  "approve",
  "export",
  "import",
  "restore",
  "configure",
  "manage_users",
  "manage_settings",
] as const;
export type Action = (typeof ACTIONS)[number];

export const MODULES = {
  dashboard: "Overview",
  website: "Website Management",
  content: "Content Management",
  media: "Media Library",
  menus: "Navigation Menus",
  appearance: "Appearance",
  users: "Users & Permissions",
  security: "Security Center",
  backups: "Backup & Recovery",
  analytics: "Analytics & Reports",
  system: "System Administration",
  settings: "Settings",
  approvals: "Approval Workflow",
  audit: "Audit Log",
  integrations: "Integrations",
  privacy: "Privacy & Data",
} as const;
export type ModuleKey = keyof typeof MODULES;

export const ACTION_LABELS: Record<Action, string> = {
  view: "View",
  create: "Create",
  edit: "Edit",
  delete: "Delete",
  publish: "Publish",
  approve: "Approve",
  export: "Export",
  import: "Import",
  restore: "Restore",
  configure: "Configure",
  manage_users: "Manage users",
  manage_settings: "Manage settings",
};

export type PermissionMap = Record<string, string[]>;

/**
 * Modules added after the first release. Roles created earlier have no explicit
 * entry for them, so they inherit the permission of the module they grew out of
 * — no role migration needed, and nobody loses access overnight.
 */
const MODULE_FALLBACK: Record<string, string> = {
  media: "content",
  menus: "appearance",
};

export function can(permissions: PermissionMap | null | undefined, module: string, action: Action): boolean {
  if (!permissions) return false;
  const all = permissions["*"];
  if (Array.isArray(all) && (all.includes("*") || all.includes(action))) return true;
  const scoped = permissions[module];
  if (Array.isArray(scoped)) return scoped.includes("*") || scoped.includes(action);
  const fallback = MODULE_FALLBACK[module];
  if (fallback) {
    const inherited = permissions[fallback];
    if (Array.isArray(inherited)) return inherited.includes("*") || inherited.includes(action);
  }
  return false;
}

export function prettyPermissions(permissions: PermissionMap): string {
  const keys = Object.keys(permissions);
  if (keys.includes("*")) return "Full access";
  return `${keys.length} module${keys.length === 1 ? "" : "s"}`;
}

type RoleSeed = {
  name: string;
  slug: string;
  description: string;
  permissions: PermissionMap;
  system?: boolean;
};

const viewContent: PermissionMap = { content: ["view", "export"], dashboard: ["view"], analytics: ["view"] };

export const DEFAULT_ROLES: RoleSeed[] = [
  {
    name: "Super Administrator",
    slug: "super-administrator",
    description: "Unrestricted access to every module, including backups, roles and destructive operations.",
    permissions: { "*": ["*"] },
    system: true,
  },
  {
    name: "Administrator",
    slug: "administrator",
    description: "Full day-to-day administration except role/permission changes and backup restore.",
    permissions: {
      dashboard: ["view"],
      website: ["view", "edit", "configure", "manage_settings"],
      content: ["view", "create", "edit", "delete", "publish", "approve", "export", "import"],
      media: ["view", "create", "edit", "delete", "export"],
      menus: ["view", "edit", "configure", "manage_settings"],
      appearance: ["view", "edit", "configure", "manage_settings"],
      users: ["view"],
      security: ["view"],
      backups: ["view", "create", "export"],
      analytics: ["view", "export"],
      system: ["view", "configure"],
      settings: ["view", "edit", "manage_settings", "export", "import"],
      approvals: ["view", "approve"],
      audit: ["view", "export"],
      integrations: ["view", "configure"],
      privacy: ["view", "edit", "export"],
    },
    system: true,
  },
  {
    name: "Website Manager",
    slug: "website-manager",
    description: "Owns website identity, appearance, navigation and publishing.",
    permissions: {
      dashboard: ["view"],
      website: ["view", "edit", "configure", "manage_settings"],
      appearance: ["view", "edit", "configure", "manage_settings"],
      menus: ["view", "edit", "configure", "manage_settings"],
      media: ["view", "create", "edit", "delete", "export"],
      content: ["view", "create", "edit", "delete", "publish", "approve", "export"],
      approvals: ["view", "approve"],
      analytics: ["view"],
      audit: ["view"],
      system: ["view"],
    },
    system: true,
  },
  {
    name: "Content Manager",
    slug: "content-manager",
    description: "Creates and reviews content. Cannot change global settings or manage users.",
    permissions: {
      dashboard: ["view"],
      content: ["view", "create", "edit", "delete", "publish", "approve", "export", "import"],
      media: ["view", "create", "edit", "delete"],
      website: ["view"],
      approvals: ["view", "approve"],
      analytics: ["view"],
      audit: ["view"],
    },
    system: true,
  },
  {
    name: "Editor",
    slug: "editor",
    description: "Publishes and edits content submitted by authors.",
    permissions: {
      dashboard: ["view"],
      content: ["view", "create", "edit", "delete", "publish", "export"],
      media: ["view", "create", "edit", "delete"],
      approvals: ["view", "approve"],
      analytics: ["view"],
    },
    system: true,
  },
  {
    name: "Author",
    slug: "author",
    description: "Writes content and submits it for approval. Cannot publish.",
    permissions: {
      dashboard: ["view"],
      content: ["view", "create", "edit", "export"],
      media: ["view", "create", "edit"],
      approvals: ["view"],
    },
    system: true,
  },
  {
    name: "Project Manager",
    slug: "project-manager",
    description: "Manages projects, thematic areas and impact statistics.",
    permissions: {
      dashboard: ["view"],
      content: ["view", "create", "edit", "export"],
      analytics: ["view"],
    },
    system: true,
  },
  {
    name: "Donation Manager",
    slug: "donation-manager",
    description: "Manages donation records and campaigns. Cannot touch payment gateway credentials.",
    permissions: {
      dashboard: ["view"],
      content: ["view", "create", "edit"],
      analytics: ["view", "export"],
      privacy: ["view"],
    },
    system: true,
  },
  {
    name: "Finance Manager",
    slug: "finance-manager",
    description: "Reviews donation records, exports financial data and approves financial operations.",
    permissions: {
      dashboard: ["view"],
      analytics: ["view", "export"],
      approvals: ["view", "approve"],
    },
    system: true,
  },
  {
    name: "HR Manager",
    slug: "hr-manager",
    description: "Manages careers, team members and departments.",
    permissions: {
      dashboard: ["view"],
      content: ["view", "create", "edit"],
      users: ["view"],
    },
    system: true,
  },
  {
    name: "Marketing Manager",
    slug: "marketing-manager",
    description: "Manages subscribers, campaigns and content performance reporting.",
    permissions: { dashboard: ["view"], content: ["view", "edit"], analytics: ["view", "export"], privacy: ["view"] },
    system: true,
  },
  {
    name: "SEO Manager",
    slug: "seo-manager",
    description: "Manages metadata, redirects and search reporting.",
    permissions: { dashboard: ["view"], content: ["view", "edit"], analytics: ["view", "export"], website: ["view", "edit"] },
    system: true,
  },
  {
    name: "Media Manager",
    slug: "media-manager",
    description: "Uploads and organises images and documents.",
    permissions: { dashboard: ["view"], content: ["view", "create", "edit"], media: ["view", "create", "edit", "delete"], website: ["view"] },
    system: true,
  },
  {
    name: "Support Manager",
    slug: "support-manager",
    description: "Handles contact messages, FAQ entries and enquiries.",
    permissions: { dashboard: ["view"], content: ["view", "create", "edit"], privacy: ["view"], analytics: ["view"] },
    system: true,
  },
  {
    name: "Viewer / Auditor",
    slug: "viewer-auditor",
    description: "Read-only access for audits and board reporting.",
    permissions: viewContent,
    system: true,
  },
];

export const CONTENT_TYPES = {
  project: { label: "Projects", fields: ["summary", "body", "imageUrl", "region", "category"] },
  thematic: { label: "Thematic Areas", fields: ["summary", "body", "imageUrl", "category"] },
  team: { label: "Team Members", fields: ["summary", "body", "imageUrl", "category"] },
  partner: { label: "Partners & Donors", fields: ["imageUrl", "category", "summary"] },
  faq: { label: "FAQ", fields: ["summary", "body", "category"] },
  career: { label: "Careers", fields: ["summary", "body", "category", "region"] },
  document: { label: "Documents", fields: ["imageUrl", "category", "summary"] },
  testimonial: { label: "Testimonials", fields: ["summary", "imageUrl", "category"] },
} as const;
export type ContentTypeKey = keyof typeof CONTENT_TYPES;
