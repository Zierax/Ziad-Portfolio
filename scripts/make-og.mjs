/**
 * Generate per-route OG cards into public/og/ (committed).
 *
 * Dev-time only. The prerender links whichever cards exist, so CI never needs
 * Pillow. Run `npm run og:build` after changing a route title.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createRequire } from "node:module";
import { buildSync } from "esbuild";

const require = createRequire(import.meta.url);
const TMP = join(tmpdir(), "ziad-og");
mkdirSync(TMP, { recursive: true });

buildSync({
  entryPoints: ["src/seo/routeMeta.ts"],
  bundle: true, platform: "node", format: "cjs",
  outfile: `${TMP}/routeMeta.cjs`, alias: { "@": "./src" }, logLevel: "error",
});
const { staticRoutes, metaFor, ogSlug } = require(join(TMP, "routeMeta.cjs"));

const SECTION = (route) =>
  route.startsWith("/engineering/") ? "Engineering note"
  : route === "/engineering" ? "Engineering notes"
  : route === "/portfolio" ? "Public research dossier"
  : route === "/academic" ? "Academic record"
  : route === "/speaking" ? "Speaking & press"
  : route === "/news" ? "Signal log"
  : route === "/challenge" ? "Capture the flag"
  : route === "/privacy" ? "Privacy"
  : route === "/boot" ? "Hacker mode"
  : "Dossier";

const manifest = staticRoutes().map((route) => ({
  slug: ogSlug(route),
  title: metaFor(route).title.replace(/ — Ziad Salah.*$/, ""),
  eyebrow: SECTION(route),
}));

const manifestPath = join(TMP, "manifest.json");
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
execFileSync("python3", ["scripts/make_og.py", manifestPath, "public/og"], { stdio: "inherit" });
