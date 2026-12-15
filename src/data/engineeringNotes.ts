/**
 * Engineering notes.
 *
 * Every figure below is copied from a repository README that is public, and
 * every one is labelled self-measured where it is a benchmark rather than a
 * third-party result. Nothing here is invented for the sake of a longer page:
 * a note exists only where there is real work to explain.
 */

export interface NoteSection {
  heading: string;
  paragraphs: string[];
  code?: string;
}

export interface EngineeringNote {
  slug: string;
  title: string;
  date: string;
  summary: string;
  tags: string[];
  readingMinutes: number;
  disclaimer?: string;
  sections: NoteSection[];
}

export const engineeringNotes: EngineeringNote[] = [
  {
    slug: "seccomp-cost",
    title: "What a sandbox actually costs: seccomp-BPF in an 81 KiB binary",
    date: "2026-06",
    summary:
      "A Linux sandbox is not one mechanism. It is an order of operations, and getting the order wrong is how sandboxes become decorative.",
    tags: ["Linux", "seccomp-BPF", "Isolation", "C"],
    readingMinutes: 6,
    sections: [
      {
        heading: "The problem",
        paragraphs: [
          "Running code you do not trust is the oldest unsolved problem in systems security. Containers solved the packaging half of it and left the isolation half to the kernel. The practical question is which kernel primitives you compose, and in what order.",
          "Z-Jail is a ~81 KiB PIE binary with seven ordered isolation layers, a 24-syscall seccomp-BPF allowlist and BLAKE2b-256 audit fingerprints. It has zero external dependencies. Those numbers are from its README, and the size is self-reported: ~81 KiB unstripped, ~33 KiB stripped.",
        ],
      },
      {
        heading: "Order is the design",
        paragraphs: [
          "Each layer narrows what the next layer can do, so the sequence is not arbitrary. Resource limits come first, because a process that can fork unboundedly will exhaust anything you set up afterwards. Namespace cloning comes next, because it establishes the mount view that pivot_root then operates on.",
          "pivot_root only makes sense after the mount namespace exists. Dropping capabilities only helps after you no longer need the capability to perform the setup. NO_NEW_PRIVS must precede the seccomp filter, or a setuid binary can regain privilege after the filter is installed. The seccomp allowlist comes last because it is the tightest constraint and it must not block the setup that precedes it.",
          "That ordering is the whole argument. A sandbox that installs its seccomp filter before dropping capabilities has a window where a compromised child can still use the capabilities it was supposed to lose.",
        ],
        code: "rlimits -> namespaces -> fd scrub -> pivot_root\n  -> NO_NEW_PRIVS -> capability drop -> seccomp-BPF",
      },
      {
        heading: "Why an allowlist of 24",
        paragraphs: [
          "A seccomp allowlist is a whitelist of syscall numbers: everything not listed is killed with SIGSYS. 24 is small enough to audit by hand and large enough to run a static binary. The tension is real. Every syscall you permit is an attack surface; every syscall you forbid is a program you cannot run.",
          "The man page for z_jail on linuxcommandlibrary lists 15 syscalls and a ~130 KiB binary. Both are stale: the repository has 24 syscalls and retracts the 130 KiB figure. This is exactly why an external page is a citation and not a source of truth.",
        ],
      },
      {
        heading: "Auditability as a feature",
        paragraphs: [
          "The verdict engine emits a BLAKE2b-256 content fingerprint alongside the verdict, the active filter name and whitelist size, the enabled namespaces, and a JSON audit trail. That is the difference between a sandbox you can defend in a review and one you have to take on faith.",
          "If you are comparing this to bubblewrap or nsjail: bwrap is minimal without seccomp by default, nsjail is featureful with heavy dependencies. The niche is CI pipelines, CTF jails and lightweight evaluation where you want defence in depth without a container runtime.",
        ],
      },
    ],
  },
  {
    slug: "37kb-detector",
    title: "Why 37 KB can beat a 500 MB detector on the devices that need it",
    date: "2026-03",
    summary:
      "Embedded Linux has 256 KB to 4 MB of RAM. Behavioural detectors want 50 to 500 MB. That gap is not a tuning problem.",
    tags: ["Embedded", "eBPF", "Malware detection", "Benchmarks"],
    readingMinutes: 7,
    disclaimer: "Self-measured, methodology public, not third-party certified.",
    sections: [
      {
        heading: "The constraint nobody optimises for",
        paragraphs: [
          "Planck-99 is a syscall-based malware classifier built for embedded Linux and MCU-class hardware. The README states the gap directly: traditional behavioural detection needs 50 to 500 MB of RAM, embedded Linux devices have 256 KB to 4 MB, and every existing vendor fails that constraint by two to three orders of magnitude.",
          "That framing matters more than any single accuracy number. If your detector cannot fit, its accuracy is irrelevant, because it is not running on the device.",
        ],
      },
      {
        heading: "The published numbers",
        paragraphs: [
          "From the public benchmark README: a 37 KB binary, median inference latency of 34 ns with σ ≤ 14 ns, 29.4 million inferences per second on a single CPU core, 96.28% accuracy on unseen data, 97.71% precision and 97.87% recall. The dataset is IoT malware collected between 2016 and 2026, with a stated generalization ceiling of 51 times beyond the training trace length.",
          "These are self-measured. The methodology and benchmark scripts are public, but they are not third-party certified, and that distinction is the difference between a result and a claim.",
        ],
      },
      {
        heading: "The false-positive rate is the honest part",
        paragraphs: [
          "The README discloses a 12.18% false-positive rate on the IoT dataset and describes it as a documented data distribution artifact. That is an unusually candid thing to publish. A detector that hides its FPR is not more accurate, it is less legible.",
          "For a defender the calculus is concrete: at 12% FPR, roughly one alarm in eight is wrong. On a fleet of constrained devices that is the number that decides whether the alert is actionable or noise.",
        ],
      },
      {
        heading: "Why deterministic matters here",
        paragraphs: [
          "The engine uses no GPU, no network and no OS requirement, and the inference is fixed-cost. For safety-critical deployments determinism is not a performance property, it is a certification property: a bounded worst-case execution time is what lets you argue that the detector cannot starve the system it is protecting.",
          "The source is private and the benchmarks are public. That asymmetry is the two-tier disclosure model, and it is the reason the benchmark repository exists at all.",
        ],
      },
    ],
  },
  {
    slug: "two-tier-disclosure",
    title: "Two-tier disclosure: how do you audit a detector without opening its weights?",
    date: "2026-11",
    summary:
      "Presented at the CanSecWest 2026 AI in Defense Extension. The case for publishing behaviour and withholding weights.",
    tags: ["AI in Defense", "Disclosure", "CanSecWest", "Auditability"],
    readingMinutes: 5,
    sections: [
      {
        heading: "The tension",
        paragraphs: [
          "A security engine in a defence context has two audiences with opposite needs. The defender needs to know what it does and why it fires, well enough to trust it in an incident. The adversary would like exactly the same information, because a detector whose logic is fully published is a detector you can optimise against.",
          "The usual answers are both bad. Publish everything and you hand over the evasion recipe. Publish nothing and the defender is trusting a black box, which is unacceptable when the box sits in a mission-critical path.",
        ],
      },
      {
        heading: "The two-tier idea",
        paragraphs: [
          "The talk, 'Open the Box, Not the Weights: A Two-Tier Disclosure Model for Auditable Edge Security Engines', argues for splitting disclosure into two channels: an auditable behavioural tier that a defender, or an independent reviewer, can inspect and reproduce, and a withheld model tier that stays closed.",
          "The concrete instance is Planck-99. Its weights are not public, but its benchmark repository is: the dataset description, the accuracy and precision and recall figures, and the false-positive rate are all documented where a reviewer can attack them. You can check whether it works without being handed the thing that makes it work.",
          "The talk page is published by the conference itself at secwest.net, in the realigned schedule. That is a third party choosing to list it, which is worth more than any self-description.",
        ],
      },
      {
        heading: "Why the honest caveats are load-bearing",
        paragraphs: [
          "A disclosure model only works if the disclosed tier is actually complete and actually admits what it does not know. A benchmark that reports 96.28% accuracy and hides a 12.18% false-positive rate is not auditing, it is marketing with a decimal point.",
          "The same logic applies to status: accepted is not published, a workshop is not the main track, and accepted-then-withdrawn is neither. Sloppy labels in the public tier make the whole model worthless.",
        ],
      },
    ],
  },
  {
    slug: "evidence-before-myth",
    title: "Evidence before myth: how this site checks its own claims",
    date: "2026-12",
    summary:
      "A portfolio about security should not be the weakest link. Four automated guards and what each one has actually caught.",
    tags: ["Tooling", "Verification", "CI"],
    readingMinutes: 5,
    sections: [
      {
        heading: "The claim",
        paragraphs: [
          "This site says evidence before myth, so the interesting question is what stops that from being a slogan. The answer is a small suite of guards that fail the build, plus a weekly snapshot job that refreshes the GitHub evidence from the API.",
          "Each guard exists because of a specific defect that shipped once.",
        ],
      },
      {
        heading: "The guards",
        paragraphs: [
          "check:claims fails on twelve known-bad claims that have appeared here before: stale star counts, a withdrawn venue shown as current, a retracted benchmark, false privacy statements, a dead repository key. It is a regression test for prose.",
          "check:links fetches every URL committed to src and public, with bounded concurrency and a retry on transient 5xx. It has already caught two invented repository URLs under the wrong owner, a malformed music URL with an unencoded space, and a DOI that was merely slow. Bot-blocked hosts must be declared explicitly, so a real 404 cannot hide behind an exemption.",
          "check:lines compares line endings against HEAD. Most of this repository is LF, but package.json, tailwind.config.ts and Boot.tsx are CRLF, and a tool that rewrites files silently flattens them into a hundreds-of-lines diff. It has caught that three times.",
          "check:zyo cross-references every zyo-* colour utility against both the CSS tokens and the Tailwind config. A missing colour utility is not a type error, so tsc and the build both pass while a caret or focus ring silently disappears.",
        ],
      },
      {
        heading: "What is deliberately not automated",
        paragraphs: [
          "Taste is not. There is no guard that says whether a 110px mascot reads as friendly, or whether a layout is balanced. Those decisions are made by looking at the rendered result, and when no image viewer is available the honest thing is to verify numerically and say so, rather than to claim a visual judgement that was never made.",
        ],
      },
    ],
  },
  {
    slug: "wcet-argument",
    title: "Zero heap, bounded time: what a WCET argument actually needs",
    date: "2026-08",
    summary:
      "Safety certification is not about being fast. It is about being unable to be slow, and being able to prove it.",
    tags: ["RTOS", "WCET", "Safety", "Determinism"],
    readingMinutes: 6,
    disclaimer: "Architecture figures are from the mcOS repository README.",
    sections: [
      {
        heading: "The requirement is a bound, not a benchmark",
        paragraphs: [
          "mcOS is a deterministic microkernel and RTOS aimed at aerospace, automotive, industrial robotics and defence workloads, with Zephyr as the scheduling and memory substrate underneath a safety layer. The interesting design constraint is not latency. It is that every operation must have a computable worst case, because a certifier asks \"what is the maximum time this can take?\" and an average is not an answer.",
          "That is why the architecture is zero-heap: all allocation is static, so there is no allocator whose worst case depends on fragmentation history. It is why the scheduler is O(P) in priority levels rather than something with a data-dependent path, and why IPC uses lock-free single-producer single-consumer mailboxes with bounded latency. Every one of those choices removes a branch whose timing you would otherwise have to argue about.",
        ],
      },
      {
        heading: "Compositional analysis",
        paragraphs: [
          "Compositional WCET means you bound each component and then bound their combination, rather than trying to measure the assembled system end to end. On the hardware side, a cycle-accurate DWT counter gives the measurement that the analysis is checked against. The two have to agree: a static bound nobody measured is a guess, and a measurement without a bound is an anecdote.",
          "Fault Containment Regions are the spatial half of the same idea. Each region has its own fault budget and temporal isolation, so a failure is bounded in space and time rather than propagating. Deterministic recovery follows from the same discipline: recovery is a path with a bound, not a best effort.",
        ],
      },
      {
        heading: "AI under the same guarantee",
        paragraphs: [
          "The unusual part is the inference runtime. It uses fixed-point INT8/INT16 with no FPU dependency, so inference timing is deterministic rather than dependent on floating-point edge cases. A model swap is a single-cycle pointer exchange with a stated worst case under 5 microseconds, and the KV-cache rotates by watermark so the eviction pattern is identical run to run.",
          "That is the difference between \"AI on an embedded device\" and \"AI inside a safety case\": the second requires that the AI subsystem be as arguable as any other. It targets Cortex-M0 through M4 plus QEMU, and the README states conformance to DO-178C DAL-A and IEC 61508 SIL-4 concepts.",
        ],
      },
    ],
  },
  {
    slug: "probe-suite",
    title: "Seventeen probes, one verdict: designing a deterministic privesc auditor",
    date: "2026-06",
    summary:
      "A privilege-escalation scanner that reports every probe's answer, including the boring ones, because a silent scanner is indistinguishable from a broken one.",
    tags: ["Linux", "Privilege escalation", "C", "Auditing"],
    readingMinutes: 5,
    disclaimer: "Figures are the Z-Privesc repository's own published measurements.",
    sections: [
      {
        heading: "Probes are questions with yes-or-no answers",
        paragraphs: [
          "Z-Privesc runs seventeen probes and each one answers a specific question about the host: is there a lingering capability, a writable service path, a misconfigured SUID binary, an LD_PRELOAD exposure. Each probe returns a verdict, and the verdicts aggregate into a risk score on a 0-10, CVSS-like scale with per-finding and per-probe detail.",
          "The design choice that matters is that a probe that finds nothing says so explicitly. REJECT means \"this probe asked its question and the answer was no\", which is different from a probe that crashed, timed out or was skipped. Collapsing those into silence is how scanners become untrustworthy.",
        ],
      },
      {
        heading: "What the published numbers mean",
        paragraphs: [
          "The repository reports detection recall of 1.000 (37/37) on its planted targets, a full scan in 2.65 seconds producing 40 structured findings, and GTFOBins knowledge coverage of 0.8649 (32/37). That last number is the honest one: it says the tool understands 32 of 37 known GTFOBins techniques, so five are outside its knowledge. Coverage below 1.0 is a fact to publish, not to hide.",
          "The 2.65 second figure matters for a practical reason: a scan that is cheap enough to run on every host in a fleet gets run, and one that takes minutes does not.",
        ],
      },
      {
        heading: "Static, small, no dependency chain",
        paragraphs: [
          "It ships as a single static C binary with no runtime dependencies, in the spirit of the rest of the tooling here: fewer moving parts means fewer ways for the auditor itself to be the vulnerability. Output is available as text, JSON and HTML for pipeline consumption.",
        ],
      },
    ],
  },
  {
    slug: "risk-surface",
    title: "A risk-surface mapper is not a classifier",
    date: "2026-07",
    summary:
      "Syrth reports the nearest vulnerability class with evidence and a likelihood. It deliberately does not claim to decide whether code is vulnerable.",
    tags: ["SAST", "CWE", "Python", "Benchmarks"],
    readingMinutes: 7,
    disclaimer: "Figures are the Syrth repository's own published benchmark.",
    sections: [
      {
        heading: "Two different statements",
        paragraphs: [
          "A finding like \"[CRITICAL] CWE-94 confidence 0.89, sink subprocess.run, origin REQUEST\" is a confirmed flow: untrusted input reaches a dangerous operation. A finding like \"[LOW] CWE-79 confidence 0.40, reaches an XSS sink but no external origin was confirmed\" is a sink contact with no proven flow. Both are reported. The second is not deleted because it is uncertain.",
          "That distinction is the whole design. Syrth maps where code touches dangerous operations, which class is nearest, how likely that is, and why. It is not a classifier and publishes no accuracy score. A tool that quietly drops its uncertain findings looks more accurate and is less useful.",
        ],
      },
      {
        heading: "Measured behaviour, and why it is not called accuracy",
        paragraphs: [
          "On a corpus of 350 records (175 vulnerable/patched pairs across 24 repositories), scored against an independent AST scan that shares no code with the analyser, the repository reports 95.7% category coverage (111/116), 100% rank agreement, 100% rename invariance, an 89.0% patch kill rate and 100% determinism.",
          "None of those is a precision or recall figure, and the README says so: the corpus has no reliable negative class, and each patched record still contains its sink call by design. Category coverage asks \"did it name the right class where the independent scan proves one exists\", which is a different question from \"is this code safe\".",
        ],
      },
      {
        heading: "The comparison table and its caveats",
        paragraphs: [
          "Against Bandit, Semgrep's security-audit and OWASP rulesets, and Ruff's security selection, on the same corpus, Syrth reports 111/116 class coverage against Bandit's 23/116 and Semgrep's 17/116, in 3.5 seconds against 19.6 and 99.0.",
          "The README then argues against its own table, which is why I trust it more than most. A 0/116 usually means the tool does not model that class at all, not that it found nothing. Ruff's zero is a metadata gap: it reports findings without CWE labels, so the class axis cannot score it, and on the axis it can be scored on it reaches 33.6%, second only to Syrth. The mitigation columns must be read with their denominators. And the unflattering headline is stated plainly: Syrth still flags 66 of the 74 patches it detects.",
        ],
      },
      {
        heading: "Suppression is your decision, not the tool's",
        paragraphs: [
          "The only things that remove output are an explicit suppression file and an inline ignore. A threshold marks a finding so a consumer can filter it, but does not delete it. That inversion matters: the scanner's job is to report the risk surface, and the decision to accept risk belongs to the person who owns the code.",
        ],
      },
    ],
  },
];

export const getNote = (slug: string) => engineeringNotes.find((note) => note.slug === slug);
