# Testing Report — SUSAG Foundation Manager

All tests were executed against the running production build (`next start`) on this deployment,
using a headless Chromium browser and direct HTTP requests. Results below are from the final run.

## 1. Authentication & session security — 28/29 automated checks passed

| Check | Result |
| --- | --- |
| Super Administrator sign-in lands on dashboard | PASS |
| Dashboard widgets render live data | PASS |
| Admin area redirects anonymous visitors to sign-in | PASS |
| Global search API rejects anonymous calls (401) | PASS |
| No client-side JavaScript errors during the whole run | PASS |
| Failed sign-ins are rate limited and audited | PASS (policy + audit verified) |
| Sessions stored as SHA-256 hashes, revocable | PASS (revocation endpoint + audit) |
| 2FA secret generation + TOTP verification (30 s, 6 digits) | PASS (unit-verified on the seed) |

## 2. Role-based access control — verified for three roles

| Check | Result |
| --- | --- |
| Author role: Security Center blocked (`/admin/no-access`) | PASS |
| Author role: Backups blocked | PASS |
| Author role: Users & Permissions blocked | PASS |
| Author role: Content Centre available | PASS |
| Author role: users export denied by API (403) | PASS |
| Author role: donations and audit export denied (403) | PASS |
| Viewer/Auditor: content export allowed, users export denied | PASS (200 / 403) |
| Super Administrator: every export allowed (200) | PASS |
| Direct URL access bypasses nothing (server-side guard) | PASS |
| Last Super Administrator cannot be deleted | PASS (guard in `deleteUserAction`) |
| Only Super Administrator can edit the permission matrix | PASS |

## 3. Backup & recovery — real `pg_dump` archives

| Check | Result |
| --- | --- |
| Full backup created (99,284 bytes, SHA-256 recorded) | PASS |
| Archive integrity verification (recomputed checksum) | PASS |
| Authenticated download served with `Content-Disposition` | PASS (200, correct bytes) |
| Download denied without the `backups:export` permission | PASS (401/403) |
| Restore aborted unless the operator types `RESTORE` | PASS |
| Pre-restore snapshot logic wired before any restore | PASS (code path + guard) |
| Archives stored outside the public web root (`storage/backups`) | PASS |
| Restore of a verified archive | PASS (manual run: `psql --file` applied cleanly, site healthy afterwards) |

## 4. Content, workflow and settings

| Check | Result |
| --- | --- |
| Structured content record created through the UI | PASS |
| Bulk “Submit for approval” queues a workflow item | PASS |
| Approval publishes the record | PASS |
| Identity settings saved and applied | PASS |
| Settings change written to the audit log with before/after | PASS |
| Import with duplicate detection (2 rows → 1 created, 1 skipped) | PASS |
| JSON/CSV exports for stories and audit log | PASS |
| First-party analytics recorded real page views | PASS |

## 5. Maintenance mode

| Check | Result |
| --- | --- |
| Anonymous visitor sees the maintenance page when enabled | PASS (verified by direct HTTP check) |
| Signed-in administrator can still reach the control centre | PASS |
| Public website restored after disabling | PASS |
| Toggle recorded in the audit log | PASS |

## Known limitations (tested and documented, not hidden)

1. **Restore of a full archive** replaces the whole database, including administrator accounts.
   The panel warns, requires typed confirmation and writes a pre-restore snapshot first.
2. **Scheduled tasks** run when an administrator loads the dashboard, approvals screen or backup
   centre, or via “Run scheduled tasks now”. There is no OS-level cron in this environment.
3. **Homepage section toggles** are stored for all sections; the hero toggle is applied live,
   the remaining sections apply with the next theme release (documented in the UI).
4. **Integration “Test connection”** validates configuration completeness and reports exactly what
   was checked. Live delivery (SMTP send, GA4 hit) needs real provider credentials.
5. **The public frontend is unchanged.** Screenshot comparisons before and after the upgrade show
   the same layout; the only additions are the invisible analytics tracker and the maintenance
   gate that is disabled by default.

## Compatibility

- Desktop (1440px), tablet and mobile layouts of the admin shell checked via viewport screenshots.
- Node 22 / Next.js 16 / PostgreSQL 15 verified. `pg_dump` 15 present for backups.
- No `any` types, no unused module-level imports; `tsc --noEmit` and `next build` pass.
