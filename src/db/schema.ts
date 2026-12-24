import {
  boolean,
  integer,
  jsonb,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

/** News, stories and field updates shown on the public website. */
export const stories = pgTable("stories", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 180 }).notNull().unique(),
  title: varchar("title", { length: 220 }).notNull(),
  excerpt: text("excerpt").notNull(),
  body: text("body").notNull(),
  category: varchar("category", { length: 80 }).notNull().default("Story"),
  country: varchar("country", { length: 80 }).notNull().default("Global"),
  imageUrl: text("image_url").notNull(),
  author: varchar("author", { length: 120 }).notNull().default("SAF Communications"),
  featured: boolean("featured").notNull().default(false),
  published: boolean("published").notNull().default(true),
  publishedAt: timestamp("published_at", { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  /** WordPress-style trash: a non-null value means the post sits in the bin. */
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
});

/** Donation pledges submitted through the public donate form. */
export const donations = pgTable("donations", {
  id: serial("id").primaryKey(),
  donorName: varchar("donor_name", { length: 160 }).notNull(),
  email: varchar("email", { length: 180 }).notNull(),
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 8 }).notNull().default("CHF"),
  programme: varchar("programme", { length: 160 }).notNull().default("Where it is needed most"),
  frequency: varchar("frequency", { length: 20 }).notNull().default("one-time"),
  message: text("message"),
  status: varchar("status", { length: 24 }).notNull().default("pledged"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Contact form submissions. */
export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  email: varchar("email", { length: 180 }).notNull(),
  organisation: varchar("organisation", { length: 180 }),
  subject: varchar("subject", { length: 200 }).notNull(),
  message: text("message").notNull(),
  handled: boolean("handled").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Newsletter subscribers. */
export const subscribers = pgTable("subscribers", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 180 }).notNull().unique(),
  source: varchar("source", { length: 80 }).notNull().default("website"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Simple site visit counter used for the admin dashboard. */
export const pageViews = pgTable("page_views", {
  id: serial("id").primaryKey(),
  path: varchar("path", { length: 240 }).notNull(),
  views: integer("views").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Story = typeof stories.$inferSelect;
export type NewStory = typeof stories.$inferInsert;
export type Donation = typeof donations.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type Subscriber = typeof subscribers.$inferSelect;

/* ==========================================================================
   SUSAG Foundation Manager — enterprise administration schema.
   Existing tables above are untouched; these tables only add management data.
   ========================================================================== */

/** Departments used to scope content ownership and reporting. */
export const departments = pgTable("departments", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull().unique(),
  description: text("description"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Roles with a JSON permission map: { module: [actions] }. "*" = full access. */
export const roles = pgTable("roles", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull().unique(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  description: text("description"),
  permissions: jsonb("permissions").notNull().default({}),
  system: boolean("system").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Administrator accounts. */
export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  fullName: varchar("full_name", { length: 160 }).notNull(),
  username: varchar("username", { length: 80 }).notNull().unique(),
  email: varchar("email", { length: 180 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  roleId: integer("role_id").notNull(),
  departmentId: integer("department_id"),
  jobTitle: varchar("job_title", { length: 120 }),
  phone: varchar("phone", { length: 60 }),
  avatarUrl: text("avatar_url"),
  status: varchar("status", { length: 24 }).notNull().default("active"),
  mustChangePassword: boolean("must_change_password").notNull().default(false),
  twoFactorSecret: varchar("two_factor_secret", { length: 64 }),
  twoFactorEnabled: boolean("two_factor_enabled").notNull().default(false),
  passwordChangedAt: timestamp("password_changed_at", { withTimezone: true }),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  failedAttempts: integer("failed_attempts").notNull().default(0),
  lockedUntil: timestamp("locked_until", { withTimezone: true }),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  lastLoginIp: varchar("last_login_ip", { length: 80 }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Active administrator sessions (hashed tokens, never plain). */
export const adminSessions = pgTable("admin_sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  tokenHash: varchar("token_hash", { length: 128 }).notNull().unique(),
  ip: varchar("ip", { length: 80 }),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
});

/** Login attempts (successful and failed) for the security centre. */
export const loginAttempts = pgTable("login_attempts", {
  id: serial("id").primaryKey(),
  username: varchar("username", { length: 120 }).notNull(),
  success: boolean("success").notNull(),
  ip: varchar("ip", { length: 80 }),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Immutable audit trail for privileged actions. */
export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id"),
  username: varchar("username", { length: 120 }),
  action: varchar("action", { length: 120 }).notNull(),
  module: varchar("module", { length: 80 }).notNull(),
  recordId: varchar("record_id", { length: 120 }),
  result: varchar("result", { length: 24 }).notNull().default("success"),
  ip: varchar("ip", { length: 80 }),
  meta: jsonb("meta"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Per-user and role notifications. */
export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id"),
  roleSlug: varchar("role_slug", { length: 120 }),
  type: varchar("type", { length: 60 }).notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  body: text("body"),
  href: varchar("href", { length: 200 }),
  read: boolean("read").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Key/value website configuration (identity, appearance, header, footer…). */
export const settings = pgTable("settings", {
  key: varchar("key", { length: 120 }).primaryKey(),
  value: jsonb("value").notNull(),
  updatedBy: varchar("updated_by", { length: 120 }),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Content revision history for restore and compare. */
export const revisions = pgTable("revisions", {
  id: serial("id").primaryKey(),
  entityType: varchar("entity_type", { length: 60 }).notNull(),
  entityId: integer("entity_id").notNull(),
  entityLabel: varchar("entity_label", { length: 220 }),
  data: jsonb("data").notNull(),
  userId: integer("user_id"),
  username: varchar("username", { length: 120 }),
  note: varchar("note", { length: 200 }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Structured content managed by the content centre (projects, team, FAQ…). */
export const contentItems = pgTable("content_items", {
  id: serial("id").primaryKey(),
  type: varchar("type", { length: 60 }).notNull(),
  title: varchar("title", { length: 220 }).notNull(),
  slug: varchar("slug", { length: 220 }),
  summary: text("summary"),
  body: text("body"),
  imageUrl: text("image_url"),
  category: varchar("category", { length: 80 }),
  region: varchar("region", { length: 80 }),
  departmentId: integer("department_id"),
  status: varchar("status", { length: 24 }).notNull().default("published"),
  data: jsonb("data").notNull().default({}),
  sortOrder: integer("sort_order").notNull().default(0),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  createdBy: integer("created_by"),
  updatedBy: varchar("updated_by", { length: 120 }),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Approval workflow queue (draft → submitted → review → approved → published). */
export const workflowItems = pgTable("workflow_items", {
  id: serial("id").primaryKey(),
  entityType: varchar("entity_type", { length: 60 }).notNull(),
  entityId: integer("entity_id").notNull(),
  title: varchar("title", { length: 220 }).notNull(),
  status: varchar("status", { length: 24 }).notNull().default("submitted"),
  submittedBy: integer("submitted_by"),
  submittedByName: varchar("submitted_by_name", { length: 120 }),
  reviewerId: integer("reviewer_id"),
  decisionBy: integer("decision_by"),
  decisionByName: varchar("decision_by_name", { length: 120 }),
  comment: text("comment"),
  scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  history: jsonb("history").notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Backup archive metadata. Payloads live outside the public web root. */
export const backups = pgTable("backups", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  type: varchar("type", { length: 40 }).notNull(),
  status: varchar("status", { length: 24 }).notNull().default("completed"),
  sizeBytes: integer("size_bytes").notNull().default(0),
  checksum: varchar("checksum", { length: 80 }),
  storage: varchar("storage", { length: 60 }).notNull().default("local-private"),
  fileName: varchar("file_name", { length: 240 }).notNull(),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  createdBy: integer("created_by"),
  createdByName: varchar("created_by_name", { length: 120 }),
  trigger: varchar("trigger", { length: 40 }).notNull().default("manual"),
  note: text("note"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Integration configuration. Secrets are write-only through the UI. */
export const integrations = pgTable("integrations", {
  id: serial("id").primaryKey(),
  key: varchar("key", { length: 80 }).notNull().unique(),
  name: varchar("name", { length: 160 }).notNull(),
  enabled: boolean("enabled").notNull().default(false),
  config: jsonb("config").notNull().default({}),
  status: varchar("status", { length: 40 }).notNull().default("not_configured"),
  lastCheckedAt: timestamp("last_checked_at", { withTimezone: true }),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Personal (non-global) preferences for each administrator. */
export const userPrefs = pgTable("user_prefs", {
  userId: integer("user_id").primaryKey(),
  theme: varchar("theme", { length: 12 }).notNull().default("light"),
  language: varchar("language", { length: 12 }).notNull().default("en"),
  timezone: varchar("timezone", { length: 60 }).notNull().default("Europe/Zurich"),
  dateFormat: varchar("date_format", { length: 30 }).notNull().default("dd MMM yyyy"),
  landingPage: varchar("landing_page", { length: 120 }).notNull().default("/admin"),
  widgets: jsonb("widgets").notNull().default([]),
  notificationPrefs: jsonb("notification_prefs").notNull().default({}),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Import history for the import & export centre. */
export const importJobs = pgTable("import_jobs", {
  id: serial("id").primaryKey(),
  kind: varchar("kind", { length: 60 }).notNull(),
  fileName: varchar("file_name", { length: 240 }),
  total: integer("total").notNull().default(0),
  created: integer("created").notNull().default(0),
  updated: integer("updated").notNull().default(0),
  skipped: integer("skipped").notNull().default(0),
  errors: jsonb("errors").notNull().default([]),
  conflictPolicy: varchar("conflict_policy", { length: 24 }).notNull().default("skip"),
  userId: integer("user_id"),
  username: varchar("username", { length: 120 }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Role = typeof roles.$inferSelect;
export type AdminUser = typeof adminUsers.$inferSelect;
export type AuditLog = typeof auditLogs.$inferSelect;
export type ContentItem = typeof contentItems.$inferSelect;
export type WorkflowItem = typeof workflowItems.$inferSelect;
export type BackupRecord = typeof backups.$inferSelect;
export type Setting = typeof settings.$inferSelect;
export type Revision = typeof revisions.$inferSelect;
export type Notification = typeof notifications.$inferSelect;

/** First-party analytics events used for real traffic reporting. */
export const visitEvents = pgTable("visit_events", {
  id: serial("id").primaryKey(),
  path: varchar("path", { length: 240 }).notNull(),
  visitorId: varchar("visitor_id", { length: 64 }),
  referrerHost: varchar("referrer_host", { length: 160 }),
  device: varchar("device", { length: 20 }).notNull().default("desktop"),
  country: varchar("country", { length: 60 }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type VisitEvent = typeof visitEvents.$inferSelect;

/* ------------------------------------------------------------------ *
 * Media library (WordPress "Media")
 * ------------------------------------------------------------------ */

/** Every image or file that has been uploaded from the admin. */
export const media = pgTable("media", {
  id: serial("id").primaryKey(),
  /** Public URL the website renders (Supabase Storage URL or /api/media/file/:id). */
  url: text("url").notNull(),
  /** Path inside the storage bucket, when the file lives in Supabase Storage. */
  storageKey: text("storage_key"),
  /** "supabase" | "database" | "external" */
  provider: varchar("provider", { length: 20 }).notNull().default("supabase"),
  filename: varchar("filename", { length: 240 }).notNull(),
  mimeType: varchar("mime_type", { length: 120 }).notNull().default("application/octet-stream"),
  size: integer("size").notNull().default(0),
  width: integer("width"),
  height: integer("height"),
  alt: varchar("alt", { length: 240 }),
  title: varchar("title", { length: 240 }),
  caption: text("caption"),
  folder: varchar("folder", { length: 80 }).notNull().default("uploads"),
  uploadedById: integer("uploaded_by_id"),
  uploadedByName: varchar("uploaded_by_name", { length: 120 }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Fallback file store. Used when Supabase Storage is not configured, so uploads
 * still work on a serverless host with no writable disk.
 */
export const mediaBlobs = pgTable("media_blobs", {
  mediaId: integer("media_id").primaryKey(),
  data: text("data").notNull(),
});

/* ------------------------------------------------------------------ *
 * Navigation menus (WordPress "Appearance → Menus")
 * ------------------------------------------------------------------ */

export const menuItems = pgTable("menu_items", {
  id: serial("id").primaryKey(),
  /** primary | footer | mobile | utility — the theme location. */
  location: varchar("location", { length: 40 }).notNull().default("primary"),
  label: varchar("label", { length: 160 }).notNull(),
  href: text("href").notNull().default("#"),
  parentId: integer("parent_id"),
  sortOrder: integer("sort_order").notNull().default(0),
  target: varchar("target", { length: 20 }).notNull().default("_self"),
  enabled: boolean("enabled").notNull().default(true),
  /** Render the item as a call-to-action button. */
  highlight: boolean("highlight").notNull().default(false),
  description: varchar("description", { length: 240 }),
  /** Mega-menu banner image. */
  image: text("image"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type MediaItem = typeof media.$inferSelect;
export type MenuItem = typeof menuItems.$inferSelect;
