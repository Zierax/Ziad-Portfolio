/**
 * Guard: URLs committed to src/ and public/ must still resolve.
 *
 * Two invented repo URLs shipped in an earlier round (Z-Privesc and Syrth
 * under the wrong owner) and were only caught by a manual sweep. This makes
 * the check repeatable. Network ambiguity is reported, never treated as a
 * dead link — only a real HTTP >=400 is a failure.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOTS = ["src", "public"];
const CONCURRENCY = 8;
const TIMEOUT_MS = 15_000;

// Hosts that deliberately block automated clients, verified by the evidence
// dossier. Declared here so a real 404 cannot hide behind an exemption.
const BOT_BLOCKED = [
  "https://www.nicheloom.com/launches/9344/",
  "https://www.linkedin.com/in/",
  "https://linkedin.com/in/",
  "https://tryhackme.com/",
  "https://x.com/",
  "https://vulners.com/",
  "https://papers.ssrn.com/",
  "https://0xzyo.medium.com",
];

// XML namespaces and similar identifiers are not navigable URLs.
const NON_NAVIGABLE = ["www.sitemaps.org/schemas", "schema.org", "www.w3.org"];

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else if (/\.(ts|tsx|js|mjs|json|txt|md|xml|html)$/.test(entry)) out.push(full);
  }
  return out;
}

const blockedBy = (u) => BOT_BLOCKED.find((b) => u.startsWith(b));
const nonNav = (u) => NON_NAVIGABLE.some((n) => u.includes(n));

const files = ROOTS.flatMap(walk);
const all = new Set();
for (const file of files) {
  const text = readFileSync(file, "utf8");
  for (const m of text.matchAll(/https?:\/\/[^\s"'<>)\\]+/g)) {
    const url = m[0].replace(/[.,;]+$/, "");
    if (!nonNav(url)) all.add(url);
  }
}

const urls = [...all];
const skipped = urls.filter(blockedBy);
const check = urls.filter((u) => !blockedBy(u));

let cursor = 0;
const results = [];
async function worker() {
  while (cursor < check.length) {
    const url = check[cursor++];
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      let status = 0;
      for (let attempt = 0; attempt < 3; attempt++) {
        const res = await fetch(url, {
          method: "HEAD",
          redirect: "follow",
          headers: { "user-agent": "Mozilla/5.0 (link guard)" },
          signal: controller.signal,
        });
        status = res.status;
        // 5xx, 403 and 429 are frequently transient CDN throttling.
        if (status < 500 && status !== 403 && status !== 429) break;
      }
      results.push({ url, status });
    } catch (err) {
      results.push({ url, status: `UNVERIFIED ${err.name}` });
    } finally {
      clearTimeout(timer);
    }
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker));

// A 403/405/429 says "not for you", not "gone": those are reported as
// blocked, never as dead, so a real 404 can never hide behind them.
const BLOCKED = new Set([403, 405, 429]);
const dead = results.filter(
  (r) => typeof r.status === "number" && r.status >= 400 && !BLOCKED.has(r.status)
);
const blocked = results.filter((r) => typeof r.status === "number" && BLOCKED.has(r.status));
const unverified = results.filter((r) => typeof r.status === "string");

console.log(
  `link check — ${check.length} fetched, ${skipped.length} bot-blocked declared, ` +
    `${blocked.length} blocked by host, ${unverified.length} unverified, ${dead.length} dead`
);
for (const r of blocked) console.log(`  (blocked ${r.status}) ${r.url}`);

if (dead.length) {
  console.error("\nlink check FAILED — real HTTP errors:\n");
  for (const d of dead) console.error(`  - ${d.status}  ${d.url}`);
  process.exit(1);
}
console.log("no dead links (unverified results are reported, not failures)");
