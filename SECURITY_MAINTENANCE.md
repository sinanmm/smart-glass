# Security maintenance

## What runs

| What | When | Blocks |
| --- | --- | --- |
| Dependabot alerts and security update PRs | When GitHub lists an advisory | Nothing; opens a PR |
| Dependabot version updates (npm minor and patch in one PR, GitHub Actions) | Mondays, 08:00 India | Nothing; opens a PR |
| `CI` workflow: `npm audit`, dependency review, `npm ci`, typecheck, lint, build, smoke tests | Every PR and push to `main` | Merging, once `ci-ok` is required (below) |
| `Security audit` workflow: `npm audit`, registry signatures, maintainers' own advisories | Daily, about 08:17 India | Nothing; a failed run sends a notification |

High and critical advisories fail the checks, in development packages too. Lower ones are printed in the log and must still be read. There is no ignore list.

CI has read-only access, uses no secrets and cannot deploy. It builds with the built-in products and projects, so **PocketBase data, a real admin login and uploads are not tested there**; check them by hand after a deployment.

## One-time GitHub settings

A repository administrator must do this at github.com/sinanmm/smart-glass, after the files are on `main` and `CI` has run once:

1. **Settings > Advanced Security**: enable Dependency graph, Dependabot alerts and Dependabot security updates. Without the last one no security PRs are opened.
2. **Settings > Rules > Rulesets > New branch ruleset** for `main`, enforcement Active, with an empty bypass list:
   - Require a pull request before merging. Set 1 approval only if a second person can review; you cannot approve your own PR.
   - Require status checks to pass: `ci-ok`, and require branches to be up to date.
   - Block force pushes and restrict deletions.
3. **Settings > General**: leave "Allow auto-merge" off.
4. **Settings > Actions > General**: workflow permissions "Read repository contents". Do not add production secrets.
5. **Profile > Settings > Notifications**: turn on Dependabot alerts and failed Actions workflows. Scheduled-run emails go to the person who last edited the schedule.

GitHub pauses scheduled workflows in a public repository after 60 days without activity. Re-enable it under Actions > Security audit.

## Handling an alert

Sources: Dependabot, a failed `Security audit`, or Hostinger's scanner. They can disagree for days, because a maintainer's advisory reaches the npm database later. `npm audit` showing 0 does not disprove an alert.

1. Open the advisory in the package's own repository. Confirm the affected range, the patched version, and that **no newer advisory calls that fix incomplete**.
2. `npm ls <package>` shows the installed version and what needs it.
3. Use the Dependabot PR, or on a branch run `npm update <package>`. If its parent blocks the patched version, update the parent. Use `overrides` in `package.json` only as a last resort. Never use `npm audit fix --force`.
4. Run the checks:
   ```bash
   npm ci && npm audit && npm run typecheck && npm run lint && npm run build && npm run test:smoke
   GITHUB_TOKEN=<token without scopes> npm run audit:upstream
   ```
5. If there is no patched version, keep the alert open, record the exposure and next review date in an issue, and remove or replace the package if it is reachable in production.

Aim to fix critical alerts within a day, high within three days and the rest in the weekly update.

## Approving an update

- `ci-ok` is green and the PR changes only `package.json`, `package-lock.json` or workflow files.
- Read the release notes of `next`, `react`, `sharp` and `zod`; they run in production. Keep `next` and `eslint-config-next` on the same version.
- Major versions are never proposed as routine updates. Plan them separately.
- A person merges. Nothing merges automatically.

## Deploying

**If Hostinger is set to deploy `main` automatically, merging is deploying.** Check this in hPanel. For a separate approval step, turn automatic deployment off and start it by hand.

1. Note the commit that is live now. Updates to packages need no PocketBase migration.
2. Deploy `main` from hPanel (Node.js 22, `npm ci`, `npm run build`, `npm run start`).
3. Check the home page, a product, a project with its media, one old `.php` address, the favicon, admin login, and that a test enquiry arrives.
4. Run Hostinger's scanner again.

## Rolling back

1. Redeploy the previous commit in hPanel, or `git revert <commit>` (`git revert -m 1 <merge commit>`) through a PR, then deploy.
2. Do not restore PocketBase for a package problem: that discards newer content. For data problems see "Rollback" in `README.md`.
3. A rollback brings the vulnerability back. Keep the alert open and prepare another fix.

## Log

| Date | Change |
| --- | --- |
| 2027-01-02 | `js-yaml` 4.3.3 to 4.4.1: GHSA-g2q5-q47w-mgwf, GHSA-crgq-37j7-w85h (high, fixed in 4.4.0) and GHSA-82pm-4f9v-ffh7 (high, the incomplete 4.4.0 fix). Development only, through `eslint`. |
| 2027-01-02 | `minimatch` 11.0.25 to 11.0.33: GHSA-58cg-cf7x-xrp8 (medium), GHSA-j45f-28x4-x885 (low). Development only, through `typescript-eslint`. |
