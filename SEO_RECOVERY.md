# SEO migration recovery

Redirect map: `src/content/legacyRedirects.ts`. Replacement pages: `src/content/landingPages.ts`.

## 1. Unblock crawlers first
See `GOOGLEBOT_403.md`.

## 2. Deploy
1. Deploy with `FORCE_WWW` unset.
2. Run `curl -sI https://www.sgsmartglass.com/contact.php | grep -i location`
   - `/contact`: the proxy passes the real host. Set `FORCE_WWW=true` in hPanel, rebuild, and confirm https://www.sgsmartglass.com/ is 200 and https://sgsmartglass.com/ is 308.
   - `https://www.sgsmartglass.com/contact`: the proxy rewrites the host. Leave `FORCE_WWW` unset, because www would loop.
3. Never add a blanket bare-domain to www redirect in hPanel: `sgsmartglass.com/api` and `/_/` are PocketBase.
4. `DTABASE_URL` must be set at build time. Confirm the live sitemap lists 33 URLs (13 pages, 14 projects, 6 products). 8 projects means the build used the built-in list.
5. Confirm https://sgsmartglass.com/api/health is still 200 and admin login works.

## 3. Search Console, on deploy day
- [ ] Use a Domain property (covers www, bare domain, http and https).
- [ ] Sitemaps: submit `https://www.sgsmartglass.com/sitemap.xml`; remove any old PHP sitemap.
- [ ] Inspect and request indexing: `/`, `/switchable-glass-kochi`, `/pdlc-smart-film-kochi`, `/privacy-smart-glass-kerala`, the four `/applications/...` pages, `/products`, `/contact`.
- [ ] Inspect each old URL in the redirect map so Google sees the 308.
- [ ] Pages > 403 and Not found (404): click Validate fix.
- [ ] Do not use the Removals tool on old URLs, and do not use Change of Address (the domain is the same).

## 4. Find the remaining old URLs
- [ ] Performance > Search results > last 16 months > Pages: export.
- [ ] Pages > Not found (404): export. Links > Top linked pages: export.
- [x] Old site recovered from https://nuanced-lime-mole-96.hostingersite.com/ (its sitemap and every internal link were checked).
- [ ] Blog: WordPress files are intact, but it shows "Error establishing a database connection". No backup was found on this computer. Fix it in hPanel (check the PHP error log and the wp-config database settings) or export its database, then restore the articles under their original addresses. Known titles: "Smart Glass Meets Kerala Homes: From Curiosity to Confidence" and "How Switchable Smart Glass Works for Instant Privacy in Homes and Offices". `/blog` stays 404 until then.
- [ ] Once the blog is recovered, take the old preview site offline or password-protect it, so it does not duplicate this one.
- [ ] Open https://web.archive.org/web/*/sgsmartglass.com* in a browser.
- [ ] Add each real old URL to `legacyRedirects.ts` with its closest matching page. Leave it as 404 if nothing matches.

## 5. Monitor weekly for 8-12 weeks
- [ ] Performance: compare before and after the migration by query (smart glass kerala, switchable glass kochi, commercial smart glass kochi, privacy smart glass kerala, pdlc smart film, smart glass suppliers kerala) and by page.
- [ ] Pages: 403 and 404 counts fall; old URLs move to "Page with redirect".
- [ ] Crawl stats: 403 share is zero.
- [ ] Keep the redirects for at least a year, ideally permanently.
- [ ] Google Business Profile: address matches the site. Old pages showed Aluva 683585; the site shows Nedumbassery 683578.
