/**
 * Verified recognition, talk, links and self-reported work metrics.
 *
 * Provenance rules, non-negotiable here:
 *  - every `url` below was read from optional-evidence/appendices/links_index.tex
 *    (status V = verified) or from the published talk page itself;
 *  - claims guardrails (press/.../08-claims-guardrails.md) decide the exact
 *    wording: "accepted", never "published"; CSCW is always "workshop";
 *    no age superlative, no investor claims, no retracted metrics;
 *  - ICDPN is deliberately omitted at the owner's request;
 *  - the journalist outreach list is NOT coverage. Nothing from
 *    13-journalists-verified.md appears here: those are cold-email targets,
 *    none of the 22 drafts were sent, and it contains third-party emails.
 *
 * Self-measured figures are labelled as such wherever they appear. They are
 * reproducible from public methodology, not third-party certified.
 */

export interface EvidenceLink {
  label: string;
  url: string;
  note?: string;
}

export interface Acceptance {
  venue: string;
  work: string;
  status: "accepted";
  detail?: string;
  proof?: EvidenceLink;
}

export interface Coverage {
  outlet: string;
  title: string;
  url: string;
  note: string;
}

/** Headline. The owner asked for this to be a main feature, not a footnote. */
export const featuredTalk = {
  eyebrow: "CANSECWEST 2026 · AI IN DEFENSE EXTENSION",
  title: "Open the Box, Not the Weights",
  subtitle: "A Two-Tier Disclosure Model for Auditable Edge Security Engines",
  body:
    "Delivered at the CanSecWest 2026 AI in Defense Extension. The talk argues " +
    "that an edge security engine should be auditable by the defender without " +
    "revealing the weights an adversary would abuse — and demonstrates it with " +
    "Planck-99, a 37 KB compiled detection engine doing 34–62 ns inference on " +
    "syscall traces with no cloud, GPU or FPU.",
  facts: [
    { label: "Engine", value: "37 KB compiled · 27 KB C source" },
    { label: "Inference", value: "34–62 ns" },
    { label: "Capture", value: "eBPF syscall trace" },
    { label: "Rollout", value: "introduced Track C; delivered the day's opening remarks" },
  ],
  links: [
    {
      label: "Talk page — secwest.net",
      url: "https://www.secwest.net/realigned/presentations/open-the-box-not-the-weights-a-two-tier-disclosure-model-for-auditable-edge-security-engines",
    },
    {
      label: "All presentations by author",
      url: "https://www.secwest.net/realigned/presentations/category/Ziad+Salah",
    },
    {
      label: "AI in Defense Extension — author's announcement",
      url: "https://x.com/Zierax_x",
    },
  ] as EvidenceLink[],
};

/** Accepted work only. "Accepted" is used, never "published". */
export const acceptances: Acceptance[] = [
  {
    venue: "IEEE CNS CPSSec 2026",
    work: "Logs, Not Logic",
    status: "accepted",
    proof: { label: "Acceptance notice", url: "/evidence/ieee-cns-cpssec-acceptance.png" },
  },
  {
    venue: "ACM CSCW 2026 · workshop track",
    work: "Verification Is the Hard Part",
    status: "accepted",
    detail: "Workshop track, not the main proceedings.",
    proof: { label: "Workshop acceptance", url: "/evidence/cscw-workshop-acceptance.png" },
  },
  {
    venue: "NILES 2026",
    work: "The Author's Code / Z-Jail",
    status: "accepted",
  },
];

/**
 * Independent third-party pages. Verified (V) in links_index.tex.
 * Descriptions say what each page actually is — a listing is a listing,
 * a man page is a man page, an awesome-list citation is a citation.
 */
export const coverage: Coverage[] = [
  {
    outlet: "secwest.net",
    title: "Open the Box, Not the Weights — presentation page",
    url: "https://www.secwest.net/realigned/presentations/open-the-box-not-the-weights-a-two-tier-disclosure-model-for-auditable-edge-security-engines",
    note: "Conference-published talk page for the CanSecWest 2026 AI in Defense Extension talk.",
  },
  {
    outlet: "jxxy.net",
    title: "Axiom-Inception — independent article (Chinese)",
    url: "https://www.jxxy.net/ai/articles/axiom-inception-reasoning-constraints/",
    note: "Third-party article naming Zierax and linking the Axiom-Inception repository.",
  },
  {
    outlet: "cfp.directory",
    title: "Speaker directory listing",
    url: "https://cfp.directory/speakers?sort=recent",
    note: "Independent speaker directory; describes mission-critical systems safety, security and sustainability engineering.",
  },
  {
    outlet: "gmh5225/awesome-game-security",
    title: "Grafana-Final-Scanner cited in a curated list",
    url: "https://github.com/gmh5225/awesome-game-security",
    note: "Independent awesome-list citation for public CVE checks, version fingerprinting and config analysis.",
  },
  {
    outlet: "linuxcommandlibrary.com",
    title: "z_jail man page",
    url: "https://linuxcommandlibrary.com/man/z_jail",
    note: "Man page for Z-Jail. Two figures there are stale: it lists 15 syscalls and ~130 KiB; the repository has 24 syscalls and ~81 KiB unstripped.",
  },
  {
    outlet: "nicheloom.com",
    title: "CALLGUARD launch listing",
    url: "https://www.nicheloom.com/launches/9344/",
    note: "Third-party launch listing; author-verified in the evidence index (the page blocks automated clients).",
  },
  {
    outlet: "news.ojobit.com",
    title: "Z-Jail — 7 defense layers",
    url: "https://news.ojobit.com/story/130kb-linux-sandbox-z-jail-seven-defense-layers-6c623a",
    note: "Indexed article; body is JavaScript-gated. The headline and project match; the 130 KiB figure is stale.",
  },
];

/** Public profiles only. No email addresses are surfaced from the source folder. */
export const identityLinks: EvidenceLink[] = [
  { label: "ORCID", url: "https://orcid.org/0009-0002-6813-2416" },
  { label: "GitHub", url: "https://github.com/Zierax" },
  { label: "LinkedIn", url: "https://www.linkedin.com/in/z14d/" },
  { label: "X", url: "https://x.com/Zierax_X" },
  { label: "Calendly", url: "https://cal.com/zierax" },
  { label: "Planck-99", url: "https://planck-99.pages.dev" },
  { label: "TryHackMe", url: "https://tryhackme.com/p/Zierax" },
];

/**
 * Self-measured, methodology public, not third-party certified.
 * That exact qualification is the one the claims guardrails require.
 */
export const selfMeasuredWork = {
  disclaimer: "Self-measured, methodology public, not third-party certified.",
  systems: [
    {
      name: "Planck-99",
      summary: "Two-tier disclosure model for auditable edge detection; 96.28% on an unseen IoT corpus with a declared 12.18% false-positive rate. No cloud, GPU or FPU.",
      url: "https://planck-99.pages.dev",
    },
    {
      name: "Z-Jail",
      summary: "~81 KiB sandbox, seven ordered isolation layers, a 24-syscall seccomp-BPF allowlist and BLAKE2b audit fingerprints. MIT.",
      url: "https://github.com/Division-36/Z-Jail",
    },
    {
      name: "Z-Privesc",
      summary: "17 checks, 37/37 recall on planted targets, 2.65 s full scan, 0 false positives, 0.86 GTFOBins coverage. MIT.",
      url: "https://github.com/Division-36/Z-Privesc",
    },
    {
      name: "Syrth",
      summary: "95.7% class coverage, 100% determinism and rename invariance, 89% patch kill, 624 tests. MIT.",
      url: "https://github.com/Division-36/Syrth",
    },
  ],
};

export const disclosureNote = {
  title: "What is deliberately not here",
  items: [
    "Journalist names and emails from the press outreach list: they are cold-email targets, not coverage. No outreach email was sent, and those addresses belong to third parties.",
    "Accepted-then-withdrawn venues and retracted benchmark figures, per the project's own claims guardrails.",
    "Private biographical and relationship material.",
    "Funding claims: a round is opening, not closed; no investor, lead or oversubscription is claimed.",
  ],
};
