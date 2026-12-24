# Backup & Recovery Guide

## What is stored
Archives are written to `SAF_STORAGE_DIR` (default `./storage/backups`) — outside the public web
root, so they are never reachable by URL. Download requires an authenticated session with the
`backups:export` permission.

| Type | Contents | Format |
| --- | --- | --- |
| `full` | Complete database | SQL (`pg_dump --no-owner --no-privileges`) |
| `database` | Complete database | SQL |
| `content` | Posts + structured content | JSON |
| `configuration` | Settings + roles | JSON |
| `media` | Media URL manifest | JSON |

Each archive records size, SHA-256 checksum, creator, trigger and verification state.

## Creating a backup
Backups → Create backup → choose type → Create backup. The action runs `pg_dump` synchronously
(120 s timeout) and returns the real result; if `pg_dump` fails, the panel shows the error instead
of a fake success message.

## Scheduling
Settings → Backup schedule (daily/weekly/monthly). Runs happen when an administrator opens the
dashboard, approvals screen or backup centre, or via "Run schedule now". Retention prunes the
oldest archives beyond the configured limit.

## Restoring
1. Open Backups → Restore a backup, choose a `full` or `database` archive.
2. Type `RESTORE` to confirm (anything else aborts).
3. The system verifies the archive checksum, then writes an automatic pre-restore snapshot.
4. `psql --file` applies the archive. Restores are logged with the pre-restore file name.

Only roles with `backups:restore` (Super Administrator by default) can restore.

## Verifying integrity
Backups → Verify recomputes the SHA-256 checksum and compares it with the stored value. A mismatch
marks the archive as corrupt and blocks restore.

## Disaster recovery checklist
1. Confirm the newest verified archive (Backups).
2. Download it to a second location.
3. Restore (see above), then open System Health and confirm all checks are `ok`.
4. Test sign-in with an administrator account; check the public website.
