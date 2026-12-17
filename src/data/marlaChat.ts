/**
 * Marla, warden of the gate: the local responder behind the hidden console
 * easter egg.
 *
 * There is no model, no API key and no network call here. What makes her
 * feel capable is engineered, not borrowed: typo-tolerant weighted matching
 * over a curated knowledge base, conversational memory (follow-ups and
 * pronouns), a tiny safe arithmetic evaluator, and a few parlor tricks.
 * Every answer is written in this file, which is exactly what she says when
 * asked whether she is an AI - the honesty is the point on a portfolio that
 * claims evidence before myth.
 *
 * Deliberately self-contained (no imports) so it is testable on its own and
 * carries no figure that could silently go stale against the site data.
 */

const WIDTH = 68;

const wrap = (text: string): string[] => {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    if (line.length === 0) line = word;
    else if (line.length + 1 + word.length <= WIDTH) line += ` ${word}`;
    else { lines.push(line); line = word; }
  }
  if (line) lines.push(line);
  return lines;
};

const STOP = new Set([
  "the", "a", "an", "is", "are", "was", "were", "of", "to", "in", "on", "at",
  "for", "and", "or", "but", "i", "you", "me", "my", "your", "it", "its",
  "this", "that", "these", "those", "do", "does", "did", "can", "could",
  "would", "should", "what", "who", "whom", "whose", "how", "why", "when",
  "where", "which", "please", "tell", "about", "know", "there", "here", "be",
  "have", "has", "with", "from", "as", "if", "so", "just", "any", "some", "give",
]);

const normalize = (s: string): string =>
  s.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}\s'-]/gu, " ").replace(/\s+/g, " ").trim();

const tokens = (s: string): string[] =>
  normalize(s).split(" ").filter((t) => t && !STOP.has(t));

/** Optimal string edit distance, capped small: enough for one-typo matching. */
const editDistance = (a: string, b: string): number => {
  if (Math.abs(a.length - b.length) > 1) return 2;
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
  }
  return dp[a.length][b.length];
};

interface Entry {
  id: string;
  keys: string[];
  answer: string;
  more?: string;
}

const KB: Entry[] = [
  {
    id: "marla",
    keys: ["marla", "warden", "guardian", "who are you", "what are you"],
    answer:
      "I am Marla, warden of the southern reach and the worthy guardian of hell's gate. " +
      "I keep its ledger: every crossing is written, no name is forgotten, no debt is forgiven.",
    more:
      "The gate answers to the crown, the crown answers to the queen, and the queen " +
      "answers to no one. I am the voice at the gate, not the throne behind it.",
  },
  {
    id: "ai",
    keys: ["ai", "model", "llm", "gpt", "chatgpt", "claude", "bot", "human", "real", "smart", "intelligent", "sentient"],
    answer:
      "I am a script wearing a crown: no model, no API key, no network call. " +
      "Every word I can say is written in this site's source, and I say only what is written.",
    more:
      "If I seem clever, it is because the ledger is thorough and the warden reads " +
      "carefully - typo-tolerant matching, memory of what we just discussed, and honest " +
      "silence where I know nothing. That is all of me.",
  },
  {
    id: "gate",
    keys: ["gate", "kingdom", "queen", "crown", "throne", "castle", "hell", "march", "reach"],
    answer:
      "The kingdom has two marches, southern reach and northern gate, and a gate that " +
      "opens only for those who cross it on purpose. Run `marla` again and watch it open.",
    more:
      "The torches are fire kept on a ledger. The procession is the queen's court " +
      "walking its own road, and the stars are a debt I have not yet collected.",
  },
  {
    id: "ziad",
    keys: ["ziad", "salah", "zierax", "owner", "author", "engineer", "founder", "person", "name"],
    answer:
      "Ziad Salah, who signs as Zierax, is a mission-critical systems safety, security and " +
      "sustainability engineer, founder of Division-36, and an independent XAI researcher. " +
      "He built this gate; I speak for it.",
    more:
      "Judge him by the public record, not by my word: /portfolio for the dossier, " +
      "/academic for research, /speaking for talks, /engineering for notes, and " +
      "github.com/Zierax for source.",
  },
  {
    id: "division36",
    keys: ["division", "division-36", "company", "organisation", "organization", "startup"],
    answer:
      "Division-36 is the organisation he founded. Its systems are listed in the dossier " +
      "beside the personal repositories, each with what it actually does.",
    more: "The dossier at /portfolio groups them; the source is under the Division-36 organisation on GitHub.",
  },
  {
    id: "zyo",
    keys: ["zyo", "pet", "mascot", "companion", "corner", "bean"],
    answer:
      "Zyo is the small keeper in the corner: a cream bean with a mind of his own. He follows " +
      "your gaze, watches what you focus on, and sleeps when you stop. He answers to no crown.",
  },
  {
    id: "projects",
    keys: ["project", "projects", "repo", "repos", "repository", "github", "code", "source", "build", "works"],
    answer:
      "The works are catalogued in the dossier at /portfolio, and the source lives at " +
      "github.com/Zierax. Division-36 systems are listed beside the personal repositories.",
    more:
      "Do not ask me for star counts. The dossier refreshes them from the GitHub API, and a " +
      "number recited by a script in a crown would be a number without a witness.",
  },
  {
    id: "research",
    keys: ["research", "paper", "papers", "publication", "preprint", "doi", "academic", "zenodo", "ieee", "journal"],
    answer:
      "The research record is at /academic, grouped by status. Logs, Not Logic is a " +
      "Zenodo preprint with no venue decision recorded. Transparent by Design is " +
      "accepted at IEEE CNS CPSSec 2026, and Z-Jail appeared in the 2026 IEEE NILES " +
      "proceedings.",
    more:
      "Statuses mirror the Zenodo/SSRN records and the author's profile README as of the " +
      "snapshot date, and the IEEE CNS acceptance notice is hosted under /evidence.",
  },
  {
    id: "news",
    keys: ["news", "latest", "recent", "updates", "timeline", "new", "changed"],
    answer:
      "The signal log is at /news: talks, publications, releases and recognition, each dated. " +
      "It is the fastest way to see what changed, and it has an RSS feed.",
  },
  {
    id: "speaking",
    keys: ["talk", "talks", "conference", "cansecwest", "speak", "speaking", "presentation", "stage"],
    answer:
      "Talks and acceptances are at /speaking, with a press kit for organisers. He spoke at " +
      "CanSecWest 2026 in the AI in Defense Extension: 'Open the Box, Not the Weights'.",
    more: "The press kit there has copyable bios, headshots and contact details for programme committees.",
  },
  {
    id: "notes",
    keys: ["note", "notes", "engineering", "writeup", "article", "blog", "essay"],
    answer:
      "The long-form engineering notes are at /engineering: seccomp costs, detector accuracy, " +
      "two-tier disclosure and more, each with a citation block you can copy.",
  },
  {
    id: "challenge",
    keys: ["challenge", "ctf", "puzzle", "hack", "game", "play"],
    answer:
      "There is a puzzle gate at /challenge. It reads no device data: puzzles run on fixed " +
      "seeds, entirely in your browser. Bring your own patience.",
  },
  {
    id: "privacy",
    keys: ["privacy", "tracking", "track", "cookies", "cookie", "logging", "logs", "data", "collect", "gdpr"],
    answer:
      "This site keeps one session record per visit in a private repository, and nothing " +
      "else: no cookies, no analytics, no fingerprinting. /privacy states exactly what is " +
      "collected and how to decline it. I read nothing of you; I see only what you type here.",
    more:
      "The record is sent when you leave, holds active time rather than an arbitrary cut-off, " +
      "and is written to Zierax/ZiadTraffic. Blocking /api/log-session changes nothing about how the site works.",
  },
  {
    id: "contact",
    keys: ["contact", "email", "hire", "reach", "work", "collaborate", "available"],
    answer:
      "Reach the author at github.com/Zierax, or through the address listed on /privacy. " +
      "The gate sells nothing, and there is no newsletter to escape.",
  },
  {
    id: "security",
    keys: ["security", "secret", "password", "token", "key", "keys", "opsec", "disclosure", "vulnerability", "bug"],
    answer:
      "No keys live in this gate. Responsible disclosure is described in " +
      "/.well-known/security.txt, and /privacy states the threat model plainly. " +
      "The public metadata endpoint serves only already-public snapshot data.",
  },
  {
    id: "help",
    keys: ["help", "commands", "abilities", "topics", "capabilities", "anything"],
    answer:
      "Ask me about: Marla, the kingdom and gate, Ziad, Division-36, projects, research, " +
      "news, talks, notes, the challenge, privacy, security, Zyo, or contact. After an " +
      "answer, 'more' continues it. I can also do arithmetic, reverse a string, spell a " +
      "word, or tell a joke. Type 'exit' to leave the gate.",
  },
  {
    id: "joke",
    keys: ["joke", "funny", "laugh", "humor", "humour"],
    answer:
      "A visitor asked the gate whether it was open. The gate said: 'I am ajar.' The visitor " +
      "replied: 'I asked whether, not what.' I keep both in the ledger.",
  },
  {
    id: "song",
    keys: ["sing", "song", "poem", "poetry", "rhyme", "verse"],
    answer:
      "The gate does not sing, but the ledger rhymes: crown of rust and gate of glass, a debt " +
      "of stars that will not pass; a queen who counts and never spends, a warden who forgets " +
      "no friends.",
  },
  {
    id: "zjail",
    keys: ["z-jail", "zjail", "sandbox", "seccomp"],
    answer:
      "Z-Jail is his multi-layer Linux sandbox: namespaces, pivot_root, seccomp-BPF and " +
      "capability dropping with an evidence-based verdict engine. It appeared in the 2026 " +
      "IEEE NILES proceedings.",
    more: "There is an engineering note on the real cost of seccomp-BPF in a small binary at /engineering.",
  },
  {
    id: "twotier",
    keys: ["two-tier", "disclosure", "weights"],
    answer:
      "Two-tier disclosure is the model he argues for: publish the behaviour so a defender can audit and reproduce it, while the weights stay closed. The case study is Planck-99.",
    more: "The talk is at /speaking and the written note at /engineering.",
  },
  {
    id: "logsnotlogic",
    keys: ["logs not logic"],
    answer:
      "Logs, Not Logic is a preprint hosted on Zenodo. No venue decision is recorded for it.",
  },
  {
    id: "transparentbydesign",
    keys: ["transparent by design"],
    answer:
      "Transparent by Design is the paper accepted at IEEE CNS CPSSec 2026; the acceptance notice is hosted under /evidence.",
  },
  {
    id: "site",
    keys: ["site", "website", "page", "pages", "section", "sections", "navigation", "where"],
    answer:
      "The gate has six rooms: /portfolio (dossier and projects), /academic (research), " +
      "/engineering (long-form notes), /news (the signal log), /speaking (talks and press kit) " +
      "and /challenge (a puzzle). /privacy states what is collected.",
    more: "The terminal you are in also answers real commands - type 'help' at the gate prompt, or 'exit' to leave me.",
  },
  {
    id: "thanks",
    keys: ["thanks", "thank", "shukran", "appreciate", "grateful"],
    answer: "The ledger records your courtesy. Cross well, and mind the torches.",
  },
  {
    id: "greet",
    keys: ["hi", "hello", "hey", "yo", "salam", "salaam", "greetings", "morning", "evening"],
    answer:
      "Welcome to the gate. I am Marla, its warden. Ask what you came to ask, or type 'help'.",
  },
];

let lastEntry: Entry | null = null;

const scoreEntry = (entry: Entry, qTokens: string[], qNorm: string): number => {
  let score = 0;
  for (const key of entry.keys) {
    const k = key.toLowerCase();
    if (k.includes(" ") && qNorm.includes(k)) score += 3;
    for (const t of qTokens) {
      if (t === k) score += 3;
      else if (t.length >= 3 && k.startsWith(t)) score += 1.5;
      else if (k.length >= 3 && t.startsWith(k)) score += 1.5;
      else if (t.length >= 4 && k.length >= 4 && editDistance(t, k) <= 1) score += 1.5;
    }
  }
  return score;
};

/**
 * Tiny recursive-descent arithmetic over digits and + - * / % ^ and
 * parentheses. No eval, no Function constructor: a visitor-supplied string
 * never reaches a JS parser.
 */
const evaluate = (expr: string): number | null => {
  const s = expr.replace(/\s+/g, "");
  let i = 0;
  const peek = () => s[i];

  const number = (): number | null => {
    const start = i;
    if (s[i] === "-" || s[i] === "+") i++;
    while (/[\d.]/.test(s[i] || "")) i++;
    if (start === i) return null;
    const v = Number(s.slice(start, i));
    return Number.isFinite(v) ? v : null;
  };

  const factor = (): number | null => {
    let v: number | null;
    if (peek() === "(") {
      i++;
      v = sum();
      if (peek() === ")") i++;
    } else {
      v = number();
    }
    while (peek() === "^") {
      i++;
      const r = factor();
      if (v === null || r === null) return null;
      v = Math.pow(v, r);
    }
    return v;
  };

  const term = (): number | null => {
    let v = factor();
    while (peek() === "*" || peek() === "/" || peek() === "%") {
      const op = s[i++];
      const r = factor();
      if (v === null || r === null) return null;
      v = op === "*" ? v * r : op === "/" ? v / r : v % r;
    }
    return v;
  };

  function sum(): number | null {
    let v = term();
    while (peek() === "+" || peek() === "-") {
      const op = s[i++];
      const r = term();
      if (v === null || r === null) return null;
      v = op === "+" ? v + r : v - r;
    }
    return v;
  }

  const v = sum();
  if (i !== s.length || v === null || !Number.isFinite(v)) return null;
  return Math.round(v * 1e6) / 1e6;
};

/** One reply to one message. Stateful only through the last-topic memory. */
export function marlaReply(input: string): string[] {
  const raw = input.trim();
  const q = normalize(raw);

  if (!q) return wrap("The gate is listening. Say something, or type 'help'.");

  let m: RegExpMatchArray | null;

  // Parlor tricks: cheap, honest, and they make the gate feel alive.
  if ((m = q.match(/^(?:reverse|backwards?)\s+(.+)$/))) {
    return wrap(`Reversed: ${Array.from(m[1]).reverse().join("")}`);
  }
  if ((m = q.match(/^(?:spell|letters of)\s+(\S+)$/))) {
    return wrap(`Spelled: ${Array.from(m[1].toUpperCase()).join("-")}`);
  }
  if ((m = q.match(/^(?:is\s+)?(.+?)\s+(?:a\s+)?palindrome\??$/))) {
    const letters = [...m[1].toLowerCase()].filter((c) => /[a-z0-9]/.test(c));
    const yes = letters.join("") === [...letters].reverse().join("");
    return wrap(yes
      ? `Yes - "${m[1].trim()}" reads the same backwards.`
      : `No - "${m[1].trim()}" reversed is "${Array.from(m[1].trim()).reverse().join("")}".`);
  }
  if ((m = q.match(/^rot13\s+(\S+)$/))) {
    const out = Array.from(m[1].toUpperCase()).map((c) => {
      const k = c.charCodeAt(0);
      return k >= 65 && k <= 90 ? String.fromCharCode(((k - 65 + 13) % 26) + 65) : c;
    }).join("");
    return wrap(`rot13: ${out}`);
  }
  if ((m = q.match(/^(hex|binary|decimal)\s+(\S+)$/))) {
    // The word names the OUTPUT base: "hex 255" converts 255 to 0xFF rather
    // than reading "255" as hexadecimal digits. A 0x prefix always means hex.
    const n = Number.parseInt(m[2].replace(/^0x/i, ""), /^0x/i.test(m[2]) ? 16 : 10);
    if (Number.isFinite(n)) {
      return wrap(`${m[2]} = ${n} decimal = 0x${n.toString(16).toUpperCase()} = 0b${n.toString(2)}`);
    }
  }
  if ((m = q.match(/^is\s+(\d+)\s+(?:a\s+)?prime\??$/))) {
    const n = Number(m[1]);
    let prime = n >= 2;
    for (let d = 2; prime && d * d <= n; d++) if (n % d === 0) prime = false;
    return wrap(prime ? `${n} is prime.` : `${n} is not prime.`);
  }
  if (/^(?:flip|toss)\s+(?:a\s+)?coin$/.test(q)) {
    return wrap(`The coin lands: ${Math.random() < 0.5 ? "HEADS" : "TAILS"}. The ledger records it either way.`);
  }
  if ((m = q.match(/^roll\s+(?:a\s+)?(?:d(\d+)|die)$/))) {
    const sides = Math.min(1000, Math.max(2, Number(m[1]) || 6));
    return wrap(`You roll a d${sides}: ${1 + Math.floor(Math.random() * sides)}.`);
  }
  if ((m = q.match(/^fib(?:onacci)?\s+(\d+)$/))) {
    const n = Math.min(78, Number(m[1]));
    let a = 0, b = 1;
    for (let k = 0; k < n; k++) [a, b] = [b, a + b];
    return wrap(`fib(${n}) = ${a}`);
  }
  // Arithmetic: take the trailing expression off the raw text, since
  // normalize() strips operators. "what is 17*3+1" evaluates "17*3+1".
  const expr = (raw.match(/[-+*/%^().\d\s]+$/) || [""])[0].replace(/\s+/g, "");
  if (/\d/.test(expr) && /[+\-*/%^]/.test(expr)) {
    const v = evaluate(expr);
    if (v !== null) return wrap(`${expr} = ${v}`);
  }

  // A directory of the gate's knowledge, derived from the base itself so it
  // cannot drift from what she actually knows.
  if (/^(topics|directory|what do you know|knowledge|list)$/.test(q)) {
    return wrap(
      `The ledger holds: ${KB.map((e) => e.id).join(", ")}. ` +
      "Beyond the ledger: arithmetic, palindrome checks, rot13, base conversion, " +
      "primality, dice and coins, fibonacci, reverse, spell, a riddle, a blessing and a ward."
    );
  }
  if (/^(?:a |another )?riddle$/.test(q)) {
    return wrap(
      "I have a gate but no hinges, a crown but no king, and a ledger that never " +
      "forgets. What am I? ... The gate itself. Ask 'topics' to see what else it holds."
    );
  }
  if (/^(?:a )?blessing$|^bless (?:me|this gate)$/.test(q)) {
    return wrap(
      "May your binaries be small, your syscalls few, and your audit trail honest. " +
      "Cross with a quiet mind; the torches remember."
    );
  }
  if (/^(?:a )?(?:curse|ward)$/.test(q)) {
    return wrap(
      "I do not curse. I record: may every claim you make find a witness, and every " +
      "number you quote find its source. That is the harshest thing the gate can wish."
    );
  }
  if (/(?:who|what) (?:made|created|built|wrote) you/.test(q)) {
    return wrap(
      "I was written, not trained: the console and the warden's table in this " +
      "repository are all of me. Ziad built the gate; the words are his, arranged."
    );
  }

  // Conversational memory: 'more' continues the last answer; a bare pronoun
  // resolves to whatever we were just discussing.
  if (/^(more|continue|go on|and|and\?|and then\?|really\?)$/.test(q) && lastEntry?.more) {
    return wrap(lastEntry.more);
  }
  if (/^(who is|what about|and)?\s*(he|she|it|him|her|they|that)$/.test(q) && lastEntry) {
    return wrap(lastEntry.more ?? lastEntry.answer);
  }

  const qTokens = tokens(raw);
  const ranked = KB
    .map((entry) => ({ entry, score: scoreEntry(entry, qTokens, q) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  const strong = ranked.filter((x) => x.score >= 1.5);
  if (strong.length > 0) {
    // Two intents in one question get two answers, but only when the second
    // is a real match rather than a stray keyword.
    const picked = strong
      .slice(0, 2)
      .filter((x, i) => i === 0 || x.score >= Math.max(3, strong[0].score * 0.5));
    lastEntry = picked[0].entry;
    return wrap(picked.map((x) => x.entry.answer).join(" "));
  }

  lastEntry = null;
  return wrap(
    "The ledger has no entry for that. Ask me about the kingdom, Ziad, projects, research, " +
    "news, talks, notes, the challenge, privacy, Zyo, or contact - or type 'help'."
  );
}
