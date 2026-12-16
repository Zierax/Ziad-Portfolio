import { Link } from "react-router-dom";
import { ArrowUpRight, Mic, Clipboard, Check } from "lucide-react";
import { useState } from "react";
import { pressKit, supporters, talks } from "@/data/siteExtras";

/**
 * /speaking
 *
 * The page a conference organiser or journalist actually needs: what has been
 * spoken, what is accepted, quotable bios, assets and contact. It exists
 * because "press" is a real backlink source only when there is something
 * worth linking to.
 */
const STATUS_STYLE = {
  delivered: "border-terminal-green/50 text-terminal-green",
  accepted: "border-terminal-amber/50 text-terminal-amber",
} as const;

const Copyable = ({ label, text }: { label: string; text: string }) => {
  const [copied, setCopied] = useState(false);
  return (
    <div className="border border-border bg-background/60 p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{label}</p>
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(text);
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1600);
            } catch {
              setCopied(false);
            }
          }}
          className="inline-flex items-center gap-1.5 border border-border px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:border-terminal-green hover:text-terminal-green focus-visible:outline focus-visible:outline-2 focus-visible:outline-terminal-green"
          aria-label={`Copy ${label}`}
        >
          {copied ? <Check size={11} /> : <Clipboard size={11} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <p className="mt-2 text-sm leading-6 text-foreground/85">{text}</p>
    </div>
  );
};

const Speaking = () => (
  <div className="min-h-screen bg-background">
    <div className="mx-auto max-w-4xl px-4 py-14 md:px-8 md:py-20">
      <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-terminal-amber">Speaking & press</p>
      <h1 className="mt-3 font-cyber text-4xl font-black uppercase leading-tight text-foreground md:text-6xl">
        Talks, bios, assets
      </h1>
      <p className="mt-5 max-w-[62ch] text-lg leading-relaxed text-muted-foreground">
        What has been delivered, what is accepted, and what an organiser needs
        to quote. Statuses use the exact word the evidence supports.
      </p>

      <section className="mt-12" aria-labelledby="talks">
        <h2 id="talks" className="flex items-center gap-2 font-cyber text-2xl text-foreground">
          <Mic size={18} className="text-terminal-amber" /> Talks
        </h2>
        <div className="mt-5 space-y-4">
          {talks.map((talk) => (
            <article key={talk.title} className="border border-border bg-card/40 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-terminal-amber">
                    {talk.venue} · {talk.when}
                  </p>
                  <h3 className="mt-2 font-cyber text-lg leading-snug text-foreground md:text-xl">{talk.title}</h3>
                </div>
                <span className={`shrink-0 border px-2 py-1 font-mono text-[10px] uppercase tracking-widest ${STATUS_STYLE[talk.status]}`}>
                  {talk.status}
                </span>
              </div>
              <p className="mt-3 max-w-[68ch] text-sm leading-6 text-muted-foreground">{talk.detail}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {talk.links.map((l) => (
                  <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 border border-border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-terminal-green hover:border-terminal-green focus-visible:outline focus-visible:outline-2 focus-visible:outline-terminal-green">
                    {l.label} <ArrowUpRight size={12} />
                  </a>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-14" aria-labelledby="press-kit">
        <h2 id="press-kit" className="font-cyber text-2xl text-foreground">Press kit</h2>
        <div className="mt-5 space-y-3">
          <Copyable label="Bio · one line" text={pressKit.short} />
          <Copyable label="Bio · paragraph" text={pressKit.medium} />
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="border border-border p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Assets</p>
            <ul className="mt-3 space-y-2">
              {pressKit.assets.map((a) => (
                <li key={a.url}>
                  <a href={a.url} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm text-foreground hover:text-terminal-green">
                    {a.label} <ArrowUpRight size={12} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="border border-border p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Contact</p>
            <ul className="mt-3 space-y-2">
              {pressKit.contact.map((c) => (
                <li key={c.url}>
                  <a href={c.url} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm text-foreground hover:text-terminal-green">
                    {c.label} <ArrowUpRight size={12} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="mt-6 border-l-2 border-terminal-amber/60 pl-4 text-sm leading-6 text-muted-foreground">
          {pressKit.availability}
        </p>

        <div className="mt-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Supported by</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {supporters.map((s) => (
              <li key={s.url}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 border border-border px-3 py-1.5 font-mono text-[11px] text-foreground transition-colors hover:border-terminal-green hover:text-terminal-green focus-visible:outline focus-visible:outline-2 focus-visible:outline-terminal-green"
                >
                  {s.name} <ArrowUpRight size={11} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="mt-12 flex flex-wrap gap-3">
        <Link to="/news" className="border border-border px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground hover:border-terminal-green hover:text-terminal-green">
          Full signal log
        </Link>
        <Link to="/portfolio" className="border border-border px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground hover:border-terminal-green hover:text-terminal-green">
          Public dossier
        </Link>
      </div>
    </div>
  </div>
);

export default Speaking;
