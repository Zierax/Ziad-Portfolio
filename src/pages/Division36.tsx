import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { division36Systems } from "@/data/profile";
import { supporters } from "@/data/siteExtras";

/**
 * Division-36: the lab page.
 *
 * Deliberately a different visual language from the rest of the site: the
 * portfolio is a dark CRT terminal, so the lab reads as a printed lab sheet -
 * paper, ink, one signal colour, editorial type, numbered specimens. Same
 * verified data as everywhere else:
 *  - systems come from `division36Systems` (GitHub snapshot + overrides);
 *  - supporters come from `siteExtras.supporters` and are owner
 *    announcements, so only names and company links are shown, never what a
 *    company provides;
 *  - no logo assets exist in the repository, so the supporter wall is
 *    typographic, and no brand image is invented.
 */

const MARKS = ["§", "¶", "†", "‡", "·", "§"];

const SectionLabel = ({ n, children }: { n: string; children: string }) => (
  <div className="flex items-baseline gap-4 border-b-2 border-[#141414] pb-2">
    <span className="font-mono text-[11px] tracking-[0.2em] text-[#1A7D33]">{n}</span>
    <h2 className="font-mono text-[11px] uppercase tracking-[0.32em] text-[#141414]">{children}</h2>
  </div>
);

const Division36 = () => {
  return (
    <div className="min-h-screen bg-[#f4f1ea] text-[#141414] antialiased">
      <style>{`
        @keyframes d36-spin { to { transform: rotate(360deg); } }
        @keyframes d36-marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        .d36-spin { animation: d36-spin 26s linear infinite; transform-origin: 50% 50%; }
        .d36-marquee { animation: d36-marquee 38s linear infinite; }
        @media (prefers-reduced-motion: reduce) {
          .d36-spin, .d36-marquee { animation: none; }
        }
        .d36-grain {
          background-image: radial-gradient(#141414 0.6px, transparent 0.7px);
          background-size: 4px 4px;
          opacity: 0.08;
        }
      `}</style>

      {/* Masthead */}
      <header className="border-b-2 border-[#141414] px-5 py-4 md:px-10">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.24em]">
          <Link to="/portfolio" className="hover:text-[#1A7D33]">← Portfolio</Link>
          <span className="hidden text-[#141414]/60 sm:block">Lab sheet · Division-36 · 2026</span>
          <Link to="/news" className="hover:text-[#1A7D33]">News ↗</Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden border-b-2 border-[#141414]">
        <div className="d36-grain pointer-events-none absolute inset-0" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-5 pb-10 pt-12 md:px-10 md:pt-16">
          <div className="flex items-start justify-between gap-6">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.4em] text-[#141414]/60">
                Independent systems lab
              </p>
              <h1 className="mt-4 font-sans text-[15vw] font-black uppercase leading-[0.82] tracking-[-0.04em] md:text-[10rem]">
                Division
                <span className="ml-[0.06em] inline-block bg-[#141414] px-[0.08em] text-[#f4f1ea]">36</span>
              </h1>
            </div>
            <svg viewBox="0 0 100 100" className="d36-spin mt-2 hidden h-24 w-24 shrink-0 sm:block" aria-hidden>
              <g stroke="#1A7D33" strokeWidth="1.5" strokeLinecap="round">
                <line x1="94" y1="50" x2="6" y2="50" />
                <line x1="93.3" y1="57.6" x2="6.7" y2="42.4" />
                <line x1="91.3" y1="65" x2="8.7" y2="35" />
                <line x1="88.1" y1="72" x2="11.9" y2="28" />
                <line x1="83.7" y1="78.3" x2="16.3" y2="21.7" />
                <line x1="78.3" y1="83.7" x2="21.7" y2="16.3" />
                <line x1="72" y1="88.1" x2="28" y2="11.9" />
                <line x1="65" y1="91.3" x2="35" y2="8.7" />
                <line x1="57.6" y1="93.3" x2="42.4" y2="6.7" />
                <line x1="50" y1="94" x2="50" y2="6" />
                <line x1="42.4" y1="93.3" x2="57.6" y2="6.7" />
                <line x1="35" y1="91.3" x2="65" y2="8.7" />
                <line x1="28" y1="88.1" x2="72" y2="11.9" />
                <line x1="21.7" y1="83.7" x2="78.3" y2="16.3" />
                <line x1="16.3" y1="78.3" x2="83.7" y2="21.7" />
                <line x1="11.9" y1="72" x2="88.1" y2="28" />
                <line x1="8.7" y1="65" x2="91.3" y2="35" />
                <line x1="6.7" y1="57.6" x2="93.3" y2="42.4" />
              </g>
              <circle cx="50" cy="50" r="7" fill="#f4f1ea" stroke="#141414" strokeWidth="4" />
            </svg>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-[1.6fr_1fr]">
            <p className="max-w-2xl text-base leading-8 text-[#141414]/85 md:text-lg">
              <span className="float-left mr-3 mt-1 font-sans text-6xl font-black leading-[0.75] text-[#1A7D33]">D</span>
              ivision-36 is the lab Ziad Salah (Zierax) founded in 2026: independent research and
              engineering for mission-critical systems, security tooling and public benchmarks. It
              builds the parts that are hard to break, and publishes the evidence so nobody has to
              take its word for it.
            </p>
            <div className="border-l-2 border-[#1A7D33] pl-5 font-mono text-[11px] uppercase leading-6 tracking-[0.18em] text-[#141414]/70">
              <p>Est. 2026</p>
              <p>{division36Systems.length} public systems</p>
              <p>{supporters.length} supporters named</p>
              <p className="mt-3 normal-case tracking-normal text-[#141414]/50">
                Figures come from the public repository record.
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap gap-3 font-mono text-[10px] uppercase tracking-[0.2em]">
            <a
              href="https://github.com/Division-36"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border-2 border-[#141414] px-4 py-2 transition-colors hover:bg-[#141414] hover:text-[#f4f1ea]"
            >
              GitHub organisation <ArrowUpRight size={12} />
            </a>
            <Link
              to="/portfolio"
              className="inline-flex items-center gap-2 border-2 border-[#141414] bg-[#1A7D33] px-4 py-2 text-[#f4f1ea] transition-colors hover:bg-[#141414]"
            >
              Full dossier <ArrowUpRight size={12} />
            </Link>
          </div>
        </div>

        {/* Ticker */}
        <div className="overflow-hidden border-t-2 border-[#141414] bg-[#141414] py-2 text-[#f4f1ea]" aria-hidden>
          <div className="d36-marquee flex w-max gap-8 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.3em]">
            {[0, 1].map((i) => (
              <span key={i} className="flex gap-8">
                {Array.from({ length: 3 }).flatMap(() => [
                  "Mission-critical systems",
                  "Security tooling",
                  "Public benchmarks",
                  "Evidence before myth",
                ]).map((word, j) => (
                  <span key={`${i}-${j}`} className="flex items-center gap-8">
                    {word} <span className="text-[#1A7D33]">✳</span>
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Systems */}
      <section className="mx-auto max-w-6xl px-5 py-14 md:px-10" aria-labelledby="systems-heading">
        <SectionLabel n="01">Systems in the record</SectionLabel>
        <h2 id="systems-heading" className="sr-only">Systems</h2>
        <ol className="mt-0">
          {division36Systems.map((system, i) => (
            <li
              key={system.name}
              className="group border-b border-[#141414]/25 transition-colors hover:bg-[#141414] hover:text-[#f4f1ea]"
            >
              <div className="grid gap-3 px-2 py-6 md:grid-cols-[4rem_1.1fr_1.6fr] md:items-start md:gap-8">
                <span className="font-mono text-[11px] tracking-[0.2em] text-[#1A7D33] group-hover:text-[#1A7D33]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="font-sans text-2xl font-black uppercase tracking-tight md:text-3xl">{system.name}</h3>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#1A7D33]">{system.metric}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {system.tags.map((tag) => (
                      <span key={tag} className="border border-current px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] opacity-60">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm leading-6 opacity-75">{system.summary}</p>
                  {system.url && (
                    <a
                      href={system.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#1A7D33] hover:underline"
                    >
                      Repository <ArrowUpRight size={11} />
                    </a>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Supporters */}
      <section className="border-y-2 border-[#141414] bg-[#141414] text-[#f4f1ea]" aria-labelledby="supporters-heading">
        <div className="mx-auto max-w-6xl px-5 py-14 md:px-10">
          <div className="flex items-baseline gap-4 border-b-2 border-[#f4f1ea]/30 pb-2">
            <span className="font-mono text-[11px] tracking-[0.2em] text-[#1A7D33]">02</span>
            <h2 id="supporters-heading" className="font-mono text-[11px] uppercase tracking-[0.32em]">Supported by</h2>
          </div>
          <ul className="mt-8 flex flex-wrap items-baseline gap-x-10 gap-y-6">
            {supporters.map((supporter, i) => (
              <li key={supporter.name} className="flex items-baseline gap-3">
                <span className="font-mono text-[10px] text-[#1A7D33]" aria-hidden>{MARKS[i % MARKS.length]}</span>
                <a
                  href={supporter.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-sans text-3xl font-black uppercase tracking-tight transition-colors hover:text-[#1A7D33] md:text-5xl"
                >
                  {supporter.name}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-10 max-w-2xl font-mono text-[10px] leading-5 uppercase tracking-[0.14em] text-[#f4f1ea]/50">
            Support listings are announcements from the companies named; this page claims nothing
            about what each one provides. The marks are typographic - the repository holds no logo
            assets - so no brand image is invented.
          </p>
        </div>
      </section>

      {/* Colophon */}
      <footer className="mx-auto max-w-6xl px-5 py-10 md:px-10">
        <div className="flex flex-col justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.2em] text-[#141414]/60 sm:flex-row">
          <p>Division-36 · lab sheet · printed in the browser</p>
          <div className="flex gap-6">
            <a href="https://github.com/Division-36" target="_blank" rel="noopener noreferrer" className="hover:text-[#1A7D33]">GitHub ↗</a>
            <Link to="/speaking" className="hover:text-[#1A7D33]">Press kit ↗</Link>
            <Link to="/privacy" className="hover:text-[#1A7D33]">Privacy ↗</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Division36;
