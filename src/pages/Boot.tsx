import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { profileData } from "@/data/profile";

const bootSequence = [
  { text: "AXIOM DOSSIER KERNEL v3.0 — verified bundle", delay: 110 },
  { text: "MOUNTING READ-ONLY EVIDENCE VOLUME", delay: 130 },
  { text: `LOADING PROFILE: ${profileData.name.toUpperCase()}`, delay: 150 },
  { text: "[OK] DISCLOSURES INDEX — 12+ CONFIRMED FINDINGS", delay: 150 },
  { text: "[OK] CANSECWEST 2026 — AI IN DEFENSE SPEAKER", delay: 150 },
  { text: "READY — CLICK OR PRESS ENTER TO SKIP", delay: 200, className: "text-muted-foreground" },
];

const Boot = () => {
  const [lines, setLines] = useState<{ text: string; className?: string }[]>([]);
  const [isComplete, setIsComplete] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const handleEnter = useCallback(() => {
    navigate("/portfolio");
  }, [navigate]);

  useEffect(() => {
    let currentIndex = 0;
    let timeoutId: ReturnType<typeof setTimeout>;

    const displayNextLine = () => {
      if (currentIndex < bootSequence.length) {
        const currentLine = bootSequence[currentIndex];
        setLines((prev) => [...prev, { text: currentLine.text, className: currentLine.className }]);
        currentIndex++;
        if (currentIndex < bootSequence.length) {
          timeoutId = setTimeout(displayNextLine, bootSequence[currentIndex - 1].delay);
        } else {
          timeoutId = setTimeout(() => setIsComplete(true), 250);
        }
      }
    };

    timeoutId = setTimeout(displayNextLine, 250);
    return () => clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [lines]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " " || e.key === "Escape") handleEnter();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleEnter]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 overflow-hidden">
      <div className="w-full max-w-4xl relative z-10">
        <div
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
            <div
              key={index}
              className={`break-words ${line.className || "text-terminal-green"}`}
            >
              <span className="opacity-40 mr-2 tabular">[{new Date().toISOString().split('T')[1].slice(0, 8)}]</span>
              <span className="mr-2 text-terminal-green/70">{">"}</span>
              {line.text}
            </div>
          ))}

          {!isComplete && (
            <div className="text-terminal-green animate-pulse">
              <span className="mr-2">{">"}</span>_
            </div>
          )}

          <div ref={bottomRef} />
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
