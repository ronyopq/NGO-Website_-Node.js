# Installation & Deployment

## Requirements
- Node.js 20+ (tested on 22)
- PostgreSQL 14+ (`pg_dump`/`psql` available on the server for backups)
- `DATABASE_URL` environment variable

## Steps
```bash
npm install
npx drizzle-kit push        # creates all tables (existing tables are untouched)
npm run build
npm start
```

## Environment variables
| Variable | Purpose | Default |
| --- | --- | --- |
| `DATABASE_URL` | PostgreSQL connection string | required |
| `ADMIN_USERNAME` | Initial Super Administrator username | `saf-admin` |
| `ADMIN_PASSWORD` | Initial Super Administrator password | `saf-admin-2026` (change immediately) |
| `ADMIN_EMAIL` | Initial administrator email | `admin@susagfoundation.org` |
| `SAF_STORAGE_DIR` | Backup storage directory | `./storage/backups` (outside the public web root) |

## First run
On the first admin request the system bootstraps (idempotently): default roles, departments,
integration registry, default settings and the Super Administrator account. A marker row prevents
re-seeding, so content you delete is never recreated.

## Migrations
`npx drizzle-kit push` applies additive schema changes. All changes so far are additive: no
existing column or table is dropped or renamed. Roll back by restoring the pre-deployment backup
(Backups → Restore) which is created automatically before any restore.

## Updating
1. Run a full backup (Backups → Create backup → Full).
2. Deploy the new build.
3. Open System Health and confirm every health check reports `ok`.
