import { useEffect, useRef, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { profileData } from "@/data/profile";

const bootSequence = [
  { text: "AXIOM DOSSIER KERNEL — verified bundle", delay: 110 },
  { text: "MOUNTING READ-ONLY EVIDENCE VOLUME", delay: 120 },
  { text: `LOADING PROFILE: ${profileData.name.toUpperCase()}`, delay: 140 },
  { text: "[OK] INTEGRITY GUARDS — tokens, claims, links, line endings", delay: 150 },
  { text: "[OK] ROUTES PRERENDERED — 15 documents", delay: 140 },
  { text: "[OK] DISCLOSURES INDEX — 12+ CONFIRMED FINDINGS", delay: 150 },
  { text: "[OK] CANSECWEST 2026 — AI IN DEFENSE SPEAKER", delay: 150 },
  { text: "READY — CLICK OR PRESS ENTER TO SKIP", delay: 200, className: "text-muted-foreground" },
];

interface BootLine {
  text: string;
  className?: string;
  /** Captured when the line is added; re-renders must not re-tick it. */
  stamp: string;
}

const nowStamp = () => new Date().toISOString().split("T")[1].slice(0, 8);

/** True when a key event belongs to a real control that should act itself. */
const isControl = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  Boolean(target.closest('button, a, input, textarea, select, [role="button"]'));

const Boot = () => {
  const [lines, setLines] = useState<BootLine[]>([]);
  const [isComplete, setIsComplete] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true);
  const navigate = useNavigate();

  const handleEnter = useCallback(() => {
    navigate("/portfolio");
  }, [navigate]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setLines(bootSequence.map((line) => ({ text: line.text, className: line.className, stamp: nowStamp() })));
      setIsComplete(true);
      return;
    }

    let currentIndex = 0;
    let timeoutId: ReturnType<typeof setTimeout>;

    const displayNextLine = () => {
      if (currentIndex >= bootSequence.length) return;
      const currentLine = bootSequence[currentIndex];
      setLines((prev) => [...prev, { text: currentLine.text, className: currentLine.className, stamp: nowStamp() }]);
      currentIndex++;
      if (currentIndex < bootSequence.length) {
        timeoutId = setTimeout(displayNextLine, currentLine.delay);
      } else {
        timeoutId = setTimeout(() => setIsComplete(true), 250);
      }
    };

    timeoutId = setTimeout(displayNextLine, 250);
    return () => clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    if (stickToBottom.current) {
      panelRef.current?.scrollTo({ top: panelRef.current.scrollHeight, behavior: "auto" });
    }
  }, [lines]);

  const handleScroll = () => {
    const el = panelRef.current;
    if (!el) return;
    stickToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 32;
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isControl(e.target)) return; // focused buttons and the panel act themselves
      if (e.key === "Enter" || e.key === " " || e.key === "Escape") handleEnter();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleEnter]);

  const progress = Math.round((lines.length / bootSequence.length) * 100);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 overflow-hidden">
      <div className="w-full max-w-4xl relative z-10">
        <div
          ref={panelRef}
          onScroll={handleScroll}
          className="crt-contained glass-panel rounded-lg p-6 md:p-8 space-y-1.5 h-[72vh] overflow-y-auto no-scrollbar font-mono text-sm md:text-base cursor-pointer"
          onClick={handleEnter}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === "Enter" && handleEnter()}
          aria-label="Skip boot and enter portfolio"
        >
          <div className="mb-4 text-xs text-muted-foreground border-b border-border pb-2 flex justify-between">
            <span>AXIOM DOSSIER BOOT · READ-ONLY</span>
            <span className="tabular">SKIP ▸</span>
          </div>

          {lines.map((line, index) => (
            <div key={index} className={`break-words ${line.className || "text-terminal-green"}`}>
              <span className="opacity-40 mr-2 tabular">[{line.stamp}]</span>
              <span className="mr-2 text-terminal-green/70">{">"}</span>
              {line.text}
            </div>
          ))}

          {!isComplete && (
            <div className="text-terminal-green animate-pulse">
              <span className="mr-2">{">"}</span>_
            </div>
          )}

          <div className="mt-4 flex items-center gap-3 text-xs text-muted-foreground" aria-hidden>
            <span className="tabular">
              {String(lines.length).padStart(2, "0")}/{bootSequence.length}
            </span>
            <div className="h-1 flex-1 overflow-hidden bg-border">
              <div
                className="h-full bg-terminal-green transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="tabular">{progress}%</span>
          </div>
        </div>

        {isComplete && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/85 backdrop-blur-sm z-20 animate-fade-in rounded-lg">
            <div className="flex flex-col gap-6 text-center px-6">
              <p className="font-mono text-xs tracking-[0.3em] text-muted-foreground">INTEGRITY CHECK PASSED</p>
              <h1 className="text-4xl md:text-5xl font-cyber font-bold text-terminal-green tracking-widest">
                ACCESS GRANTED
              </h1>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={handleEnter}
                  className="px-8 py-3 bg-terminal-green/10 border border-terminal-green text-terminal-green hover:bg-terminal-green hover:text-black transition-all duration-300 font-cyber rounded uppercase tracking-wider"
                >
                  Enter System
                </button>
                <button
                  onClick={() => navigate("/challenge")}
                  className="px-8 py-3 bg-terminal-red/10 border border-terminal-red text-terminal-red hover:bg-terminal-red hover:text-black transition-all duration-300 font-cyber rounded uppercase tracking-wider"
                >
                  Initiate Hack
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Boot;
