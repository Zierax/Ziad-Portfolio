/**
 * Guard: no hardcoded CRLF/LF mismatch against the committed blob.
 *
 * Python's write_text() silently flattens CRLF files on this repo. That has
 * inflated diffs from 1 line to 175 and 272 lines twice already, and a stale
 * version nearly shipped. Run before staging.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const tracked = execFileSync("git", ["ls-files"], { encoding: "utf8" })
  .split("\n")
  .filter(Boolean)
  .filter((f) => /\.(ts|tsx|js|mjs|json|css|html|md|txt|xml)$/.test(f));

const changed = execFileSync("git", ["diff", "--name-only"], { encoding: "utf8" })
  .split("\n")
  .filter(Boolean);

const problems = [];
for (const file of changed) {
  if (!tracked.includes(file)) continue;
  let head;
  try {
    head = execFileSync("git", ["show", `HEAD:${file}`], { encoding: "utf8" });
  } catch {
    continue; // new file, no baseline
  }
  const work = readFileSync(file, "utf8");
  const headCrlf = (head.match(/\r\n/g) || []).length > 0;
  const workCrlf = (work.match(/\r\n/g) || []).length > 0;
  if (headCrlf !== workCrlf) {
    problems.push(
      `${file}: HEAD is ${headCrlf ? "CRLF" : "LF"} but working tree is ${workCrlf ? "CRLF" : "LF"}`
    );
  }
}

if (problems.length) {
  console.error("line-ending check FAILED\n");
  for (const p of problems) console.error(`  - ${p}`);
  console.error("\nRestore with: python3 -c \"from pathlib import Path; p=Path('FILE'); p.write_bytes(p.read_bytes().replace(b'\\n', b'\\r\\n'))\"");
  process.exit(1);
}

console.log(`line-ending check passed — ${changed.length} changed file(s) consistent with HEAD`);
