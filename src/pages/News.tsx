import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight, Award, BookOpen, GitBranch, Handshake, Mic, Newspaper, PenLine,
} from "lucide-react";
import { sortedNews, type NewsKind } from "@/data/news";

/**
 * /news
 *
 * A dated signal log. Dates are shown exactly as precisely as the evidence
 * allows ("2026" when only the year is known), and coverage entries say what
 * they are: a listing, not a review.
 *
 * The decoration (reveal-on-scroll, glow, counters) is all `aria-hidden` and
 * disabled under prefers-reduced-motion; the text carries the meaning.
 */
const KIND_META: Record<NewsKind, { icon: typeof Mic; label: string; text: string; ring: string; glow: string }> = {
  talk: { icon: Mic, label: "Talk", text: "text-terminal-amber", ring: "border-terminal-amber/50", glow: "bg-terminal-amber" },
  publication: { icon: BookOpen, label: "Publication", text: "text-terminal-green", ring: "border-terminal-green/50", glow: "bg-terminal-green" },
  award: { icon: Award, label: "Award", text: "text-terminal-red", ring: "border-terminal-red/50", glow: "bg-terminal-red" },
  coverage: { icon: Newspaper, label: "Coverage", text: "text-terminal-blue", ring: "border-terminal-blue/50", glow: "bg-terminal-blue" },
  release: { icon: GitBranch, label: "Release", text: "text-terminal-green/80", ring: "border-terminal-green/30", glow: "bg-terminal-green/70" },
  support: { icon: Handshake, label: "Support", text: "text-zyo-cheek", ring: "border-zyo-cheek/50", glow: "bg-zyo-cheek" },
  note: { icon: PenLine, label: "Note", text: "text-zyo-cheek", ring: "border-zyo-cheek/50", glow: "bg-zyo-cheek" },
};
const KINDS = Object.keys(KIND_META) as NewsKind[];

/** Reveal-on-scroll with a no-JS / reduced-motion safe default. */
function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setShown(true); io.disconnect(); } },
      { rootMargin: "-40px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return { ref, shown };
}

const Entry = ({ item, index }: { item: (typeof sortedNews)[number]; index: number }) => {
  const { ref, shown } = useReveal<HTMLLIElement>();
  const meta = KIND_META[item.kind];
  const Icon = meta.icon;
  const external = item.link?.startsWith("http");

  return (
    <li
      ref={ref}
      style={{ transitionDelay: `${Math.min(index, 6) * 45}ms` }}
      className={`group relative border-l border-border pl-6 pb-8 transition-all duration-500 last:pb-0 md:pl-8
        ${shown ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}
        motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none`}
    >
      <span className={`absolute -left-[7px] top-1.5 h-3 w-3 rounded-full border-2 border-background ${meta.glow} transition-transform duration-300 group-hover:scale-125`} aria-hidden />

      <div className="flex items-baseline gap-3 font-mono text-[10px] uppercase tracking-[0.18em]">
        <span className="text-foreground/75">{item.when}</span>
        <span className={`inline-flex items-center gap-1.5 ${meta.text}`}>
          <Icon size={11} aria-hidden /> {meta.label}
        </span>
      </div>

      <h3 className="mt-2 font-cyber text-lg leading-snug text-foreground transition-colors group-hover:text-terminal-green md:text-xl">
        {item.title}
      </h3>
      <p className="mt-2 max-w-[68ch] text-[15px] leading-7 text-muted-foreground">{item.body}</p>

      {item.link && (
        external ? (
          <a href={item.link} target="_blank" rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-terminal-green hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-terminal-green">
            {item.linkLabel} <ArrowUpRight size={12} />
          </a>
        ) : (
          <Link to={item.link}
            className="mt-3 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-terminal-green hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-terminal-green">
            {item.linkLabel} <ArrowUpRight size={12} />
          </Link>
        )
      )}
    </li>
  );
};

const News = () => {
  const [filter, setFilter] = useState<NewsKind | "all">("all");

  const items = useMemo(
    () => sortedNews.filter((item) => filter === "all" || item.kind === filter),
    [filter]
  );
  const years = useMemo(() => [...new Set(items.map((item) => item.date.slice(0, 4)))], [items]);
  const span = useMemo(() => {
    const ys = sortedNews.map((i) => Number(i.date.slice(0, 4)));
    return `${Math.min(...ys)}–${Math.max(...ys)}`;
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-[1100px] px-4 py-14 md:px-8 md:py-20">
        <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.24em] text-terminal-amber">
          <span className="relative flex h-2 w-2" aria-hidden>
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-terminal-amber opacity-60 motion-reduce:hidden" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-terminal-amber" />
          </span>
          Signal log
        </div>

        <h1 className="mt-4 font-cyber text-4xl font-black uppercase leading-[0.95] text-foreground md:text-7xl">
          What actually
          <span className="block text-terminal-green">happened<span className="ml-1 inline-block w-[0.6ch] animate-pulse text-terminal-amber motion-reduce:animate-none">_</span></span>
        </h1>
        <p className="mt-5 max-w-[62ch] text-lg leading-relaxed text-muted-foreground">
          Dated entries only. A year is shown as a year when that is all the
          evidence supports, and a listing is called a listing.
        </p>

        <dl className="mt-10 grid grid-cols-2 gap-px border border-border bg-border sm:grid-cols-4">
          {[
            ["Entries", String(sortedNews.length)],
            ["Span", span],
            ["Kinds", String(KINDS.filter((k) => sortedNews.some((i) => i.kind === k)).length)],
            ["Linked", String(sortedNews.filter((i) => i.link).length)],
          ].map(([label, value]) => (
            <div key={label} className="bg-background px-4 py-4">
              <dt className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">{label}</dt>
              <dd className="mt-1 font-cyber text-2xl text-foreground">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 flex flex-wrap items-center gap-2" role="group" aria-label="Filter by kind">
          <button type="button" onClick={() => setFilter("all")} aria-pressed={filter === "all"}
            className={`border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors ${filter === "all" ? "border-terminal-amber bg-terminal-amber/10 text-terminal-amber" : "border-border text-muted-foreground hover:border-terminal-amber/60 hover:text-foreground"}`}>
            All · {sortedNews.length}
          </button>
          {KINDS.map((kind) => {
            const count = sortedNews.filter((i) => i.kind === kind).length;
            if (!count) return null;
            const active = filter === kind;
            const Icon = KIND_META[kind].icon;
            return (
              <button key={kind} type="button" onClick={() => setFilter(kind)} aria-pressed={active}
                className={`inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors ${active ? "border-terminal-amber bg-terminal-amber/10 text-terminal-amber" : "border-border text-muted-foreground hover:border-terminal-amber/60 hover:text-foreground"}`}>
                <Icon size={11} aria-hidden /> {KIND_META[kind].label} · {count}
              </button>
            );
          })}
        </div>

        <div className="mt-14 space-y-16">
          {years.map((year) => {
            const yearItems = items.filter((item) => item.date.startsWith(year));
            return (
              <section key={year} aria-labelledby={`year-${year}`}>
                <div className="flex items-end gap-4">
                  <h2 id={`year-${year}`} className="font-cyber text-5xl font-black leading-none text-terminal-amber/90 md:text-7xl">
                    {year}
                  </h2>
                  <span className="mb-2 h-px flex-1 bg-gradient-to-r from-terminal-amber/40 to-transparent" aria-hidden />
                  <span className="mb-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                    {yearItems.length} {yearItems.length === 1 ? "entry" : "entries"}
                  </span>
                </div>
                <ol className="mt-8 border-l-0">
                  {yearItems.map((item, i) => <Entry key={item.id} item={item} index={i} />)}
                </ol>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default News;
