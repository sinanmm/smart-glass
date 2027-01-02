/*
 * Compares installed packages with the security advisories in their own GitHub repositories.
 * `npm audit` reads a reviewed database that can be days behind them (js-yaml, January 2027).
 * Only advisories of the last 60 days are read: older ones are in that database, with corrected version ranges.
 * Exits 1 on a high or critical match, or if the check could not be completed.
 * Usage: GITHUB_TOKEN=... node scripts/upstream-advisories.mjs [package ...]
 */
import fs from "node:fs";

const DAYS = 60;
const since = new Date(Date.now() - DAYS * 86_400_000).toISOString();
const only = process.argv.slice(2);
const token = process.env.GITHUB_TOKEN;
const headers = { Accept: "application/vnd.github+json", ...(token && { Authorization: `Bearer ${token}` }) };

const parse = (v) => v.split(/[-+]/)[0].split(".").map(Number);
const compare = (a, b) => {
  const [x, y] = [parse(a), parse(b)];
  return [0, 1, 2].map((i) => (x[i] ?? 0) - (y[i] ?? 0)).find(Boolean) ?? 0;
};
const tests = { "<": (c) => c < 0, "<=": (c) => c <= 0, ">": (c) => c > 0, ">=": (c) => c >= 0, "=": (c) => c === 0 };

/** True or false, or null for a range written in a way this script cannot read. */
function affected(version, range) {
  const results = (range ?? "").split("||").map((part) => {
    const rest = part.replace(/(<=|>=|<|>|=)?\s*v?(\d+(?:\.\d+){0,2}(?:-[\w.]+)?)(?=[\s,]|$)/g, "").replace(/[\s,]/g, "");
    const comparators = [...part.matchAll(/(<=|>=|<|>|=)?\s*v?(\d+(?:\.\d+){0,2}(?:-[\w.]+)?)(?=[\s,]|$)/g)];
    if (rest || !comparators.length) return null;
    return comparators.every(([, op = "=", v]) => tests[op](compare(version, v)));
  });
  return results.includes(true) ? true : results.includes(null) ? null : false;
}

/** At or above every fix released for its own major version. Covers ranges written without an upper limit. */
function patched(version, fixes) {
  const same = [...(fixes ?? "").matchAll(/\d+\.\d+\.\d+/g)].map((m) => m[0]).filter((f) => parse(f)[0] === parse(version)[0]);
  return same.length > 0 && same.every((f) => compare(version, f) >= 0);
}

const repos = new Map();
const unchecked = [];
for (const [dir, { version, optional }] of Object.entries(JSON.parse(fs.readFileSync("package-lock.json", "utf8")).packages)) {
  const name = dir.split("node_modules/").pop();
  if (!dir || (only.length && !only.includes(name))) continue;
  if (!fs.existsSync(`${dir}/package.json`)) {
    if (!optional) unchecked.push(`${name}@${version} (not installed)`);
    continue; // binaries for other platforms come from the repository of their parent
  }
  const { repository } = JSON.parse(fs.readFileSync(`${dir}/package.json`, "utf8"));
  const url = typeof repository === "string" ? repository : repository?.url ?? "";
  const repo = (url.match(/github\.com[/:]([\w.-]+\/[\w.-]+)/) ?? url.match(/^(?:github:)?([\w.-]+\/[\w.-]+)$/))?.[1].replace(/\.git$/, "");
  if (!repo) unchecked.push(`${name}@${version} (no GitHub repository)`);
  else repos.set(repo, [...(repos.get(repo) ?? []), { name, version }]);
}

const found = new Set();
let blocking = 0;
let incomplete = 0;
const queue = [...repos];
await Promise.all(Array.from({ length: 8 }, async () => {
  for (let next; (next = queue.pop()); ) {
    const [repo, packages] = next;
    try {
      const res = await fetch(`https://api.github.com/repos/${repo}/security-advisories?state=published&per_page=100`, { headers, signal: AbortSignal.timeout(20_000) });
      if (res.status === 404) {
        unchecked.push(`${repo} (repository not found)`);
        continue;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      for (const a of (await res.json()).filter((a) => a.published_at > since)) {
        for (const v of a.vulnerabilities ?? []) {
          for (const p of packages.filter((p) => v.package?.ecosystem === "npm" && v.package.name === p.name)) {
            const hit = !patched(p.version, v.patched_versions) && affected(p.version, v.vulnerable_version_range);
            const line = `${a.severity} ${p.name}@${p.version} ${a.ghsa_id} "${a.summary}" affected: ${v.vulnerable_version_range} patched: ${v.patched_versions || "none"}`;
            if (hit === false || found.has(line)) continue;
            found.add(line);
            const blocks = hit && ["high", "critical"].includes(a.severity);
            if (blocks) blocking++;
            console.log(`${blocks ? "::error::" : "::warning::"}${hit === null ? "CHECK BY HAND, unreadable range: " : ""}${line}`);
          }
        }
      }
    } catch (e) {
      incomplete++;
      console.log(`::error::${repo} could not be checked: ${e.message}`);
    }
  }
}));

console.log(`Checked ${repos.size - incomplete} of ${repos.size} repositories, last ${DAYS} days: ${found.size} advisories to look at, ${blocking} high or critical.`);
if (unchecked.length) console.log(`Not covered here, only by npm audit:\n  ${unchecked.sort().join("\n  ")}`);
process.exitCode = blocking || incomplete ? 1 : 0;
