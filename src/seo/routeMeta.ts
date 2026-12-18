import { engineeringNotes, getNote } from "@/data/engineeringNotes";

// Re-exported so the prerender script can describe a note as a TechArticle
// without duplicating the note data.
export { getNote };

/**
 * Pure route metadata. No React, no DOM: the client hook and the build-time
 * prerender script both import this, so a route can never describe itself
 * differently to a crawler than it does to a visitor.
 */
export const SITE = "https://ziad-portfolio-six.vercel.app";

export interface RouteMeta {
  title: string;
  description: string;
  image?: string;
  /** Honest, matching summary for clients that do not run JavaScript. */
  fallback: string;
}

export const OG_IMAGE = `${SITE}/og-default.png`;

export const DEFAULT_META: RouteMeta = {
  title: "Ziad Salah (Zierax) — Mission-Critical Systems Engineer",
  description:
    "Ziad Salah (Zierax): mission-critical systems engineer, Division-36 founder, CanSecWest 2026 AI in Defense speaker. Verified research, public benchmarks and peer-reviewed work.",
  fallback:
    "Ziad Salah (Zierax) is a mission-critical systems safety, security and sustainability engineer, founder of Division-36, and a CanSecWest 2026 AI in Defense Extension speaker. This page needs JavaScript; the public dossier is at /portfolio.",
};

export const ROUTE_META: Record<string, RouteMeta> = {
  "/": DEFAULT_META,
  "/portfolio": {
    title: "Public Research Dossier — Ziad Salah (Zierax)",
    description:
      "Verified public research dossier: the CanSecWest 2026 AI in Defense talk, accepted papers, hosted acceptance proofs, independent coverage, ranked systems work including Z-Jail, Planck-99 and Grafana-Final-Scanner.",
    fallback:
      "Public research dossier: the CanSecWest 2026 AI in Defense Extension talk, accepted conference and workshop papers with hosted acceptance proofs, independent third-party pages, and ranked open-source systems work from Zierax and Division-36.",
  },
  "/academic": {
    title: "Academic Research — Ziad Salah (Zierax)",
    description:
      "Peer-facing research record: metacognitive AI audit, neural music perception, deterministic reasoning engines, and review status.",
    fallback:
      "Academic research record: eleven entries spanning metacognitive AI audit, neural music perception, deterministic reasoning engines, exoplanet pipelines and formal impossibility results, each with its exact review status.",
  },
  "/engineering": {
    title: "Engineering Notes — Ziad Salah (Zierax)",
    description:
      "Long-form technical notes on sandboxes, embedded detection, two-tier disclosure and evidence-driven verification, grounded in public repository documentation.",
    fallback:
      "Engineering notes on seccomp-BPF isolation in an 81 KiB sandbox, behavioural detection on 4 MB embedded devices, two-tier disclosure for auditable AI security engines, and how this site verifies its own claims.",
  },
  "/news": {
    title: "News & Signal Log — Ziad Salah (Zierax)",
    description:
      "Dated record of talks, accepted papers, awards, releases and third-party coverage, with each date shown only as precisely as the evidence allows.",
    fallback:
      "A dated signal log: the CanSecWest 2026 AI in Defense Extension talk, accepted IEEE CNS CPSSec and ACM CSCW workshop papers, the HackerOne VDP ranking, the founding of Division-36, and third-party listings.",
  },
  "/speaking": {
    title: "Speaking & Press Kit — Ziad Salah (Zierax)",
    description:
      "Talks delivered and accepted, quotable bios, social card and contact for conference organisers and journalists. CanSecWest 2026 AI in Defense; BSidesSF 2027.",
    fallback:
      "Speaking record and press kit: the CanSecWest 2026 AI in Defense Extension talk on two-tier disclosure, an accepted BSidesSF 2027 talk on Z-Jail, one-line and paragraph bios, a 1200x630 social card and contact details.",
  },
  "/division36": {
    title: "Division-36 — Independent Systems Lab",
    description:
      "Division-36 is the independent lab founded by Ziad Salah (Zierax): mission-critical systems, security tooling and public benchmarks, with the systems in its public repository record.",
    fallback:
      "Division-36 is the independent systems lab founded by Ziad Salah (Zierax) in 2026: mission-critical systems, security tooling and public benchmarks. Public systems include Planck-99, Z-Jail, Z-Privesc and Axiom-WAF.",
  },
  "/challenge": {
    title: "Capture The Flag — Ziad Salah (Zierax)",
    description: "Interactive CTF challenge on the portfolio — authorized testing only, scoped to this page.",
    fallback:
      "An interactive twelve-puzzle capture-the-flag challenge. Puzzles run on fixed seeds entirely in the browser and read zero device data. Authorized testing only, scoped to this page.",
  },
  "/privacy": {
    title: "Privacy Policy — Ziad Salah (Zierax)",
    description:
      "How this portfolio handles data: one session record per visit in a private repository, no cookies, no analytics and no browser fingerprinting.",
    fallback:
      "Privacy disclosure: one session record per visit is stored in a private GitHub repository. No cookies, no analytics, no browser fingerprinting, no cross-site tracking.",
  },
  "/boot": {
    title: "Hacker Mode — Ziad Salah (Zierax)",
    description:
      "The hacker-mode entrance: boot sequence into the read-only evidence console, with the identity, GitHub snapshot, Division-36 systems and OPSEC posture.",
    fallback:
      "Hacker-mode boot sequence into the evidence console. The full dossier is at /portfolio.",

  },
};

/** Served for any path with no static document, with a real 404 status. */
export const NOT_FOUND_META: RouteMeta = {
  title: "404 — Unmapped Coordinate | Ziad Salah (Zierax)",
  description: "No record at this address. The map is fine; the address is not.",
  fallback:
    "No record at this address. Known coordinates: /portfolio, /academic, /engineering, /challenge.",
};

/** Resolve a pathname, including engineering detail routes, to its metadata. */
export function metaFor(pathname: string): RouteMeta {
  if (pathname.startsWith("/engineering/")) {
    const note = getNote(pathname.slice("/engineering/".length));
    if (note) {
      return {
        title: `${note.title} — Ziad Salah (Zierax)`,
        description: note.summary,
        fallback: `${note.summary} Sections: ${note.sections.map((s) => s.heading).join("; ")}.`,
      };
    }
  }
  return ROUTE_META[pathname] ?? NOT_FOUND_META;
}

/** Stable, filesystem-safe key for a route's generated social card. */
export function ogSlug(pathname: string): string {
  const clean = pathname.replace(/^\/+|\/+$/g, "");
  return clean === "" ? "home" : clean.replace(/\//g, "-");
}

/** The card for a route; the shared default is used for the homepage. */
export function ogImageFor(pathname: string): string {
  if (pathname === "/") return OG_IMAGE;
  return `${SITE}/og/${ogSlug(pathname)}.png`;
}

export function canonicalFor(pathname: string): string {
  return pathname === "/" ? `${SITE}/` : `${SITE}${pathname}`;
}

/** Every URL that should exist as a static document. */
export function staticRoutes(): string[] {
  return [
    ...Object.keys(ROUTE_META).filter((r) => r !== "/"),
    ...engineeringNotes.map((n) => `/engineering/${n.slug}`),
  ];
}
