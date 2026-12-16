/**
 * Guard: claims that have previously been wrong must not reappear.
 *
 * Each pattern below corresponds to a defect actually shipped and later
 * corrected: stale star counts, a withdrawn venue presented as current, a
 * retracted benchmark, false privacy claims, and the retired-410 wording
 * that survived after logging was restored. Run before staging.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const FORBIDDEN = [
  ["244 stars", "live API says 242"],
  ["200-plus-star", "stale approximation"],
  ["returns 410 Gone", "session logging is restored"],
  ["telemetry gone", "session logging is restored"],
  ["No cookies · No tracking", "one session record per visit is collected"],
  ["Accepted / Redirected", "PTRR was author-withdrawn"],
  ["99.0% overall accuracy", "Syrth publishes no accuracy score"],
  ["MIT-class safety targets", "DO-178C etc. are standards, not a licence"],
  ["Syrth_PublicBenchmark", "dead repo; use Division-36/Syrth"],
  ["87.5% precision", "Axiom-Astrophysics README marks this superseded (v2.2 MCC 0.9689)"],
  ["0.006% false-positive", "superseded; README reports 31-record Voyager p_fused=0.0006"],
  ["ITHUB_TOKEN", "only as an accepted legacy alias in api/log-session.ts"],
];

const ALLOWED = new Set(["api/log-session.ts"]);

function walk(dir) {
  const out = [];
  for (const e of readdirSync(dir)) {
    const f = join(dir, e);
    if (statSync(f).isDirectory()) out.push(...walk(f));
    else if (/\.(ts|tsx|js|mjs|json|txt|md|xml|html)$/.test(e)) out.push(f);
  }
  return out;
}

const files = [...walk("src"), ...walk("public"), "api/log-session.ts", "index.html", "vercel.json"]
  .filter((f) => !f.endsWith(".bak"));

const problems = [];
for (const file of files) {
  let text;
  try { text = readFileSync(file, "utf8"); } catch { continue; }
  for (const [needle, why] of FORBIDDEN) {
    if (!text.includes(needle)) continue;
    if (needle === "ITHUB_TOKEN" && ALLOWED.has(file)) continue;
    problems.push(`${file}: "${needle}" — ${why}`);
  }
  // Cross-claim guard: the CPSSec acceptance belongs to "Transparent by
  // Design", not "Logs, Not Logic" (the acceptance notice names the former).
  for (const line of text.split("\n")) {
    if (/Logs, Not Logic/i.test(line) && /CPSSec|CPS-Sec/i.test(line)) {
      problems.push(`${file}: "Logs, Not Logic" paired with CPSSec — the notice names "Transparent by Design": ${line.trim().slice(0, 90)}`);
    }
  }
}

if (problems.length) {
  console.error("claim check FAILED\n");
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(`claim check passed — ${FORBIDDEN.length} known-bad claims absent`);
