# Ziad Salah — Public Research Dossier

A personal portfolio that treats its own claims as evidence. Every number on
the site traces to a GitHub API fact, a repository README, a DOI, or a clearly
labelled self-measurement. The visual identity is a dark CRT/phosphor terminal
with one warm exception: Zyo, a small companion that lives in the corner.

**Live:** https://ziad-portfolio-six.vercel.app · canonical GitHub: https://github.com/Zierax/Ziad-Portfolio

## What is here

| Route | Purpose |
|---|---|
| `/` | Two doors: hacker mode and scientific mode |
| `/boot` | Boot animation into the dossier |
| `/portfolio` | Evidence before myth — ranked work, Division-36 lab, recognition, provenance |
| `/academic` | Printable research record |
| `/challenge` | 12-puzzle CTF, fixed seeds, zero device reads |
| `/privacy` | Exact data-collection disclosure |
| any unknown path | Working terminal 404 with real commands |

Direct links work: `vercel.json` rewrites non-API paths to `/index.html` and
excludes `/api/` so the serverless routes keep working.

## Stack

Vite 5 · React · TypeScript · Tailwind CSS 3 · react-router-dom ·
TanStack Query · Radix UI · lucide-react. Node 24 in the weekly GitHub Action.
Serverless functions live in `api/` as self-contained TypeScript files —
relative imports have demonstrably failed to resolve in this runtime, so new
API routes should be standalone.

## Commands

```bash
npm install
npm run dev            # local dev server
npm run build          # production build into dist/
npm run preview        # serve the built bundle

# Data pipeline
npm run refresh:github # full refresh from GitHub API (needs API budget)
npm run retier:github  # re-apply overrides to the last snapshot, zero API calls
npm run test:github    # pipeline self-test (no writes)

# Guards — run before committing
npm run check:all      # tokens + line endings + claims + app tsc
npm run check:links    # live URL sweep (bounded concurrency, retries 5xx)
npm run check:zyo      # every zyo-* utility resolves to a token
npm run check:lines    # CRLF/LF matches HEAD
npm run check:claims   # 12 known-bad claims are absent
```

`lint` currently fails on missing `typescript-eslint` in `eslint.config.js`.
This is pre-existing and unrelated to application code; `check:all` is the
effective pre-commit gate.

## Data flow

```
GitHub API  ──> scripts/refresh-github-data.mjs ──> src/data/generated/github-snapshot.json
                         │                                    │
                         │                                    ├─> src/data/profile.ts (typed views)
                         └─< src/data/github-overrides.json     │
                              (pins, copy, boosts, hides)       └─> api/github-meta.ts (inlined payload)
```

- **Edit `github-overrides.json`, never the generated snapshot.** The weekly
  action (Mondays 06:00 UTC) regenerates it from the API and re-applies curation.
- After changing overrides, run `npm run retier:github` — it is offline and
  deterministic. Only run the full refresh when the API budget allows.
- `api/github-meta.ts` contains a generated payload between
  `GENERATED-PAYLOAD-START` / `END` markers. Do not hand-edit it.
- The URL audit in `scripts/check-links.mjs` explicitly declares bot-blocked
  hosts. Add to that list only with evidence; never silence a real 404.

## Serverless routes

- `GET /api/github-meta` — public snapshot metadata, edge-cached. No visitor state.
- `POST /api/log-session` — writes one session record per visit to the private
  `Zierax/ZiadTraffic` repo (`summary.md` append + `logs/<date>/<id>.json`).
  Accepts `GITHUB_TOKEN` (preferred), `ITHUB_TOKEN` (legacy deployment name) or
  `GH_TOKEN`. The value is never logged or echoed. No fingerprinting. The
  endpoint only returns 201 after both GitHub writes succeed.

`/privacy` is the authoritative disclosure. If logging changes, that page
must change in the same commit.

## Agent instructions

See [AGENTS.md](AGENTS.md). Short version: inspect before editing, never
guess a URL or a number, use `check:all` before committing, and preserve CRLF
line endings on `package.json`, `tailwind.config.ts` and `Boot.tsx`.

## Docs

- [AGENTS.md](AGENTS.md) — rules, conventions and verification protocol for AI agents
- `public/llms.txt` — machine-readable identity, verified facts, canonical URLs
- [Privacy](src/pages/Privacy.tsx) — data disclosure and disclaimers
