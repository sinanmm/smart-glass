# Dependency Security Audit & Patch Report

**Project:** `sg-app` (`sgsmartglass.com`)  
**Rollback Branch / Commit:** `backup/pre-security-audit` (`ab12c70`)  
**Environment Verified:** Node.js `v24.18.0`, npm `11.16.0` (Hostinger target runtime: Node.js `22.x`)  
**Production Readiness Status:** **Ready for Deployment** (pending your approval to commit/push and deploy; see browser note below)

---

## 1. Executive Summary

- **Initial Vulnerability Count:**
  - **Hostinger Scanner:** **27 vulnerabilities** (Critical: `1`, High: `10`, Moderate: `14`, Unknown: `2`) across `next`, `cross-spawn`, `js-yaml`, `flatted`, `semver` (`6.x` & `7.x`), and `minimatch`.
  - **Local `npm audit` Baseline:** **10 vulnerable package entries** (Critical: `1`, Moderate: `9`) across 474 lockfile packages.
- **Final Vulnerability Count (`npm audit`):** **0 vulnerabilities** (Critical: `0`, High: `0`, Moderate: `0`, Low: `0`, Info: `0` across 378 audited packages / 487 lockfile entries).
- **Remediation Approach:** Direct parent updates (`next` and `eslint-config-next` to `16.5.3`) followed by `npm audit fix` (without `--force`) and targeted semver-compatible `npm update js-yaml flatted`. No `overrides` were needed in `package.json`, and no UI, application code, environment variables, or business logic were modified.

---

## 2. Before & After Package Versions

### Hostinger Flagged Packages + Direct Dependencies

| Package | Type | Before | Hostinger Patched Target | After (Installed / Locked) | Status |
|---|---|---|---|---|---|
| `next` | Direct | `16.4.2` | `16.5.2` | `16.5.3` | Patched |
| `eslint-config-next` | Direct (dev) | `16.4.2` | — *(kept synced)* | `16.5.3` | Updated |
| `cross-spawn` | Transitive (`eslint`) | `7.0.6` | `7.1.1` | `7.1.2` | Patched |
| `js-yaml` | Transitive (`@eslint/eslintrc`) | `4.3.2` | `4.3.3` | `4.3.3` | Patched |
| `flatted` | Transitive (`flat-cache`) | `3.4.4` | `3.6.1` | `3.6.1` | Patched |
| `semver` (v6 branch) | Transitive (`eslint-plugin-*`, `@babel/*`, `node-exports-info`) | `6.3.1` | `6.3.2` | `6.3.2` | Patched |
| `semver` (v7 branch) | Transitive (`sharp`, `is-bun-module`, `@typescript-eslint/typescript-estree`) | `7.8.5` | `7.8.6` | `7.8.6` | Patched |
| `minimatch` (v10/v11 branch) | Transitive (`@typescript-eslint/typescript-estree`) | `10.2.6` | `11.0.8` | `11.0.22` | Patched |

*(Note: `minimatch@3.1.5` under `eslint` / `eslint-plugin-*` is already on the patched 3.x release and was preserved.)*

---

## 3. Direct & Transitive Dependencies Fixed

### Direct Dependency Updates (`package.json`)
- `next`: `16.4.2` → `16.5.3`
  - Resolves advisories reported by `npm audit`: `GHSA-mfr8-8qww-v76h`, `GHSA-vc7v-qv4w-wrv8`, `GHSA-7qx7-33qx-rqx2`, `GHSA-f3mh-rxg3-f5g2`, `GHSA-pc58-hwjq-p385`, `GHSA-rhh4-g77r-r9qj`, `GHSA-vvgp-ww4w-46vf` (cache disclosure, image optimization SVG bypass, Edge HttpOnly header leak, self-hosted response forwarding, and fallback shell poisoning).
- `eslint-config-next`: `16.4.2` → `16.5.3` (keeps `@next/eslint-plugin-next` aligned with `next@16.5.3` and pulls patched `typescript-eslint@8.77.0`).

### Transitive Dependency Updates (`package-lock.json`)
- `cross-spawn`: `7.0.6` → `7.1.2` (`GHSA-ghv9-86vm-4v8m`, `GHSA-m6qr-m48x-3xhh`, `GHSA-w3gc-668g-rf8f`).
- `js-yaml`: `4.3.2` → `4.3.3` (Hostinger scanner target `4.3.3`).
- `flatted`: `3.4.4` → `3.6.1` (Hostinger scanner target `3.6.1`).
- `semver`: `6.3.1` → `6.3.2` and `7.8.5` → `7.8.6` across root, `sharp`, `is-bun-module`, and `@typescript-eslint/typescript-estree` (`GHSA-rfgr-cjwv-66j6`).
- `minimatch`: `10.2.6` → `11.0.22` via `@typescript-eslint/*` / `typescript-eslint` `8.71.2` → `8.77.0` (`GHSA-g3hv-75wg-m249`, `GHSA-c859-jr93-m5j4`).
- Associated ecosystem updates pulled cleanly by `next@16.5.3` and `typescript-eslint@8.77.0`:
  - `sharp`: `0.35.5` → `0.35.6` (with `@img/sharp-*` `0.35.5` → `0.35.6`, `@img/sharp-libvips-*` `1.3.4` → `1.3.5`)
  - `@next/env`, `@next/eslint-plugin-next`, `@next/swc-*`: `16.4.2` → `16.5.3`
  - `@next/safe-image-optimization` (`0.0.5`, new Next.js 16.5.3 transitive dependency)
  - `@swc/helpers`: `0.5.23` → `0.5.24`, `fastq`: `1.20.3` → `1.20.5`, `brace-expansion`: `5.0.12` → `5.1.6`, `ignore`: `7.0.12` → `7.0.18`

---

## 4. Files Modified

- `package.json` — Updated `"next"` and `"eslint-config-next"` from `"16.4.2"` to `"16.5.3"`. Preserved `"build": "next build --webpack"`, React `19.3.0`, and all existing scripts/configuration.
- `package-lock.json` — Regenerated cleanly via `npm install`, `npm audit fix`, `npm update js-yaml flatted`, and verified via clean `npm ci`.
- `SECURITY_PATCH_REPORT.md` — This remediation report.

*(Zero changes were made to `src/`, `public/`, `next.config.ts`, `tsconfig.json`, or `eslint.config.mjs`.)*

---

## 5. Build, Test & Regression Verification Results

1. **Clean Dependency Install (`rm -rf node_modules .next && npm ci`):**
   - **Passed** (`added 371 packages, and audited 378 packages`).
2. **Final Security Audit (`npm audit`):**
   - **Passed** (`found 0 vulnerabilities` — 0 Critical, 0 High, 0 Moderate, 0 Low).
3. **TypeScript Validation (`npx tsc --noEmit`):**
   - **Passed** (`0` errors).
4. **ESLint (`npm run lint`):**
   - **Passed** (`0` errors; `48` pre-existing `@typescript-eslint/no-unused-vars` warnings in existing `src/` files).
5. **Production Build (`npm run build` → `next build --webpack`):**
   - **Passed** on `Next.js 16.5.3 (webpack)` in `4.2s` compile + `1835ms` TypeScript check; all `28/28` routes/static pages generated cleanly.
6. **Production Runtime Smoke Tests (`npx next start -p 3099`):**
   - **HTTP 200 Verified** across all 20 `/sitemap.xml` routes (`/`, `/products`, all 6 `/products/[slug]` routes, `/applications`, `/projects`, all 8 `/projects/[slug]` routes, `/about`, `/contact`), `/robots.txt`, and compiled CSS (`85,154 bytes`), self-hosted `.woff2` fonts (`36,980` and `24,436` bytes), JS chunks, and client SVG assets.
   - **API Validation Verified (`POST /api/enquiry`):** Invalid payload rejected with `HTTP 400`; valid payload accepted with `HTTP 200` and generated lead ID.
7. **Automated Browser Regression Tests:**
   - **Not Run (Tool Unavailable):** The Chrome DevTools MCP (`chrome_devtools` `list_pages`) could not connect because Chrome was not running with remote debugging enabled (`DevToolsActivePort` missing). No interactive browser DOM/viewport regression test could be executed automatically in this session. *(All server-rendered HTML, CSS, font, JS, and API endpoints were verified via HTTP against `next start`.)*

---

## 6. Remaining Vulnerabilities & Notices

- **Known Vulnerabilities:** **0** in `npm audit`.
- **Non-Security Deprecation Notice:** `eslint@9.39.5` prints `This version is no longer supported` during `npm ci`. Leaving `eslint` on `^9` was intentional to preserve compatibility with `eslint-config-next@16.5.3` plugins and `eslint.config.mjs`; this is a maintenance notice, not a vulnerability.

---

## 7. Hostinger Deployment Instructions

1. Ensure Hostinger Node.js runtime is set to **Node.js 22.x** (verified compatible with Next.js `16.5.3` and React `19.3.0`).
2. Confirm `"build": "next build --webpack"` remains in `package.json` (already preserved) so Hostinger uses Webpack rather than Turbopack during build.
3. Self-hosted fonts in `public/fonts` (`next/font/local` in `src/app/layout.tsx`) remain intact, avoiding external Google Fonts build-time network fetches on Hostinger.
4. Once you approve committing/pushing (or uploading files directly in Hostinger hPanel):
   - Deploy from GitHub or upload the updated project files (`package.json`, `package-lock.json`, and existing app files — excluding `node_modules` and `.next` when uploading zip/files so Hostinger runs a clean build).
   - Hostinger build steps:
     ```bash
     npm ci
     npm run build
     ```
   - Start command: `npm run start`
5. Re-run Hostinger's security scanner after deployment to confirm the 27 findings clear.

---

## 8. Rollback Instructions

A local Git backup branch (`backup/pre-security-audit`) was created at pre-audit commit `ab12c70` before any changes were made.

- **Rollback to pre-audit lockfile and `package.json`:**
  ```bash
  git checkout backup/pre-security-audit -- package.json package-lock.json
  rm -rf node_modules .next
  npm ci
  npm run build
  ```
- **Or reset the local branch completely:**
  ```bash
  git reset --hard backup/pre-security-audit
  rm -rf node_modules .next
  npm ci
  ```

---

## 9. Next Step (Awaiting Approval)

No changes have been pushed to GitHub or deployed to Hostinger. Review the results above and confirm if you would like to commit and push these dependency security updates to `main`.
