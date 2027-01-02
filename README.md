# SG Smart Glass website

Next.js 16 (App Router, Cache Components) site for www.sgsmartglass.com with PocketBase-backed projects and products and an admin dashboard at `/admin`.

```bash
npm ci
npm run dev      # development
npm run lint && npm run build && npx tsc --noEmit
```

## Configuration

See `.env.example`. `DTABASE_URL` (spelled as in Hostinger hPanel) is the PocketBase address. Tested with PocketBase 0.40.4.

Projects and products are switched to PocketBase separately. Until each is activated, the site shows the built-in data in `src/content/projects.ts` and `src/content/products.ts`.

Once products are active, the built-in ones are never used again. During a PocketBase outage the last good product pages stay online, and a build that cannot read the products stops, so the previous deployment stays live. A build without `DTABASE_URL` uses the built-in data.

On the live domain Hostinger sends every `/api/*` and `/_/` address to PocketBase, so **the website must not have routes under `/api`**. Enquiries use `/enquiry`, uploads use `/admin/media`, product uploads use `/admin/products/media`, and media is served from `/media/<record>/<file>` and `/product-media/<record>/<file>`.

A product image can have several uses: cover, clear state, private state, site photo, diagram and gallery. A product with a clear and a private image shows the comparison slider; its gallery images and videos appear below it.

Quote enquiries are emailed through Resend and need `RESEND_API_KEY`, `EMAIL_FROM` (a sender on a domain verified in Resend) and `EMAIL_TO` (comma-separated). If an email cannot be sent, `/enquiry` returns 503, the form asks the visitor to send the email or use WhatsApp, and the enquiry is written to the runtime log.

## Security

- PocketBase checks and stores passwords. A user can open the dashboard only if a superuser linked them in `sg_admins`.
- The browser holds a random session key. PocketBase stores its hash and the PocketBase token encrypted with it. Sessions end after 12 hours, 2 idle hours, logout or a password change.
- Collection rules, not only the website, protect every write. Published projects and media are public; drafts, notes, sessions and the audit log are not. A draft's media file can be opened by someone who knows its random address.
- The website limits login attempts, but PocketBase's API can also be called directly. Turn on Settings > Application > Rate limiting in PocketBase, after setting the trusted proxy header so that visitors are not counted as one address.

Package alerts, updates, CI, deployment and rollback are described in `SECURITY_MAINTENANCE.md`.

## PocketBase operations

These scripts work over HTTPS from any computer with this repository; SSH is not needed. Enter superuser details for the session only:

```bash
export DTABASE_URL=https://sgsmartglass.com
read -r PB_SUPERUSER_EMAIL && export PB_SUPERUSER_EMAIL
read -rs PB_SUPERUSER_PASSWORD && export PB_SUPERUSER_PASSWORD
```

`PB_SUPERUSER_TOKEN` can be used instead of the email and password. Migration and import only report unless `--apply` is given.

| Step | Command |
| --- | --- |
| Back up everything, including files | `node scripts/backup.mjs --out=<private folder>` |
| Create collections, link the admin, close registration | `node scripts/pb-migrate.mjs --admin=<email> --apply` |
| Import website and Drive projects (resumable) | `node scripts/import-projects.mjs --apply` |
| Verify the import | `node scripts/verify-import.mjs` |
| Switch the website to PocketBase | `node scripts/verify-import.mjs --activate` |

Products use the same migration command, then:

| Step | Command |
| --- | --- |
| Import the website's products | `node scripts/import-products.mjs --apply` |
| Verify them against the website | `node scripts/verify-products.mjs` |
| Switch the website to them | `node scripts/verify-products.mjs --activate` |

## Rollback

Products only: `node scripts/verify-products.mjs --deactivate` returns to the built-in products. `node scripts/pb-migrate.mjs --down=products --apply` also deletes the product collections and their files, and leaves projects alone.

1. `node scripts/verify-import.mjs --deactivate` returns the website to the built-in gallery.
2. Redeploy the previous commit if the code itself must be reverted.
3. `node scripts/pb-migrate.mjs --down --apply` deletes **all** `sg_*` collections, projects and products, with their files and restores the registration rule. Back up first. Users are not touched.
4. As a last resort, restore the backup in PocketBase under Settings > Backups. This replaces everything, including changes made since.
