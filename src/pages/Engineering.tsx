import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { SITE } from "@/seo/routeMeta";
import { ArrowLeft, ArrowUpRight, Check, Clipboard, Clock } from "lucide-react";
import { engineeringNotes, getNote } from "@/data/engineeringNotes";

/**
 * /engineering and /engineering/:slug
 *
 * One component, two modes. The list is the index a crawler and a reader both
 * land on; the article is the long-form content that gives the site enough
 * textual depth to be worth linking to.
 */
/** Citation block with copy-to-clipboard, so the note is easy to cite. */
const CiteBlock = ({ bibtex, permalink }: { bibtex: string; permalink: string }) => {
  const [copied, setCopied] = useState(false);
  return (
    <div className="mt-8 border border-border bg-background/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Cite this note</p>
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(bibtex);
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1600);
            } catch {
              setCopied(false);
            }
          }}
          className="inline-flex items-center gap-1.5 border border-border px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:border-terminal-green hover:text-terminal-green focus-visible:outline focus-visible:outline-2 focus-visible:outline-terminal-green"
          aria-label="Copy BibTeX"
        >
          {copied ? <Check size={11} /> : <Clipboard size={11} />}
          {copied ? "Copied" : "BibTeX"}
        </button>
      </div>
      <pre className="mt-3 overflow-x-auto font-mono text-[11px] leading-5 text-foreground/75">{bibtex}</pre>
      <p className="mt-3 font-mono text-[10px] text-muted-foreground">
        Permalink: <a href={permalink} className="text-terminal-green hover:underline">{permalink}</a>
      </p>
    </div>
  );
};

const Engineering = () => {
  const { slug } = useParams();
  const note = slug ? getNote(slug) : undefined;

  if (slug && !note) {
    return (
      <div className="min-h-screen bg-background px-4 py-20">
        <div className="mx-auto max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[0.24em] text-terminal-amber">404 / note not found</p>
          <p className="mt-4 text-muted-foreground">
            No engineering note at <span className="font-mono">/engineering/{slug}</span>.
          </p>
          <Link to="/engineering" className="mt-8 inline-flex items-center gap-2 border border-terminal-green/50 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-terminal-green hover:bg-terminal-green hover:text-black">
            <ArrowLeft size={13} /> All notes
          </Link>
        </div>
      </div>
    );
  }

  if (note) {
    const sectionId = (heading: string) =>
      heading.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    const permalink = `${SITE}/engineering/${note.slug}`;
    const year = (note.date.match(/\d{4}/) || ["2026"])[0];
    const bibtex = `@misc{zyo_${note.slug.replace(/-/g, "_")},
  author = {Salah, Ziad},
  title  = {${note.title}},
  year   = {${year}},
  note   = {Engineering note, Ziad Salah (Zierax)},
  url    = {${permalink}}
}`;
    // Link notes that share a tag. Real topical adjacency, not a random list.
    const related = engineeringNotes
      .filter((other) => other.slug !== note.slug && other.tags.some((tag) => note.tags.includes(tag)))
      .slice(0, 3);
    return (
      <div className="min-h-screen bg-background">
        <article className="mx-auto max-w-3xl px-4 py-14 md:px-8 md:py-20">
          {/* Visible breadcrumb. It mirrors the BreadcrumbList emitted in the
              prerendered JSON-LD, which is what search engines expect: the
              markup should describe a trail the visitor can actually see. */}
          <nav aria-label="Breadcrumb" className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            <ol className="flex flex-wrap items-center gap-2">
              <li><Link to="/" className="hover:text-terminal-green">Home</Link></li>
              <li aria-hidden>/</li>
              <li><Link to="/engineering" className="hover:text-terminal-green">Engineering</Link></li>
              <li aria-hidden>/</li>
              <li aria-current="page" className="text-terminal-amber">{note.slug}</li>
            </ol>
          </nav>

          <header className="mt-8 border-b border-border pb-8">
            <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-terminal-amber">
              <span>{note.date}</span>
              <span aria-hidden>·</span>
              <span className="inline-flex items-center gap-1"><Clock size={11} /> {note.readingMinutes} min</span>
            </div>
            <h1 className="mt-4 font-cyber text-3xl font-black leading-tight text-foreground md:text-5xl">{note.title}</h1>
            <p className="mt-5 max-w-[68ch] text-lg leading-relaxed text-muted-foreground">{note.summary}</p>
            {note.disclaimer && (
              <p className="mt-6 border-l-2 border-terminal-amber/60 pl-4 font-mono text-[11px] uppercase tracking-[0.14em] text-terminal-amber">
                {note.disclaimer}
              </p>
            )}
          </header>

          {note.sections.length > 1 && (
            <nav aria-label="On this page" className="mt-8 border border-border bg-card/30 p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">On this page</p>
              <ol className="mt-3 space-y-1.5">
                {note.sections.map((s, i) => (
                  <li key={s.heading} className="flex gap-2 text-sm">
                    <span className="font-mono text-terminal-amber" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
                    <a href={`#${sectionId(s.heading)}`} className="text-foreground/85 hover:text-terminal-green hover:underline">{s.heading}</a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <div className="mt-10 space-y-10">
            {note.sections.map((section) => (
              <section key={section.heading} id={sectionId(section.heading)} className="scroll-mt-24">
                <h2 className="group font-cyber text-xl text-foreground md:text-2xl">
                  {section.heading}
                  <a
                    href={`#${sectionId(section.heading)}`}
                    aria-label={`Link to ${section.heading}`}
                    className="ml-2 text-terminal-amber/0 transition-colors group-hover:text-terminal-amber/70 focus-visible:text-terminal-amber"
                  >#</a>
                </h2>
                <div className="mt-4 space-y-4">
                  {section.paragraphs.map((para) => (
                    <p key={para} className="max-w-[68ch] text-base leading-8 text-muted-foreground">{para}</p>
                  ))}
                  {section.code && (
                    <pre className="overflow-x-auto border border-border bg-card/60 p-4 font-mono text-xs leading-6 text-terminal-green">{section.code}</pre>
                  )}
                </div>
              </section>
            ))}
          </div>

          <footer className="mt-14 border-t border-border pt-8">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Filed under</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {note.tags.map((tag) => (
                <span key={tag} className="border border-border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{tag}</span>
              ))}
            </div>

            <CiteBlock bibtex={bibtex} permalink={permalink} />

            {related.length > 0 && (
              <div className="mt-8">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Related notes</p>
                <ul className="mt-3 space-y-2">
                  {related.map((r) => (
                    <li key={r.slug}>
                      <Link to={`/engineering/${r.slug}`} className="group inline-flex items-baseline gap-2 text-sm text-foreground hover:text-terminal-green">
                        <span className="text-terminal-amber" aria-hidden>›</span>
                        {r.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </footer>
        </article>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-[1100px] px-4 py-14 md:px-8 md:py-20">
        <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-terminal-amber">Engineering notes</p>
        <h1 className="mt-3 font-cyber text-4xl font-black uppercase leading-tight text-foreground md:text-6xl">
          What the code actually does
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          Long-form notes on the systems here: what problem each one solves, what it
          costs, and which numbers are honest. Benchmark figures are labelled
          self-measured wherever they are not third-party results.
        </p>

        <div className="mt-12 grid gap-4">
          {engineeringNotes.map((entry) => (
            <Link
              key={entry.slug}
              to={`/engineering/${entry.slug}`}
              className="group border border-border bg-card/40 p-6 transition-colors hover:border-terminal-green/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-terminal-green"
            >
              <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                <span className="text-terminal-amber">{entry.date}</span>
                <span aria-hidden>·</span>
                <span className="inline-flex items-center gap-1"><Clock size={11} /> {entry.readingMinutes} min</span>
              </div>
              <h2 className="mt-3 flex items-start justify-between gap-4 font-cyber text-xl text-foreground md:text-2xl">
                {entry.title}
                <ArrowUpRight size={18} className="mt-1 shrink-0 text-muted-foreground transition-colors group-hover:text-terminal-green" />
              </h2>
              <p className="mt-3 max-w-[68ch] text-sm leading-6 text-muted-foreground">{entry.summary}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {entry.tags.map((tag) => (
                  <span key={tag} className="border border-border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">{tag}</span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Engineering;
