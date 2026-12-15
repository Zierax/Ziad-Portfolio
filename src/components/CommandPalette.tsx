import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, BookOpen, CornerDownLeft, Search, Terminal } from "lucide-react";
import { engineeringNotes } from "@/data/engineeringNotes";

/**
 * Global command palette (Ctrl/⌘K).
 *
 * Keyboard-first and fully operable without a pointer: the input owns focus,
 * ArrowUp/Down move the active option, Enter runs it, Escape closes. It is a
 * dialog with a listbox, so a screen reader announces the active option via
 * aria-activedescendant rather than relying on colour.
 */
interface Command {
  id: string;
  label: string;
  hint: string;
  /** Extra text to match on (note bodies, tags) without cluttering the hint. */
  search?: string;
  group: "Pages" | "Notes" | "Actions";
  icon: typeof Search;
  run: () => void;
}

export function CommandPalette() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActive(0);
  }, []);

  const commands = useMemo<Command[]>(() => {
    const pages: Array<[string, string]> = [
      ["/", "Home"],
      ["/portfolio", "Public dossier"],
      ["/academic", "Academic record"],
      ["/engineering", "Engineering notes"],
      ["/news", "Signal log"],
      ["/speaking", "Speaking & press kit"],
      ["/challenge", "Capture the flag"],
      ["/privacy", "Privacy"],
      ["/boot", "Hacker mode"],
    ];
    return [
      ...pages.map(([path, label]) => ({
        id: `page:${path}`,
        label,
        hint: path,
        group: "Pages" as const,
        icon: Terminal,
        run: () => { navigate(path); close(); },
      })),
      ...engineeringNotes.map((note) => ({
        id: `note:${note.slug}`,
        label: note.title,
        hint: `Engineering note · ${note.tags[0] ?? ""}`,
        search: `${note.summary} ${note.tags.join(" ")} ${note.sections.map((s) => `${s.heading} ${s.paragraphs.join(" ")}`).join(" ")}`,
        group: "Notes" as const,
        icon: BookOpen,
        run: () => { navigate(`/engineering/${note.slug}`); close(); },
      })),
      {
        id: "action:personal",
        label: "Open personal site",
        hint: "personal.iamziad.isroot.in",
        group: "Actions",
        icon: ArrowRight,
        run: () => { window.open("https://personal.iamziad.isroot.in", "_blank", "noopener"); close(); },
      },
      {
        id: "action:cite",
        label: "Copy citation",
        hint: "name, role, ORCID, dossier URL",
        group: "Actions",
        icon: ArrowRight,
        run: async () => {
          const text = [
            "Ziad Salah (Zierax, 0xzyo)",
            "Mission-Critical Systems Safety, Security and Sustainability Engineer (MCS-SSS)",
            "Founder @ Division-36 · Independent XAI Researcher",
            "https://ziad-portfolio-six.vercel.app/portfolio",
            "ORCID: https://orcid.org/0009-0002-6813-2416",
          ].join("\n");
          try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1600);
          } catch {
            setCopied(false);
          }
          close();
        },
      },
    ];
  }, [navigate, close]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return commands;
    // Subsequence match with a contiguity bonus, so "engsec" finds
    // "Engineering notes / engineering-seccomp-cost" while a plain substring
    // search would miss it. Word-start matches score highest.
    const score = (hay: string): number => {
      let h = 0, s = 0, streak = 0;
      for (const ch of needle) {
        let found = -1;
        for (let i = h; i < hay.length; i++) {
          if (hay[i] === ch) { found = i; break; }
        }
        if (found < 0) return -1;
        streak = found === h ? streak + 1 : 0;
        const boundary = found === 0 || /[\s\/\-_.:]/.test(hay[found - 1]);
        s += 1 + streak * 2 + (boundary ? 3 : 0);
        h = found + 1;
      }
      return s;
    };
    // Weight the title above the hint: a match in "seccomp-BPF..." should beat
    // a match that only happens by stitching words from the path and group.
    return commands
      .map((c) => {
        let total = 0, matched = false;
        for (const [text, weight] of [[c.label, 4], [c.hint, 2], [c.search ?? "", 1], [c.group, 1]] as const) {
          const s = score(text.toLowerCase());
          if (s >= 0) { total += s * weight; matched = true; }
        }
        return { c, s: matched ? total : -1 };
      })
      // A floor keeps scattered subsequence hits (every letter on a different
      // word) out of a short result list.
      .filter((x) => x.s >= needle.length * 3)
      .sort((a, b) => b.s - a.s)
      .map((x) => x.c);
  }, [commands, query]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape" && open) {
        e.preventDefault();
        close();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  // Decoupled open hook: any component can dispatch this without importing
  // palette state or lifting it into a provider.
  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener("zyo:palette", onOpen);
    return () => window.removeEventListener("zyo:palette", onOpen);
  }, []);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [query, open]);

  if (!open) return null;

  const onInputKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => Math.min(i + 1, filtered.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => Math.max(i - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); filtered[active]?.run(); }
  };

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-start justify-center bg-black/70 px-4 pt-[12vh] backdrop-blur-sm motion-reduce:backdrop-blur-none"
      onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="w-full max-w-lg border border-terminal-green/40 bg-[#050b07] shadow-[0_24px_80px_rgba(0,0,0,0.6)]"
      >
        <div className="flex items-center gap-3 border-b border-terminal-green/20 px-4 py-3">
          <Search size={15} className="shrink-0 text-terminal-green" aria-hidden />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onInputKey}
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={filtered[active] ? `opt-${filtered[active].id}` : undefined}
            placeholder="Jump to a page, note or action…"
            className="w-full bg-transparent font-mono text-sm text-foreground outline-none placeholder:text-muted-foreground/60"
            autoComplete="off"
            spellCheck={false}
            aria-label="Search commands"
          />
          <kbd className="hidden shrink-0 border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:block">ESC</kbd>
        </div>

        <ul id="palette-list" role="listbox" aria-label="Results" className="max-h-[52vh] overflow-y-auto py-1">
          {filtered.length === 0 && (
            <li className="px-4 py-6 text-center font-mono text-xs text-muted-foreground">No match.</li>
          )}
          {filtered.map((command, index) => {
            const Icon = command.icon;
            const selected = index === active;
            return (
              <li
                key={command.id}
                id={`opt-${command.id}`}
                role="option"
                aria-selected={selected}
                onMouseEnter={() => setActive(index)}
                onMouseDown={(e) => { e.preventDefault(); command.run(); }}
                className={`flex cursor-pointer items-center gap-3 px-4 py-2.5 font-mono text-sm ${
                  selected ? "bg-terminal-green/15 text-terminal-green" : "text-foreground/80"
                }`}
              >
                <Icon size={14} className="shrink-0" aria-hidden />
                <span className="min-w-0 flex-1 truncate">{command.label}</span>
                <span className="hidden shrink-0 text-[10px] uppercase tracking-[0.14em] text-muted-foreground sm:block">
                  {command.hint}
                </span>
                {selected && <CornerDownLeft size={12} className="shrink-0" aria-hidden />}
              </li>
            );
          })}
        </ul>

        <div className="flex items-center justify-between border-t border-terminal-green/20 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          <span>↑↓ move · ⏎ open · esc close</span>
          <span className="text-terminal-green">{copied ? "citation copied" : `${filtered.length} results`}</span>
        </div>
      </div>
    </div>
  );
}

export default CommandPalette;
