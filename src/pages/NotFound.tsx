import { useLocation, Link, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";

/**
 * A 404 that behaves like the rest of the dossier instead of performing
 * "error page". The design rules, deliberately:
 *
 *  - the numeral is a status line, not the visual; oversized 404s are the
 *    single most common cliche on developer sites;
 *  - no scanlines, no glow, no RGB split. The site is already a CRT, so
 *    doubling down would be redundancy, not character;
 *  - the prompt is real. A fake blinking cursor on an error page is the
 *    terminal equivalent of a stock astronaut illustration;
 *  - one joke, one primary exit, three coordinates drawn from actual work;
 *  - the full pathname is never echoed to the visitor or to the console.
 */
const COMMANDS: Record<string, { label: string; to?: string; lines: string[] }> = {
  help: {
    label: "available commands",
    lines: [
      "  back / home    return to the gate",
      "  projects       ranked public work",
      "  challenge      twelve-puzzle CTF",
      "  research       papers and review status",
      "  clear          clear this console",
    ],
  },
  back: { label: "return to gate", to: "/", lines: ["  route resolved. returning."] },
  home: { label: "return to gate", to: "/", lines: ["  route resolved. returning."] },
  projects: { label: "ranked public work", to: "/portfolio", lines: ["  opening the evidence dossier."] },
  challenge: { label: "twelve-puzzle CTF", to: "/challenge", lines: ["  opening the challenge. authorized testing only."] },
  research: { label: "papers and review status", to: "/academic", lines: ["  opening the research record."] },
  clear: { label: "clear console", lines: [] },
};

const NotFound = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [input, setInput] = useState("");
  const [lines, setLines] = useState<string[]>([
    `GET /${location.pathname.split("/").filter(Boolean).pop() ?? ""} -> 404`,
    "no record at this coordinate.",
    "",
    "the map is fine. the address is not.",
    "",
    "type help for available commands.",
  ]);
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Log the miss class, never the path — paths can carry tokens or PII.
    console.warn(JSON.stringify({ level: "warn", code: "route_miss", status: 404 }));
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [lines]);

  const run = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    const found = COMMANDS[cmd];
    if (cmd === "clear") {
      setLines([]);
      setInput("");
      return;
    }
    setLines((prev) => [...prev, `> ${cmd}`, ...(found?.lines ?? [`  unknown command: ${cmd}`, "  try help"]), ""]);
    setInput("");
    if (found?.to) window.setTimeout(() => navigate(found.to), 320);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-xl border border-border bg-card/40">
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
          <span>Dossier / unmapped coordinate</span>
          <span className="text-terminal-amber">HTTP 404</span>
        </div>

        <div className="px-4 py-5 font-mono text-[13px] leading-6 md:px-6">
          <div role="log" aria-live="polite" className="space-y-1">
            {lines.map((line, i) => (
              <div key={i} className={line.startsWith("GET ") ? "text-terminal-amber" : "text-foreground/80"}>
                {line || "\u00a0"}
              </div>
            ))}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); run(input); }}
            className="mt-5 flex items-center gap-2 border-t border-border pt-4"
          >
            <label htmlFor="notfound-command" className="sr-only">Terminal command</label>
            <span className="shrink-0 text-terminal-green">ziad@dossier:~$</span>
            <input
              id="notfound-command"
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="min-w-0 flex-1 bg-transparent font-mono text-[13px] text-foreground outline-none placeholder:text-muted-foreground/60"
              placeholder="help"
              autoComplete="off"
              spellCheck={false}
              autoFocus
            />
          </form>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-border px-4 py-3 md:px-6">
          <Link
            to="/"
            className="border border-terminal-green/50 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-terminal-green transition-colors hover:bg-terminal-green hover:text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-terminal-green"
          >
            Return to gate
          </Link>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Known coordinates</span>
          <Link to="/portfolio" className="font-mono text-[11px] text-muted-foreground hover:text-terminal-green">/portfolio</Link>
          <Link to="/academic" className="font-mono text-[11px] text-muted-foreground hover:text-terminal-green">/academic</Link>
          <Link to="/challenge" className="font-mono text-[11px] text-muted-foreground hover:text-terminal-green">/challenge</Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
