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

export type NewsKind = "talk" | "publication" | "award" | "coverage" | "release" | "note";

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
    title: "Logs, Not Logic accepted at IEEE CNS CPSSec 2026",
    body:
      "Regulatory and embedded-security paper on EU Cyber Resilience Act audit-trail requirements for tiny on-device engines. Accepted, not yet published.",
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
    id: "niles-2026",
    date: "2026",
    when: "2026",
    kind: "publication",
    title: "The Author's Code / Z-Jail accepted at NILES 2026",
    body: "Paper covering the Z-Jail sandbox design. Accepted.",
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
