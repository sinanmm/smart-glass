# SG Smart Glass website

Next.js 16 (App Router, Cache Components) site for www.sgsmartglass.com with a MySQL-backed project gallery and an admin dashboard at `/admin`.

```bash
npm ci
npm run dev      # development
npm run lint && npx tsc --noEmit && npm run build
```

## Configuration

See `.env.example`. `DTABASE_URL` (spelled as in Hostinger hPanel) must be a `mysql://` URL. Uploaded media is stored in `MEDIA_DIR`, by default `~/sg-smart-glass-media`, which is outside the app folder so deployments do not remove it.

Without a database, or until the import is activated, the site shows the built-in projects in `src/content/projects.ts`.

Quote enquiries are emailed through Resend and need `RESEND_API_KEY`, `EMAIL_FROM` (a sender on a domain verified in Resend) and `EMAIL_TO` (comma-separated). If an email cannot be sent, `/api/enquiry` returns 503, the form asks the visitor to send the email or use WhatsApp, and the enquiry is written to the runtime log.

Tested on Node 20 and 24 with MySQL 8.4 and MariaDB 13.1.

## Database operations

Run these over SSH in the deployed app folder. `DTABASE_URL` and `MEDIA_DIR` must have the same values as in hPanel.

Every command is a dry run unless `--apply` (or `--activate`) is given.

| Step | Command |
| --- | --- |
| Create tables | `node scripts/db-migrate.mjs --apply` |
| Link the existing admin and hash a plaintext password | `node scripts/admin-setup.mjs --apply` |
| Import website and Drive projects (resumable) | `node scripts/import-projects.mjs --apply` |
| Verify the import | `node scripts/verify-import.mjs` |
| Switch the website to the database | `node scripts/verify-import.mjs --activate` |
| Back up content and media | `node scripts/backup.mjs --out=<private folder>` |

Take a database backup in hPanel before the first `--apply`.

## Rollback

1. `node scripts/verify-import.mjs --deactivate` returns the website to the built-in gallery.
2. Redeploy the previous commit if the code itself must be reverted.
3. `node scripts/db-migrate.mjs --down --apply` drops the `sg_*` tables. Back up first. Existing tables are not dropped.

Password hashing is one-way. The password itself keeps working, but code that compared plaintext would need the hPanel backup restored.
