import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { sortedNews, type NewsKind } from "@/data/news";

/**
 * /news
 *
 * A dated signal log. Dates are shown exactly as precisely as the evidence
 * allows ("2026" when only the year is known), and coverage entries say what
 * they are: a listing, not a review.
 */
const KIND_STYLE: Record<NewsKind, { dot: string; label: string }> = {
  talk: { dot: "bg-terminal-amber", label: "Talk" },
  publication: { dot: "bg-terminal-green", label: "Publication" },
  award: { dot: "bg-terminal-red", label: "Award" },
  coverage: { dot: "bg-terminal-blue", label: "Coverage" },
  release: { dot: "bg-terminal-green/70", label: "Release" },
  note: { dot: "bg-zyo-cheek", label: "Note" },
};

const KINDS: NewsKind[] = ["talk", "publication", "award", "coverage", "release", "note"];

const News = () => {
  const [filter, setFilter] = useState<NewsKind | "all">("all");

  const items = useMemo(
    () => sortedNews.filter((item) => filter === "all" || item.kind === filter),
    [filter]
  );
  const years = useMemo(
    () => [...new Set(items.map((item) => item.date.slice(0, 4)))],
    [items]
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-[1100px] px-4 py-14 md:px-8 md:py-20">
        <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-terminal-amber">Signal log</p>
        <h1 className="mt-3 font-cyber text-4xl font-black uppercase leading-tight text-foreground md:text-6xl">
          What actually happened
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          Dated entries only. A year is shown as a year when that is all the
          evidence supports, and a listing is called a listing.
        </p>

        {/* A kind filter keeps a growing log scannable without hiding
            anything: every entry is still reachable under "All". */}
        <div className="mt-10 flex flex-wrap items-center gap-2" role="group" aria-label="Filter by kind">
          <button
            type="button"
            onClick={() => setFilter("all")}
            aria-pressed={filter === "all"}
            className={`border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors ${
              filter === "all"
                ? "border-terminal-amber bg-terminal-amber/10 text-terminal-amber"
                : "border-border text-muted-foreground hover:border-terminal-amber/60 hover:text-foreground"
            }`}
          >
            All · {sortedNews.length}
          </button>
          {KINDS.map((kind) => {
            const count = sortedNews.filter((item) => item.kind === kind).length;
            if (!count) return null;
            const active = filter === kind;
            return (
              <button
                key={kind}
                type="button"
                onClick={() => setFilter(kind)}
                aria-pressed={active}
                className={`inline-flex items-center gap-2 border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors ${
                  active
                    ? "border-terminal-amber bg-terminal-amber/10 text-terminal-amber"
                    : "border-border text-muted-foreground hover:border-terminal-amber/60 hover:text-foreground"
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${KIND_STYLE[kind].dot}`} aria-hidden />
                {KIND_STYLE[kind].label} · {count}
              </button>
            );
          })}
        </div>

        <div className="mt-12 space-y-14">
          {years.map((year) => {
            const yearItems = items.filter((item) => item.date.startsWith(year));
            return (
              <section key={year} aria-labelledby={`year-${year}`}>
                <div className="flex items-baseline gap-4">
                  <h2 id={`year-${year}`} className="font-cyber text-2xl font-black text-terminal-amber md:text-3xl">
                    {year}
                  </h2>
                  <span className="h-px flex-1 bg-border" aria-hidden />
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                    {yearItems.length} {yearItems.length === 1 ? "entry" : "entries"}
                  </span>
                </div>

                <ol className="mt-6 space-y-0 border-l border-border pl-6 md:pl-8">
                  {yearItems.map((item) => {
                    const style = KIND_STYLE[item.kind];
                    const external = item.link?.startsWith("http");
                    return (
                      <li key={item.id} className="relative pb-8 last:pb-0">
                        <span
                          className={`absolute -left-[1.65rem] top-2 h-2 w-2 rounded-full md:-left-[2.15rem] ${style.dot}`}
                          aria-hidden
                        />
                        <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-[0.18em]">
                          <span className="text-foreground/70">{item.when}</span>
                          <span className="text-muted-foreground">· {style.label}</span>
                        </div>
                        <h3 className="mt-2 font-cyber text-lg text-foreground md:text-xl">{item.title}</h3>
                        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{item.body}</p>
                        {item.link && (
                          external ? (
                            <a
                              href={item.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-3 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-terminal-green hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-terminal-green"
                            >
                              {item.linkLabel} <ArrowUpRight size={12} />
                            </a>
                          ) : (
                            <Link
                              to={item.link}
                              className="mt-3 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-terminal-green hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-terminal-green"
                            >
                              {item.linkLabel} <ArrowUpRight size={12} />
                            </Link>
                          )
                        )}
                      </li>
                    );
                  })}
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
