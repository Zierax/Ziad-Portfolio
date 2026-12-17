import { useState, useEffect, useRef, useCallback } from "react";
import { getTerminalOutput } from "./TerminalCommands";
import { marlaFrames } from "@/data/marlaFrames";
import { marlaReply } from "@/data/marlaChat";
import { Search, ShieldCheck, Sparkles, TerminalSquare, ArrowUpRight, Copy, Check } from "lucide-react";

const TerminalView = () => {
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<Array<{ command: string; output: string[]; animated?: boolean; id?: number }>>([
    {
      command: "",
      output: getTerminalOutput("banner"),
    },
    {
      command: "",
      output: ["Type 'help' to see available commands", ""],
    },
  ]);
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [chatting, setChatting] = useState(false);
  const terminalEndRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  // Only auto-follow new output when the visitor is already at the bottom.
  // The marla animation rewrites history twelve times, and the old code
  // yanked the viewport back down on every frame while it was being read.
  const stickToBottom = useRef(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const marlaTimer = useRef<number | null>(null);
  const marlaIdRef = useRef(0);

  const stopMarla = useCallback(() => {
    if (marlaTimer.current !== null) {
      window.clearInterval(marlaTimer.current);
      marlaTimer.current = null;
    }
  }, []);

  useEffect(() => stopMarla, [stopMarla]);
  const quickCommands = ["github", "division36", "projects", "research", "news", "mentions", "retirement", "opsec", "marla"];

  useEffect(() => {
    if (stickToBottom.current) {
      terminalEndRef.current?.scrollIntoView({ behavior: "auto", block: "end" });
    }
  }, [history]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    stickToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48;
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target?.tagName === "INPUT" || target?.tagName === "TEXTAREA";
      if (e.key === "Escape") {
        inputRef.current?.blur();
        return;
      }
      if (!typing && e.key === "/") {
        e.preventDefault();
        inputRef.current?.focus();
      } else if (!typing && e.key === "?") {
        e.preventDefault();
        inputRef.current?.focus();
        void executeCommand("help");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const executeCommand = (cmd: string) => {
    // One animation at a time: a new command settles any running playback.
    stopMarla();

    const low = cmd.trim().toLowerCase();
    // Once `marla` has opened the gate, every line goes to the warden until
    // you say exit. `marla` itself still replays the kingdom, and clear
    // still clears the console.
    if (chatting && low !== "marla") {
      if (low === "clear" || low === "cls") {
        setHistory([]);
        setInput("");
        return;
      }
      if (["exit", "quit", "bye", "leave"].includes(low)) {
        setChatting(false);
        setHistory((prev) => [...prev, { command: cmd, output: ["The gate closes behind you.", ""] }]);
      } else {
        setHistory((prev) => [...prev, { command: cmd, output: marlaReply(cmd) }]);
      }
      setCommandHistory((prev) => [...prev, cmd]);
      setHistoryIndex(-1);
      setInput("");
      return;
    }

    if (low === "marla") setChatting(true);

    // The kingdom easter egg plays frame by frame, then settles on the
    // static frame plus the decree. Under reduced motion it just prints
    // the settled form once and never moves.
    if (cmd.trim().toLowerCase() === "marla" &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      marlaIdRef.current += 1;
      const id = marlaIdRef.current;
      let frame = 0;
      setHistory((prev) => [...prev, { command: cmd, output: marlaFrames[0], animated: true, id }]);
      setCommandHistory((prev) => [...prev, cmd]);
      setHistoryIndex(-1);
      setInput("");
      marlaTimer.current = window.setInterval(() => {
        frame += 1;
        if (frame >= marlaFrames.length) {
          stopMarla();
          setHistory((prev) =>
            prev.map((entry) => (entry.id === id ? { ...entry, output: getTerminalOutput("marla") } : entry))
          );
          return;
        }
        setHistory((prev) =>
          prev.map((entry) => (entry.id === id ? { ...entry, output: marlaFrames[frame] } : entry))
        );
      }, 200);
      return;
    }

    const output = getTerminalOutput(cmd);

    if (cmd.trim().toLowerCase() === "clear" || cmd.trim().toLowerCase() === "cls") {
      setHistory([]);
      setInput("");
      return;
    }

    setHistory((prev) => [...prev, { command: cmd, output }]);
    setCommandHistory((prev) => [...prev, cmd]);
    setHistoryIndex(-1);
    setInput("");
  };

  const copyCitation = useCallback(async () => {
    const text = [
      "Ziad Salah (Zierax, 0xzyo)",
      "Mission-Critical Systems Safety, Security and Sustainability Engineer (MCS-SSS)",
      "Founder @ Division-36 · Independent XAI Researcher",
      "https://github.com/Zierax",
      "ORCID: https://orcid.org/0009-0002-6813-2416",
      "Evidence dossier: https://ziad-portfolio-six.vercel.app/portfolio",
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      executeCommand(input);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const newIndex = historyIndex === -1 ? commandHistory.length - 1 : Math.max(0, historyIndex - 1);
        setHistoryIndex(newIndex);
        setInput(commandHistory[newIndex]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex !== -1) {
        const newIndex = historyIndex + 1;
        if (newIndex >= commandHistory.length) {
          setHistoryIndex(-1);
          setInput("");
        } else {
          setHistoryIndex(newIndex);
          setInput(commandHistory[newIndex]);
        }
      }
    }
  };

  return (
    <div
      className="crt-contained relative overflow-hidden rounded-md border border-terminal-green/30 bg-[#020403] font-mono shadow-[0_26px_80px_rgba(0,0,0,0.45)]"
      onClick={() => inputRef.current?.focus()}
    >
      <style>{`
        /* Per-character reveal: the line is clipped to a width that steps in
           one-character jumps, which is what makes it read as a terminal
           typing rather than a fade. --n is the character count, --w the full
           width in ch, --d the per-line stagger. */
        @keyframes zyo-marla-type { from { width: 0; } to { width: var(--w); } }
        @keyframes zyo-marla-flicker {
          0%, 44%, 56%, 84%, 100% { opacity: 1; }
          48% { opacity: 0.45; }
          52% { opacity: 1; }
          88% { opacity: 0.65; }
          92% { opacity: 1; }
        }
        .marla-line {
          display: block;
          white-space: pre;
          overflow: hidden;
          animation: zyo-marla-type 460ms steps(var(--n), end) var(--d) both;
        }
        .marla-crown {
          animation:
            zyo-marla-type 460ms steps(var(--n), end) var(--d) both,
            zyo-marla-flicker 700ms steps(1) calc(var(--d) + 900ms) 1;
        }
        @media (prefers-reduced-motion: reduce) {
          .marla-line, .marla-crown { animation: none; width: auto; }
        }
      `}</style>
      <div className="relative z-10 border-b border-terminal-green/20 bg-[#07100b]">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex gap-2" aria-hidden>
              <span className="led-red h-2.5 w-2.5" />
              <span className="led-amber h-2.5 w-2.5" />
              <span className="led h-2.5 w-2.5" />
            </div>
            <div className="hidden items-center gap-2 border-l border-terminal-green/20 pl-3 text-[10px] uppercase tracking-[0.2em] text-muted-foreground sm:flex">
              <ShieldCheck size={13} className="text-terminal-green" />
              passive recon disabled
            </div>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.25em] text-terminal-green">
            <TerminalSquare size={14} />
            Zierax Evidence Console
          </div>
          <div className="hidden w-24 justify-end text-[10px] uppercase tracking-[0.18em] text-muted-foreground md:flex">
            read-only
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto border-t border-terminal-green/10 px-4 py-2 no-scrollbar">
          {quickCommands.map((command) => (
            <button
              key={command}
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                executeCommand(command);
              }}
              className="inline-flex h-7 shrink-0 items-center gap-1.5 border border-terminal-green/20 bg-terminal-green/5 px-2.5 text-[10px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:border-terminal-green/60 hover:text-terminal-green"
            >
              <Search size={11} />
              {command}
            </button>
          ))}
        </div>
      </div>

      {/* The Retirement — a deliberate, visible feature of the hacker side.
          This is the origin story, not an academic credential, so it lives
          only in this terminal view and never on /academic. */}
      <div className="relative z-10 border-b border-terminal-amber/25 bg-terminal-amber/[0.04] px-4 py-3 md:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-terminal-amber">
              The Retirement · Feb 2026
            </p>
            <p className="mt-1 max-w-2xl text-xs leading-5 text-muted-foreground">
              I started at seven for fun. I left, came back, then chose the things
              nobody protects: infrastructure, mission-critical systems, and human
              cognition. Still available for advice and mentorship.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <button
              type="button"
              onClick={(event) => { event.stopPropagation(); executeCommand("retirement"); }}
              className="inline-flex items-center gap-2 border border-terminal-amber/60 px-3 py-2 text-[10px] uppercase tracking-[0.16em] text-terminal-amber transition-colors hover:bg-terminal-amber hover:text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-terminal-amber"
            >
              Read it <ArrowUpRight size={12} />
            </button>
            <a
              href="https://personal.iamziad.isroot.in"
              target="_blank"
              rel="noopener noreferrer"
              onClick={(event) => event.stopPropagation()}
              className="inline-flex items-center gap-2 border border-terminal-green/40 px-3 py-2 text-[10px] uppercase tracking-[0.16em] text-terminal-green transition-colors hover:bg-terminal-green hover:text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-terminal-green"
            >
              Personal site <ArrowUpRight size={12} />
            </a>
          </div>
        </div>
      </div>

      {/* Terminal Output Area */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="relative z-10 h-[620px] overflow-y-auto overflow-x-auto p-4 md:p-6 space-y-3 no-scrollbar"
      >
        {history.map((entry, idx) => (
          <div key={idx} className="animate-fade-in">
            {entry.command && (
              <div className="mb-1 flex items-center gap-2">
                <span className="font-bold text-terminal-green">zierax@dossier:~$</span>
                <span className="text-foreground font-medium">{entry.command}</span>
              </div>
            )}
            <div className="space-y-1">
              {entry.output.map((line, lineIdx) => {
                const isHeader = line.includes("═══") || line.includes("───") || line.includes("╔");
                const isWarn = line.includes("[!]") || line.includes("[*]");
                const isOk = line.includes("[✓]") || line.includes("[OK]");
                const isMarla = entry.command.trim().toLowerCase() === "marla" && !entry.animated;
                const isMarlaOutput = entry.command.trim().toLowerCase() === "marla";
                // Depth for the marla scene: sky and castle in terminal green,
                // the road and banner in amber, and the decree in amber.
                const marlaTone =
                  lineIdx >= 20 ? "text-terminal-amber"
                  : lineIdx >= 18 ? "text-terminal-amber/90"
                  : lineIdx === 17 ? "text-terminal-green/45"
                  : "text-terminal-green/85";
                // The drawn kingdom rows get the flicker (static form only).
                const isCrown = isMarla && lineIdx < 11;

                return (
                  <div
                    key={lineIdx}
                    className={`min-h-[1.2rem] text-[13px] leading-6 md:text-sm
                      ${isMarla ? "marla-line" : "whitespace-pre-wrap break-words"}
                      ${isMarlaOutput
                        ? marlaTone
                        : `${isHeader ? "text-terminal-green" : ""} ${isWarn ? "text-terminal-amber" : ""} ${isOk ? "text-terminal-green" : "text-foreground/80"}`}
                      ${isCrown ? "marla-crown" : ""}
                    `}
                    style={
                      isMarla
                        ? ({
                            "--n": Math.max(1, line.length),
                            "--w": `${line.length}ch`,
                            "--d": `${lineIdx * 60}ms`,
                          } as React.CSSProperties)
                        : undefined
                    }
                  >
                    {line || " "}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        <div ref={terminalEndRef} />
      </div>

      {/* Terminal Input Line */}
      <form onSubmit={handleSubmit} className="relative z-10 flex items-center gap-3 border-t border-terminal-green/20 bg-[#07100b]/95 p-4">
        <span className="shrink-0 text-sm font-bold text-terminal-green">zierax@dossier:~$</span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 bg-transparent border-none outline-none text-foreground font-mono text-sm placeholder:text-muted-foreground/60"
          placeholder={chatting ? "Speak to the warden · exit to leave the gate" : "Type help to begin · / focus · ? help · Esc blur"}
          autoFocus
          spellCheck={false}
          autoComplete="off"
          aria-label="Terminal command input"
        />
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(event) => { event.stopPropagation(); void copyCitation(); }}
            className="inline-flex items-center gap-1.5 border border-terminal-green/30 px-2 py-1 text-[10px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:border-terminal-green hover:text-terminal-green focus-visible:outline focus-visible:outline-2 focus-visible:outline-terminal-green"
            aria-label="Copy citation block"
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            {copied ? "Copied" : "Cite"}
          </button>
          <div className="hidden items-center gap-1 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground sm:flex">
            <Sparkles size={12} className="text-terminal-amber" />
            proof
          </div>
        </div>
      </form>
    </div>
  );
};

export default TerminalView;
