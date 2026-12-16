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
  status: "accepted" | "published";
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
    venue: "IEEE CNS CPSSec 2026 · 11th IEEE Workshop on Cyber-Physical Systems Security",
    work: "Transparent by Design, Vulnerable by Disclosure",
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
    venue: "IEEE NILES 2026 · Giza, Egypt",
    work: "Z-Jail: A Lightweight Multi-Layer Sandbox for Auditable Native Code Execution on Linux",
    status: "published",
    detail: "In IEEE Xplore since 14 Dec 2026.",
    proof: { label: "DOI 10.1109/NILES71013.2026.11817506", url: "https://doi.org/10.1109/NILES71013.2026.11817506" },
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

/**
 * Talks. `status` is the exact word the evidence supports: "delivered" only
 * where the conference page is live, "accepted" only where the owner has an
 * acceptance and no public listing exists yet.
 */
export const talks = [
  {
    title: "Open the Box, Not the Weights: A Two-Tier Disclosure Model for Auditable Edge Security Engines",
    venue: "CanSecWest 2026 · AI in Defense Extension",
    when: "10 Nov 2026",
    status: "delivered" as const,
    detail: "Introduced Track C and gave the day's opening remarks.",
    links: [
      { label: "Talk page", url: "https://www.secwest.net/realigned/presentations/open-the-box-not-the-weights-a-two-tier-disclosure-model-for-auditable-edge-security-engines" },
    ] as EvidenceLink[],
  },
  {
    title: "Z-Jail: A Lightweight Multi-Layer Sandbox for Auditable Native Code Execution on Linux",
    venue: "BSidesSF 2027 · San Francisco",
    when: "3-4 Apr 2027",
    status: "accepted" as const,
    detail: "Accepted; the public program does not list it yet.",
    links: [{ label: "BSidesSF", url: "https://bsidessf.org/" }] as EvidenceLink[],
  },
];

/** Ready-to-quote bios. Every claim here also appears in the verified record. */
export const pressKit = {
  short:
    "Ziad Salah (Zierax) is a mission-critical systems engineer, founder of Division-36, and a CanSecWest 2026 AI in Defense Extension speaker.",
  medium:
    "Ziad Salah (Zierax) is a Mission-Critical Systems Safety, Security and Sustainability Engineer and the founder of Division-36, an independent lab publishing security, systems and AI benchmarks. He spoke at the CanSecWest 2026 AI in Defense Extension on two-tier disclosure for auditable edge security engines, and his peer-reviewed work appears at IEEE CNS CPSSec and the ACM CSCW workshop track. His open-source systems include the Z-Jail Linux sandbox, the Planck-99 embedded malware benchmarks, Z-Privesc, Syrth and the mcOS deterministic RTOS.",
  assets: [
    { label: "Social card, 1200x630", url: "/og-default.png" },
    { label: "Avatar (GitHub)", url: "https://github.com/Zierax.png" },
  ] as EvidenceLink[],
  contact: [
    { label: "Email", url: "mailto:zs.01117875692@gmail.com" },
    { label: "Schedule", url: "https://cal.com/zierax" },
    { label: "Personal site", url: "https://personal.iamziad.isroot.in" },
  ] as EvidenceLink[],
  availability:
    "Open to conference invitations, and currently looking for a grant or sponsor to support Division-36's work. Also available for advice and mentorship.",
};

/**
 * Organizations that have extended support for the lab's open-source work.
 * Names and URLs only: no grant terms, amounts or program names are claimed,
 * because none were verified.
 */
export const supporters = [
  { name: "Sentry", url: "https://sentry.io" },
  { name: "CppDepend", url: "https://www.cppdepend.com/" },
  { name: "BugSnag", url: "https://www.bugsnag.com/" },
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

export const disclosureNote = {
  title: "What is deliberately not here",
  items: [
    "Journalist names and emails from the press outreach list: they are cold-email targets, not coverage. No outreach email was sent, and those addresses belong to third parties.",
    "Accepted-then-withdrawn venues and retracted benchmark figures, per the project's own claims guardrails.",
    "Private biographical and relationship material.",
    "Funding claims: a round is opening, not closed; no investor, lead or oversubscription is claimed.",
  ],
};
