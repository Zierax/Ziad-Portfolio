# AGENTS.md — working rules for this repository

You are operating on a public security-engineering portfolio. The site's
whole claim is "evidence before myth"; fabricating a number, a date, an
attribution or a URL destroys the product. Read this before touching code.

## 1. Inspect before modifying

1. Read the affected file **completely** before editing it.
2. Trace the data flow: `github-overrides.json` → `refresh-github-data.mjs` →
   `github-snapshot.json` → `profile.ts` / `api/github-meta.ts`.
3. Check `git status` first. There is frequently intentional uncommitted work.
   Never sweep another person's changes into your commit. If you must edit a
   file that has uncommitted work, edit only your lines and verify with
   `git diff` before staging.
4. Check the live endpoint or the GitHub API before asserting anything about
   production behaviour. Local code is evidence of intent, not of deployment.

## 2. Correctness rules that have been violated here before

- **Never guess a URL or repo owner.** Query `https://api.github.com` and check
  the README. Two invented URLs shipped and 404'd. Run `npm run check:links`.
- **Never guess a number.** Stars, forks, creation dates, license and archived
  status must come from the GitHub API. Benchmark figures must appear in the
  repo's README, with superseded numbers labelled as such. `87.5%` and `0.006%`
  shipped here despite not existing in the source README — they were marked
  superseded by v2.2.
- **Never write false privacy claims.** `src/pages/Privacy.tsx` must describe
  the collection that actually happens. "No cookies / No tracking" was false
  after session logging was restored.
- **Never present an accepted-then-withdrawn or editorial-rejected paper as
  accepted.** CSCW is always "workshop track". Use "accepted" only where a
  venue actually accepted.
- **Never use the journalist outreach list as press coverage.** It contains
  cold-email targets and third-party contact details, not published articles.
- **Do not fabricate quotes.** Every sourced line needs a real primary source
  and a named translator where the wording is theirs. Original lines must be
  written, not transcribed from a brief.
- **No placeholders, no TODO-as-implementation, no dead code** presented as
  working. If validation is impossible, say exactly what was not verified.

## 3. Line endings — a real hazard here

`package.json`, `tailwind.config.ts` and `src/pages/Boot.tsx` are **CRLF** in
HEAD. Python's `Path.write_text()` silently flattens them to LF, inflating a
one-line diff into hundreds of lines. Use `read_bytes()` / `write_bytes()` with
explicit `\r\n` for those files, or run `npm run check:lines` immediately after.

## 4. Data pipeline rules

- Edit `src/data/github-overrides.json`, not the generated snapshot.
- After any override change run `npm run retier:github` (offline, zero API).
- Only run `npm run refresh:github` with API budget. The script refuses below
  50 remaining requests and preserves the old snapshot — do not bypass it.
- Never hand-edit `api/github-meta.ts`; the payload is generated between
  `GENERATED-PAYLOAD-START` and `GENERATED-PAYLOAD-END`.
- New API routes must be self-contained: no relative imports.

## 5. Visual work

- Zyo is 110×112 px. Judge it at real size, not at 4× zoom.
- No specular dot in the eyes: a "black round eye with a white dot" measured
  *less* innocent than a plain dot (Chen & CY, 2023).
- Gaze never rests dead-centre; pupil offset is clamped below 1:1 and the body
  counter-leans. Lids and timing carry expression — do not add more moods.
- Text is the accessible carrier of meaning. Never encode information only in
  an expression. Keep `aria-live`, `aria-atomic`, `role="status"`, focus rings
  and `prefers-reduced-motion` intact.
- Do not add bloom, scanlines or RGB-split "hacker" effects. The site is
  already a CRT; amplifying it is redundancy, not character.

## 6. Verification protocol

Run these before every commit:

```bash
npm run check:all     # zyo tokens + line endings + claims + tsc
npm run check:links   # live URL sweep
npm run build
```

For API changes, also typecheck them standalone:

```bash
npx tsc --noEmit --target ES2022 --lib ES2023,DOM \
  --module ESNext --moduleResolution bundler --skipLibCheck --strict \
  --types node api/log-session.ts
```

If an image must be checked and no viewer is available, render it and verify
it **numerically** (XML well-formed, non-empty, no edge clipping, measured
contrast). Do not claim a visual match you did not see.

## 7. Committing and deploying

- Stage only intended files. Verify with `git diff --cached --stat`.
- The remote receives weekly bot commits for the GitHub snapshot. If pushed
  first, replay your commit onto the new HEAD with plumbing rather than
  stashing someone's dirty tree.
- If a token name changes, `GITHUB_TOKEN` is preferred but `ITHUB_TOKEN` and
  `GH_TOKEN` are accepted legacy names — the working deployment used the
  malformed `ITHUB_TOKEN`. Do not "clean up" that alias.
- Never commit secrets. The token lives only in Vercel environment variables.

## 8. Known gaps, deliberately not yet fixed

- `npm run lint` passes with warnings only (react-refresh export warnings in
  the shadcn ui primitives). `check:all` remains the pre-commit gate; CI runs
  both in `.github/workflows/quality.yml`.
- The design remains bilaterally symmetric; a deliberate asymmetry is the
  highest-value visual next step.
- The remote snapshot bot can reintroduce stale copy if curation is edited
  outside `github-overrides.json`.
