# WordPress mapping

This environment runs Next.js + PostgreSQL and cannot host PHP/WordPress. The management system was
therefore implemented against the existing Next.js build of the SAF website, following the same
architecture the WordPress plugin would use. The table below maps every requested deliverable to
its implementation here and to its WordPress equivalent.

| Requested module | Implemented here (Next.js) | WordPress equivalent |
| --- | --- | --- |
| Admin shell, navigation, global search | `src/components/admin/shell.tsx`, `/admin/*` | Admin menu + `admin_enqueue_scripts` |
| RBAC, roles, permission matrix | `src/lib/admin/rbac.ts`, `/admin/roles`, `actionGuard()` | Roles/capabilities + `current_user_can()` |
| Users, departments, sessions | `admin_users`, `admin_sessions`, `/admin/users` | `wp_users`, user meta, sessions |
| Audit log | `audit_logs` + `audit()` helper | Custom table + hooks (`save_post`, `profile_update`…) |
| Approval workflow | `workflow_items`, `/admin/approvals` | Custom post statuses + `wp_insert_post` hooks |
| Website identity | `settings` key `identity`, `/admin/website` | Theme Customizer / Settings API |
| Appearance, header, footer, homepage | `settings` keys `appearance`, `header`, `footer`, `homepage` | Customizer + theme.json |
| Content centre | `content_items`, `/admin/content` | Custom post types (projects, team, partners, FAQ…) |
| Backups & recovery | `src/lib/admin/backup.ts` (pg_dump), `/admin/backups` | `mysqldump` + scheduled backups (UpdraftPlus-style) |
| Security centre | `/admin/security`, login attempts, lockouts, 2FA | Rate limiting, `wp_authenticate`, TOTP plugin |
| Notifications | `notifications` + role targeting | Custom table + `wp_mail` |
| Analytics | `visit_events` first-party collector | GA4 plugin or `wp_stats` |
| Import / export | `/api/admin/export`, `import_jobs` | CSV/WXR exporters, importer |
| System health | `/admin/system`, `src/lib/admin/system.ts` | Site Health screen |
| Plugins & themes | `/admin/plugins` (module + package registry) | `wp_plugins`, `wp_themes` |
| Integrations | `integrations` table, `/admin/integrations` | Settings API + options with secrets |
| Privacy | `/admin/privacy`, erasure/anonymisation | Privacy tools (`wp_erase_data`) |
| Maintenance mode | `settings.system.maintenanceMode` | `.maintenance` flag |

## Porting the code to WordPress
1. Create the plugin `susag-foundation-manager` with the same module names as classes
   (`SAF_Manager_Roles`, `SAF_Manager_Backup`, `SAF_Manager_Audit`, …) and register the admin menu.
2. Replace `settings` reads with `get_option`/Customizer and `actionGuard()` with
   `current_user_can()`; the permission matrix maps 1:1 onto WordPress capabilities.
3. Replace the Drizzle queries with `$wpdb->prepare()`; the audit and backup tables keep the same
   columns.
4. Replace `pg_dump`/`psql` with `mysqldump`/`mysql` and keep the same verification + restore flow.
5. Replace the visit collector with a GA4 integration; keep the same reporting queries.
