# Suspected Googlebot 403

Status: **unconfirmed**. Nothing in this repository causes it, and no code change can fix it.

## Verified Google crawl failure
- Google Search Console email, 17 Dec 2026: some pages on https://www.sgsmartglass.com/ are not indexed because of "Blocked due to access forbidden (403)".
- This shows that Google received a 403 on at least one URL. The email does not say which URLs, when, or how many.

## Simulated requests (not proof about Google)
Sent on 31 Dec 2026 from an ordinary computer, changing only the user agent name.

| User agent | Result |
|---|---|
| Googlebot, Googlebot-Image | 403 on all 11 paths tried, plus robots.txt on the bare domain |
| bingbot | 403 on the home page and robots.txt |
| Google-InspectionTool, facebookexternalhit, curl | 200 |

The 403 page comes from Hostinger's CDN (`server: hcdn`), before the request reaches Next.js.

Two explanations fit:
1. The CDN checks IP addresses and rejects only fake Googlebots. This is normal and harmless.
2. The CDN blocks every Googlebot request. This would remove the site from Google.

## How to settle it
- [ ] Search Console > Settings > Crawl stats > By response: is there a 403 share, and is it current?
- [ ] Crawl stats > Host status: are there robots.txt fetch failures?
- [ ] Pages > Blocked due to access forbidden (403): list the URLs and last crawl dates.
- [ ] hPanel access logs: look for Googlebot requests whose IP is in Google's published ranges, and their status codes.
- [ ] Ask Hostinger support whether verified Googlebot and Bingbot are allowed through the CDN for this domain.

A passing live test in URL Inspection is not enough by itself: it can use Google-InspectionTool, which is not blocked.

If Google is blocked, fix the CDN or bot protection setting in hPanel, then use Validate fix in Search Console.
