/**
 * News / signal log.
 *
 * Rules for this file, the same as everywhere else on the site:
 *  - every entry is a real event with a source I can point at;
 *  - `date` is only as precise as the evidence. Where only a year is known the
 *    string is "YYYY" and the UI says so, rather than inventing a month;
 *  - no journalist outreach target is ever listed as coverage, and no draft is
 *    listed as a sent email;
 *  - `kind` drives the visual treatment, not emphasis.
 */

export type NewsKind = "talk" | "publication" | "award" | "coverage" | "release" | "support" | "note";

export interface NewsItem {
  id: string;
  /** Sortable. "YYYY-MM-DD", "YYYY-MM" or "YYYY" depending on what is known. */
  date: string;
  /** Human label, kept honest about precision. */
  when: string;
  kind: NewsKind;
  title: string;
  body: string;
  link?: string;
  linkLabel?: string;
}

export const news: NewsItem[] = [
  {
    id: "cansecwest-2026",
    date: "2026-11-10",
    when: "10 Nov 2026",
    kind: "talk",
    title: "Spoke at the CanSecWest 2026 AI in Defense Extension",
    body:
      "Delivered \"Open the Box, Not the Weights\", a two-tier disclosure model for auditable edge security engines, introduced Track C, and gave the day's opening remarks.",
    link: "https://www.secwest.net/realigned/presentations/open-the-box-not-the-weights-a-two-tier-disclosure-model-for-auditable-edge-security-engines",
    linkLabel: "Conference talk page",
  },
  {
    id: "engineering-notes",
    date: "2026-12",
    when: "Dec 2026",
    kind: "note",
    title: "Published engineering notes",
    body:
      "Four long-form notes on sandbox layering, embedded detection, two-tier disclosure and how this site verifies its own claims.",
    link: "/engineering",
    linkLabel: "Read the notes",
  },
  {
    id: "logs-not-logic",
    date: "2026",
    when: "2026",
    kind: "publication",
    title: "Transparent by Design accepted at IEEE CNS CPSSec 2026",
    body:
      "CPS audit-trail regulation paper covering the EU CRA, Saudi OTCC-1, US IoT Act/NIST/FDA, UK PSTI and Japan CPSF/JC-STAR. Accepted to the 11th IEEE International Workshop on Cyber-Physical Systems Security, to appear in the IEEE CNS 2026 proceedings via IEEE Xplore.",
    link: "/evidence/ieee-cns-cpssec-acceptance.png",
    linkLabel: "Acceptance notice",
  },
  {
    id: "cscw-workshop",
    date: "2026",
    when: "2026",
    kind: "publication",
    title: "Verification Is the Hard Part accepted at ACM CSCW 2026",
    body: "Workshop track, not the main proceedings.",
    link: "/evidence/cscw-workshop-acceptance.png",
    linkLabel: "Workshop acceptance",
  },
  {
    id: "z-jail-ieee",
    date: "2026-12-14",
    when: "14 Dec 2026",
    kind: "publication",
    title: "Z-Jail paper published in IEEE Xplore",
    body:
      "\"Z-Jail: A Lightweight Multi-Layer Sandbox for Auditable Native Code Execution on Linux\" appeared in the 2026 IEEE NILES proceedings (Giza, Egypt, 22-24 Oct 2026). Reported: every adversarial scenario in an 18-case suite rejected, 2.3 ms mean setup latency (95% CI [2.16, 2.47] ms, 50 samples) and 1.61 MiB peak resident set.",
    link: "https://doi.org/10.1109/NILES71013.2026.11817506",
    linkLabel: "DOI 10.1109/NILES71013.2026.11817506",
  },
  {
    id: "hackerone-vdp",
    date: "2026-03",
    when: "Q1 2026",
    kind: "award",
    title: "HackerOne VDP: #9 Egypt, Top 90 worldwide",
    body:
      "12 vulnerabilities reported, 7 critical, within 48 hours during the Jan-Mar 2026 VDP window. A window ranking, not a permanent standing.",
    link: "https://hackerone.com/0xzyo",
    linkLabel: "HackerOne profile",
  },
  {
    id: "division36-founded",
    date: "2026-04",
    when: "Apr 2026",
    kind: "release",
    title: "Founded Division-36",
    body:
      "Independent lab for safety-critical systems, security research and public benchmarks. Public repositories include Z-Jail, Planck-99 benchmarks, Z-Privesc, Syrth and mcOS.",
    link: "https://github.com/Division-36",
    linkLabel: "Division-36 on GitHub",
  },
  {
    id: "risky-business",
    date: "2026",
    when: "2026",
    kind: "coverage",
    title: "Z-Jail listed in the Risky Business bulletin",
    body: "The Risky Business newsletter listed Z-Jail as a new tool. A listing, not a review.",
    link: "https://risky.biz/risky-bulletin-rubygems-adds-dependency-cooldowns-to-counter-supply-chain-attacks/",
    linkLabel: "Risky Business",
  },
  {
    id: "trendshift",
    date: "2026",
    when: "2026",
    kind: "coverage",
    title: "Z-Jail: #15 C repository of the day on Trendshift",
    body: "Third-party trending listing for C repositories.",
    link: "https://trendshift.io/repositories/46346",
    linkLabel: "Trendshift",
  },
  {
    id: "callguard-icca",
    date: "2026",
    when: "2026",
    kind: "publication",
    title: "CALLGUARD accepted for oral presentation at IEEE-ICCA 2026",
    body:
      "\"CALLGUARD: contract-driven, local-first architecture for adversarial call screening\" was accepted for oral presentation (Scopus, DBLP and Web of Science indexed). The system itself is private; this entry is the paper record only.",
  },
  {
    id: "lol-icdpn",
    date: "2026",
    when: "2026",
    kind: "publication",
    title: "E-sports match-outcome analysis accepted at ICDPN 2026",
    body:
      "\"A comparative performance analysis of ML models for e-sports match outcome prediction\" was accepted at ICDPN 2026; camera-ready submitted.",
  },
  {
    id: "preprint-dvf",
    date: "2026",
    when: "2026",
    kind: "publication",
    title: "Preprint: DVF - How Non-Living Intelligence Brings Life to Music",
    body: "Open preprint (v2) with a public Zenodo DOI. Not refereed; no venue decision is recorded.",
    link: "https://doi.org/10.5281/zenodo.18918117",
    linkLabel: "DOI 10.5281/zenodo.18918117",
  },
  {
    id: "preprint-discrepancy",
    date: "2026",
    when: "2026",
    kind: "publication",
    title: "Preprint: Constant Discrepancy of F_p-Linear Gadgets",
    body: "With an appendix and six lemmas. Open Zenodo preprint; not refereed.",
    link: "https://doi.org/10.5281/zenodo.21796746",
    linkLabel: "DOI 10.5281/zenodo.21796746",
  },
  {
    id: "preprint-earth2",
    date: "2026",
    when: "2026",
    kind: "publication",
    title: "Preprint: Axiom-Earth2 (frozen v1)",
    body: "Open Zenodo preprint, frozen at version 1. Not refereed.",
    link: "https://doi.org/10.5281/zenodo.20205969",
    linkLabel: "DOI 10.5281/zenodo.20205969",
  },
  {
    id: "preprint-axiom01",
    date: "2026",
    when: "2026",
    kind: "publication",
    title: "Preprint: Axiom-01 phonosemantics (v3.5)",
    body: "Open Zenodo preprint, version 3.5. Not refereed.",
    link: "https://doi.org/10.5281/zenodo.20454367",
    linkLabel: "DOI 10.5281/zenodo.20454367",
  },
  // Repository creation dates are immutable API facts from the GitHub
  // snapshot (not the mutable star counts), so they are safe to state.
  {
    id: "bsidessf",
    date: "2026-12-11",
    when: "11 Dec 2026",
    kind: "talk",
    title: "Z-Jail accepted for presentation at BSidesSF 2027",
    body:
      "The Z-Jail sandbox was accepted for a talk at BSidesSF 2027 in San Francisco (3-4 Apr 2027). He is currently looking for a grant or sponsor to support the lab's work.",
    link: "https://bsidessf.org/",
    linkLabel: "BSidesSF",
  },
  {
    id: "sentry-oss",
    date: "2026",
    when: "2026",
    kind: "support",
    title: "Division-36 joined Sentry's Open Source Sponsorship program",
    body:
      "The lab was accepted into Sentry's sponsored open-source plan for error monitoring and observability.",
    link: "https://sentry.io/for/open-source",
    linkLabel: "Sentry for Open Source",
  },
  {
    id: "support-cppdepend",
    date: "2026-12-16",
    when: "16 Dec 2026",
    kind: "support",
    title: "CppDepend is supporting Division-36",
    body:
      "CppDepend, the C and C++ static analysis suite, extended support for the lab's open-source work.",
    link: "https://www.cppdepend.com/",
    linkLabel: "CppDepend",
  },
  {
    id: "support-bugsnag",
    date: "2026-12-16",
    when: "16 Dec 2026",
    kind: "support",
    title: "BugSnag is supporting Division-36",
    body:
      "BugSnag, the error and stability monitoring service, extended support for the lab's open-source work.",
    link: "https://www.bugsnag.com/",
    linkLabel: "BugSnag",
  },
  {
    id: "support-bumpsh",
    date: "2026",
    when: "2026",
    kind: "support",
    title: "Bump.sh is supporting Division-36",
    body: "Bump.sh, the API documentation platform, is supporting the lab's work.",
    link: "https://bump.sh",
    linkLabel: "Bump.sh",
  },
  {
    id: "support-appsignal",
    date: "2026",
    when: "2026",
    kind: "support",
    title: "AppSignal is supporting Division-36",
    body: "AppSignal, the application monitoring platform, is supporting the lab's work.",
    link: "https://www.appsignal.com/",
    linkLabel: "AppSignal",
  },
  {
    id: "transparent-preprint",
    date: "2026-12-16",
    when: "16 Dec 2026",
    kind: "publication",
    title: "Preprint published: Transparent by Design, Vulnerable by Disclosure",
    body:
      "Open Zenodo preprint of the CPS audit-trail paper, which argues that regulations across five jurisdictions require auditability without mandating disclosure of the decision logic behind it. The paper is accepted at IEEE CNS CPSSec 2026.",
    link: "https://zenodo.org/records/25295750",
    linkLabel: "Zenodo record",
  },
  {
    id: "repo-grafana",
    date: "2026-02-15",
    when: "15 Feb 2026",
    kind: "release",
    title: "Opened the Grafana-Final-Scanner repository",
    body: "Fingerprints a Grafana instance, checks the public CVEs that apply, keeps results locally and serves a small dashboard.",
    link: "https://github.com/Zierax/Grafana-Final-Scanner",
    linkLabel: "Repository",
  },
  {
    id: "repo-planck",
    date: "2026-03-23",
    when: "23 Mar 2026",
    kind: "release",
    title: "Published the Planck-99 public benchmarks",
    body: "Benchmark repository for the embedded malware classifier: 37 KB binary, 34 ns median inference, 96.28% accuracy on unseen IoT data with the 12.18% false-positive rate disclosed. Source stays private.",
    link: "https://github.com/Division-36/Planck-99_PublicBenchmarks",
    linkLabel: "Benchmarks",
  },
  {
    id: "repo-zspace",
    date: "2026-04-14",
    when: "14 Apr 2026",
    kind: "release",
    title: "Opened Axiom-Zspace",
    body: "Blind BLS exoplanet transit search for TESS light curves with physics false-positive audits and a C99 batch engine.",
    link: "https://github.com/Zierax/Axiom-Zspace",
    linkLabel: "Repository",
  },
  {
    id: "repo-zjail",
    date: "2026-06-02",
    when: "2 Jun 2026",
    kind: "release",
    title: "Opened the Z-Jail repository",
    body: "A ~81 KiB Linux sandbox: seven ordered isolation layers, a 24-syscall seccomp-BPF allowlist and BLAKE2b audit fingerprints. MIT.",
    link: "https://github.com/Division-36/Z-Jail",
    linkLabel: "Repository",
  },
  {
    id: "repo-zprivesc",
    date: "2026-06-07",
    when: "7 Jun 2026",
    kind: "release",
    title: "Opened the Z-Privesc repository",
    body: "Linux privilege-escalation auditor: 17 probes, 37/37 detection on planted targets, 2.65 s full scan, static C binary. MIT.",
    link: "https://github.com/Division-36/Z-Privesc",
    linkLabel: "Repository",
  },
  {
    id: "repo-syrth",
    date: "2026-07-08",
    when: "8 Jul 2026",
    kind: "release",
    title: "Opened the Syrth repository",
    body: "Static analysis for Python that reports the nearest vulnerability class with evidence and a likelihood. Not a verdict machine, and no accuracy score is claimed. MIT.",
    link: "https://github.com/Division-36/Syrth",
    linkLabel: "Repository",
  },
  {
    id: "repo-mcos",
    date: "2026-08-20",
    when: "20 Aug 2026",
    kind: "release",
    title: "Opened the mcOS repository",
    body: "A deterministic safety-critical RTOS with zero-heap allocation, WCET analysis, Fault Containment Regions and a fixed-point AI runtime.",
    link: "https://github.com/Division-36/mcOS",
    linkLabel: "Repository",
  },
  {
    id: "eycc-2025",
    date: "2025",
    when: "2025",
    kind: "award",
    title: "1st place, EYCC CTF",
    body: "First high-school-only CTF in Egypt, hosted by HackClub Egypt.",
  },
];

/** Newest first, with year-only entries ordered after dated ones in that year. */
export const sortedNews = [...news].sort((a, b) => {
  const pad = (d: string) => (d.length === 4 ? `${d}-00-00` : d.length === 7 ? `${d}-00` : d);
  return pad(b.date).localeCompare(pad(a.date));
});

export const newsYears = [...new Set(sortedNews.map((item) => item.date.slice(0, 4)))];
