import { Link } from "react-router-dom";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { division36Systems } from "@/data/profile";
import { supporters } from "@/data/siteExtras";

/**
 * Division-36: the lab page.
 *
 * Every system shown here comes from `division36Systems`, which is sourced
 * from the GitHub snapshot and its overrides - nothing is described that the
 * repository data does not already say. Supporter names come from
 * `siteExtras.supporters`: they are owner announcements, so only the name and
 * the company link are presented, never what a company provides. There are no
 * logo assets in the repository, so the marks are typographic, not invented
 * brand images.
 */
const Division36 = () => {
  return (
    <div className="min-h-screen bg-background font-mono text-foreground">
      <header className="border-b border-border">
        <div className="container mx-auto flex max-w-5xl items-center justify-between px-4 py-6">
          <Link to="/portfolio" className="terminal-text flex items-center gap-2 text-sm tracking-widest">
            <span>←</span> BACK TO PORTFOLIO
          </Link>
          <Link to="/news" className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-terminal-amber hover:underline">
            News <ArrowUpRight size={12} />
          </Link>
        </div>
      </header>

      <main className="container mx-auto max-w-5xl px-4 py-12">
        <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Independent systems lab</p>
        <h1 className="mt-3 font-cyber text-4xl font-bold tracking-widest text-terminal-green md:text-5xl">
          DIVISION-36
        </h1>
        <p className="mt-5 max-w-2xl text-sm leading-7 text-muted-foreground">
          Division-36 is the lab Ziad Salah (Zierax) founded in 2026: independent research and
          engineering for mission-critical systems, security tooling and public benchmarks. The
          systems below are the ones in the public repository record.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href="https://github.com/Division-36"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 border border-terminal-green/40 px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] text-terminal-green transition-colors hover:bg-terminal-green hover:text-black"
          >
            GitHub organisation <ArrowUpRight size={12} />
          </a>
          <Link
            to="/portfolio"
            className="inline-flex items-center gap-1.5 border border-terminal-amber/40 px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] text-terminal-amber transition-colors hover:bg-terminal-amber hover:text-black"
          >
            Full dossier <ArrowUpRight size={12} />
          </Link>
        </div>

        <section className="mt-14" aria-labelledby="systems-heading">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <ShieldCheck size={16} className="text-terminal-green" />
            <h2 id="systems-heading" className="text-xs uppercase tracking-[0.22em] text-terminal-green">
              Systems
            </h2>
            <span className="ml-auto text-[10px] text-muted-foreground">{division36Systems.length} listed</span>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {division36Systems.map((system) => (
              <article key={system.name} className="group border border-border bg-card/30 p-5 transition-colors hover:border-terminal-green/40">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-cyber text-lg text-foreground">{system.name}</h3>
                  <span className="shrink-0 text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{system.owner}</span>
                </div>
                <p className="mt-1 text-[11px] text-terminal-amber">{system.metric}</p>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{system.summary}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {system.tags.map((tag) => (
                    <span key={tag} className="border border-border px-1.5 py-0.5 text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                      {tag}
                    </span>
                  ))}
                </div>
                {system.url && (
                  <a
                    href={system.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.16em] text-terminal-green hover:underline"
                  >
                    Repository <ArrowUpRight size={11} />
                  </a>
                )}
              </article>
            ))}
          </div>
        </section>

        <section className="mt-14" aria-labelledby="supporters-heading">
          <div className="border-b border-border pb-3">
            <h2 id="supporters-heading" className="text-xs uppercase tracking-[0.22em] text-terminal-green">
              Supported by
            </h2>
          </div>
          <ul className="mt-6 flex flex-wrap gap-3">
            {supporters.map((supporter) => (
              <li key={supporter.name}>
                <a
                  href={supporter.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-border bg-card/40 px-4 py-2.5 text-sm text-foreground transition-colors hover:border-terminal-green/50 hover:text-terminal-green"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-terminal-green" aria-hidden />
                  {supporter.name}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[11px] leading-5 text-muted-foreground">
            Support listings are announcements from the companies named; the site claims nothing
            about what each one provides. Marks are typographic: the repository holds no logo assets.
          </p>
        </section>
      </main>
    </div>
  );
};

export default Division36;
