/*
 * Regression checks against the production build: run `npm run build` first.
 * Starts the site without PocketBase or email settings, so nothing here can reach production.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";

const PORT = process.env.SMOKE_PORT || "3107";
const base = `http://127.0.0.1:${PORT}`;
const env = { ...process.env, NODE_ENV: "production" };
for (const name of ["DTABASE_URL", "RESEND_API_KEY", "EMAIL_FROM", "EMAIL_TO", "FORCE_WWW"]) env[name] = ""; // empty also beats .env files

const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", PORT, "-H", "127.0.0.1"], { env, stdio: ["ignore", "pipe", "pipe"] });
let log = "";
for (const s of [server.stdout, server.stderr]) s.on("data", (d) => (log += d));

const get = (path, init) => fetch(base + path, { redirect: "manual", signal: AbortSignal.timeout(20_000), ...init });
let passed = 0;
const failures = [];
const check = (name, ok, detail = "") => (ok ? passed++ : failures.push(`${name} ${detail}`));

try {
  for (let i = 0; ; i++) {
    if (server.exitCode !== null || i > 120) throw new Error(`The server did not start:\n${log}`);
    if (log.includes("Ready") && (await get("/robots.txt").catch(() => null))?.ok) break;
    await new Promise((r) => setTimeout(r, 250));
  }

  // Every public page, including all products and projects
  const sitemap = await (await get("/sitemap.xml")).text();
  const pages = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  for (const prefix of ["/products/", "/projects/"]) check(`sitemap lists ${prefix}`, pages.some((p) => p.startsWith(prefix)));
  const assets = new Set(["/favicon.ico", "/icon.png", "/apple-icon.png", "/manifest.webmanifest", "/brand/sg-icon-512.png"]);
  await Promise.all(pages.map(async (path) => {
    const res = await get(path);
    const html = await res.text();
    check(`page ${path}`, res.status === 200 && /<h1[\s>]/.test(html) && /<title>[^<]+/.test(html), `HTTP ${res.status}`);
    check(`canonical ${path}`, html.includes('rel="canonical"'));
    check(`indexable ${path}`, !/<meta name="robots" content="[^"]*noindex/.test(html));
    for (const [, url] of html.matchAll(/(?:src|href)="(\/(?!\/)[^"]+\.(?:css|js|woff2|png|jpe?g|webp|svg|ico|mp4)(?:\?[^"]*)?)"/g)) assets.add(url.replaceAll("&amp;", "&"));
  }));

  // Styles, scripts, favicon and media used by those pages
  const queue = [...assets];
  check("stylesheet found", queue.some((a) => a.includes(".css")));
  await Promise.all(Array.from({ length: 8 }, async () => {
    for (let a; (a = queue.pop()); ) {
      const res = await get(a, { method: "HEAD" });
      check(`asset ${a}`, res.status === 200, `HTTP ${res.status}`);
    }
  }));

  // SEO redirects of the old PHP site, read from their source so that new ones are covered
  const legacy = [...fs.readFileSync("src/content/legacyRedirects.ts", "utf8").matchAll(/^\s*"(\/[^"]+)": "([^"]+)"/gm)];
  check("legacy redirects found", legacy.length >= 11);
  for (const [from, to] of [...legacy.map((m) => [m[1], m[2]]), ["/about/", "/about"]]) {
    const res = await get(from);
    const location = res.headers.get("location");
    check(`redirect ${from}`, res.status === 308 && new URL(location, base).pathname === to, `HTTP ${res.status} ${location}`);
  }
  check("unknown page is 404", (await get("/no-such-page")).status === 404);

  const home = await get("/");
  for (const h of ["content-security-policy", "strict-transport-security", "x-content-type-options", "x-frame-options"]) check(`header ${h}`, home.headers.has(h));

  // Admin stays closed without a session
  for (const path of ["/admin", "/admin/products", "/admin/projects/new", "/admin/password"]) {
    const res = await get(path);
    const html = await res.text();
    const toLogin = (res.headers.get("location") ?? "").includes("/admin/login") || html.includes("/admin/login");
    check(`${path} needs login`, toLogin && !html.includes("Log out"), `HTTP ${res.status}`);
    check(`${path} is private`, /noindex/.test(res.headers.get("x-robots-tag")) && /no-store/.test(res.headers.get("cache-control")));
  }
  check("login form", /type="password"/.test(await (await get("/admin/login")).text()));
  for (const path of ["/admin/media?project=x", "/admin/products/media?product=x"]) {
    const res = await get(path, { method: "POST", body: "x", headers: { Origin: base } });
    check(`upload ${path} refused`, [401, 403].includes(res.status), `HTTP ${res.status}`);
  }

  // Enquiry form: validation, and the 503 that makes the form offer WhatsApp when email is not set up
  const enquiry = (body) => get("/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  check("invalid enquiry is 400", (await enquiry({ fullName: "x" })).status === 400);
  check("undelivered enquiry is 503", (await enquiry({ fullName: "CI Test", phone: "0000000000", cityState: "Test", projectType: "Test" })).status === 503);
} catch (e) {
  failures.push(String(e.stack ?? e));
} finally {
  server.kill();
}

console.log(`${passed} checks passed, ${failures.length} failed`);
for (const f of failures) console.error(`FAIL ${f}`);
process.exitCode = failures.length ? 1 : 0;
