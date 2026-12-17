/**
 * Marla, warden of the gate: a local, offline responder for the hidden
 * console easter egg.
 *
 * There is no model, no API key and no network call here. Intent matching
 * is a weighted regex table and every answer is written in this file, which
 * is exactly what she says when asked whether she is an AI. That honesty is
 * the point on a portfolio whose whole claim is evidence before myth.
 *
 * Deliberately self-contained (no imports): it is testable on its own and
 * carries no figures that could silently go stale against the site data.
 * Facts that live elsewhere are pointed to, not recited.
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

interface Topic {
  id: string;
  patterns: RegExp[];
  answer: string;
  /** Follow-up used when the visitor says "more". */
  more?: string;
}

const TOPICS: Topic[] = [
  {
    id: "identity",
    patterns: [/who are you/, /what are you/, /your name/, /^marla\b/],
    answer:
      "I am Marla, warden of the southern reach and the worthy guardian of hell's gate. " +
      "I keep its ledger: every crossing is written, no name is forgotten, no debt is forgiven.",
    more:
      "The gate answers to the crown, the crown answers to the queen, and the queen " +
      "answers to no one. I am the voice at the gate, not the throne behind it.",
  },
  {
    id: "ai",
    patterns: [/\bare you (an? )?(ai|bot|model|llm|chatgpt|gpt|claude|human|real)\b/, /\bmodel\b/, /\bllm\b/],
    answer:
      "I am a script wearing a crown: no model, no API key, no network call. " +
      "Every word I can say is written in this site's source, and I say only what is written.",
    more:
      "That is deliberate. A portfolio that claims evidence before myth should not hide " +
      "a language model behind a terminal prompt. What you see is all of me.",
  },
  {
    id: "gate",
    patterns: [/\bgate\b/, /kingdom/, /\bhell\b/, /queen/, /crown/, /throne/, /castle/],
    answer:
      "The kingdom has two marches, southern reach and northern gate, and a gate that " +
      "opens only for those who cross it on purpose. Run `marla` again and watch it open.",
    more:
      "The torches are real fire kept on a ledger. The procession is the queen's court " +
      "walking its own road, and the stars are a debt I have not yet collected.",
  },
  {
    id: "owner",
    patterns: [/\bziad\b/, /\bzierax\b/, /who (made|built|owns|coded)/, /\bauthor\b/, /\bowner\b/],
    answer:
      "The crown belongs to Ziad Salah, who signs as Zierax: a mission-critical systems " +
      "safety, security and sustainability engineer, and founder of Division-36. " +
      "He built the gate; I speak for it.",
    more:
      "His evidence is public: the portfolio dossier, the academic record, the engineering " +
      "notes, and the repositories under github.com/Zierax. Read them rather than trusting me.",
  },
  {
    id: "projects",
    patterns: [/project/, /\brepo\b/, /\bcode\b/, /github/, /build/],
    answer:
      "The works are catalogued in the dossier under /portfolio, and the source lives at " +
      "github.com/Zierax. Division-36 systems are listed beside the personal repositories.",
    more:
      "Do not ask me for star counts. The dossier refreshes them from the GitHub API, and a " +
      "number recited by a script in a crown would be a number without a witness.",
  },
  {
    id: "research",
    patterns: [/research/, /\bpaper\b/, /publication/, /academic/, /\bdoi\b/, /preprint/],
    answer:
      "The research record is at /academic, grouped by status. It includes Transparent by " +
      "Design (accepted at IEEE CNS CPSSec 2026), Logs, Not Logic (a Zenodo preprint with no " +
      "venue decision recorded), and Z-Jail (published in the 2026 IEEE NILES proceedings).",
    more:
      "Statuses mirror the Zenodo/SSRN records and the author's profile README as of the " +
      "snapshot date. The IEEE CNS acceptance notice is hosted under /evidence.",
  },
  {
    id: "news",
    patterns: [/news/, /latest/, /update/, /recent/, /what.s new/],
    answer:
      "The signal log is at /news: talks, publications, releases and recognition, each dated. " +
      "It is the fastest way to see what changed.",
  },
  {
    id: "speaking",
    patterns: [/talk/, /conference/, /cansecwest/, /speak/, /presentation/],
    answer:
      "Talks and acceptances are at /speaking, with a press kit for organisers. He spoke at " +
      "CanSecWest 2026 in the AI in Defense Extension: 'Open the Box, Not the Weights'.",
  },
  {
    id: "notes",
    patterns: [/note/, /engineering/, /writeup/, /blog/, /article/],
    answer:
      "The long-form engineering notes are at /engineering: seccomp costs, detector accuracy, " +
      "two-tier disclosure and more, each with a citation block.",
  },
  {
    id: "challenge",
    patterns: [/\bctf\b/, /challenge/, /\bhack\b/, /puzzle/, /game/],
    answer:
      "There is a puzzle gate at /challenge. It reads no device data: puzzles run on fixed " +
      "seeds, entirely in your browser. Bring your own patience.",
  },
  {
    id: "privacy",
    patterns: [/privacy/, /track/, /cookie/, /logging/, /data/],
    answer:
      "This site keeps one session record per visit in a private repository, and nothing else: " +
      "no cookies, no analytics, no fingerprinting. /privacy states exactly what is collected " +
      "and how to decline it. I read nothing of you; I can only see what you type here.",
  },
  {
    id: "zyo",
    patterns: [/\bzyo\b/, /\bpet\b/, /corner/, /companion/, /mascot/],
    answer:
      "Zyo is the small keeper in the corner: a cream bean with a mind of his own. He follows " +
      "your gaze, watches what you focus on, and sleeps when you stop. He answers to no crown.",
  },
  {
    id: "contact",
    patterns: [/contact/, /email/, /\bhire\b/, /reach/, /\bwork with\b/],
    answer:
      "Reach the author at github.com/Zierax, or through the address listed on /privacy. " +
      "The gate does not sell anything, and there is no newsletter to escape.",
  },
  {
    id: "help",
    patterns: [/\bhelp\b/, /what can you/, /\bcommands?\b/, /how do i/],
    answer:
      "Ask me about: who you are, the kingdom, the gate, Ziad, projects, research, news, " +
      "talks, notes, the challenge, privacy, Zyo, or contact. Type 'more' after an answer " +
      "for the rest of it, or 'exit' to leave the gate.",
  },
  {
    id: "joke",
    patterns: [/joke/, /funny/, /laugh/, /humou?r/],
    answer:
      "A visitor asked the gate whether it was open. The gate said: 'I am ajar.' The visitor " +
      "replied: 'I asked whether, not what.' I keep both in the ledger.",
  },
  {
    id: "thanks",
    patterns: [/thank/, /thanks/, /shukran/, /\bappreciate\b/],
    answer: "The ledger records your courtesy. Cross well, and mind the torches.",
  },
  {
    id: "greet",
    patterns: [/^(hi|hello|hey|yo|salam|salaam|greetings)\b/, /good (morning|evening|afternoon)/],
    answer:
      "Welcome to the gate. I am Marla, its warden. Ask what you came to ask, or type 'help'.",
  },
];

let lastTopic: Topic | null = null;

const score = (topic: Topic, q: string): number =>
  topic.patterns.reduce((total, pattern) => (pattern.test(q) ? total + 1 : total), 0);

/** One reply to one message. Pure except for the last-topic memory. */
export function marlaReply(input: string): string[] {
  const q = input.toLowerCase().trim();

  if (/^(more|continue|go on|tell me more|and\?)$/.test(q) && lastTopic?.more) {
    return wrap(lastTopic.more);
  }

  let best: Topic | null = null;
  let bestScore = 0;
  for (const topic of TOPICS) {
    const s = score(topic, q);
    if (s > bestScore) { best = topic; bestScore = s; }
  }

  if (best) {
    lastTopic = best;
    return wrap(best.answer);
  }

  lastTopic = null;
  return wrap(
    "The ledger has no entry for that. Ask me about the kingdom, Ziad, projects, research, " +
    "news, talks, notes, the challenge, privacy, Zyo, or contact - or type 'help'."
  );
}
