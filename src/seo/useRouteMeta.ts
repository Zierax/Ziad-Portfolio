import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { getNote } from "@/data/engineeringNotes";

/**
 * Per-route document metadata for the SPA.
 *
 * Sets title, meta description, canonical, and OG URL/tags on client-side
 * navigation. Note the honest limitation: social crawlers that do not
 * execute JavaScript only ever see index.html's static head — which is why
 * the static head carries the full homepage payload and this hook mirrors
 * it per route for crawlers that do render JS.
 */
const SITE = "https://ziad-portfolio-six.vercel.app";

interface RouteMeta {
  title: string;
  description: string;
  image?: string;
}

const DEFAULT_META: RouteMeta = {
  title: "Ziad Salah (Zierax) — Mission-Critical Systems Engineer",
  description:
    "Ziad Salah (Zierax): mission-critical systems engineer, Division-36 founder, CanSecWest 2026 AI in Defense speaker. Verified research, public benchmarks and peer-reviewed work.",
};

const ROUTE_META: Record<string, RouteMeta> = {
  "/": DEFAULT_META,
  "/portfolio": {
    title: "Public Research Dossier — Ziad Salah (Zierax)",
    description:
      "Verified public research dossier: the CanSecWest 2026 AI in Defense talk, accepted papers, hosted acceptance proofs, independent coverage, ranked systems work including Z-Jail, Planck-99 and Grafana-Final-Scanner.",
  },
  "/academic": {
    title: "Academic Research — Ziad Salah (Zierax)",
    description:
      "Peer-facing research record: metacognitive AI audit, neural music perception, deterministic reasoning engines, and review status.",
  },
  "/engineering": {
    title: "Engineering Notes — Ziad Salah (Zierax)",
    description:
      "Long-form technical notes on sandboxes, embedded detection, two-tier disclosure and evidence-driven verification, grounded in public repository documentation.",
  },
  "/challenge": {
    title: "Capture The Flag — Ziad Salah (Zierax)",
    description: "Interactive CTF challenge on the portfolio — authorized testing only, scoped to this page.",
  },
  "/privacy": {
    title: "Privacy Policy — Ziad Salah (Zierax)",
    description:
      "How this portfolio handles data: one session record per visit in a private repository, no cookies, no analytics and no browser fingerprinting.",
  },
  "/boot": {
    title: "Ziad Salah (Zierax) — Security Researcher",
    description: DEFAULT_META.description,
  },
};

function setMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setTwitterCard(meta: RouteMeta) {
  setMeta("name", "twitter:card", "summary_large_image");
  setMeta("name", "twitter:title", meta.title);
  setMeta("name", "twitter:description", meta.description);
  setMeta("name", "twitter:image", meta.image ?? "https://github.com/Zierax.png");
  setMeta("name", "twitter:site", "@Zierax_x");
}

function setCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

export function RouteMeta() {
  const { pathname } = useLocation();

  useEffect(() => {
    // Detail routes are resolved from data, so a note always gets its own
    // title and description instead of inheriting the homepage's.
    const note = pathname.startsWith("/engineering/") ? getNote(pathname.slice("/engineering/".length)) : undefined;
    const meta = note
      ? { title: `${note.title} — Ziad Salah (Zierax)`, description: note.summary }
      : ROUTE_META[pathname] ?? DEFAULT_META;
    const url = pathname === "/" ? `${SITE}/` : `${SITE}${pathname}`;
    document.title = meta.title;
    setMeta("name", "description", meta.description);
    setMeta("property", "og:title", meta.title);
    setMeta("property", "og:description", meta.description);
    setMeta("property", "og:url", url);
    setMeta("property", "og:type", "website");
    setMeta("property", "og:site_name", "Ziad Salah — Public Research Dossier");
    setMeta("property", "og:image", meta.image ?? "https://github.com/Zierax.png");
    setMeta("property", "og:image:alt", `${meta.title} — Ziad Salah (Zierax)`);
    setTwitterCard(meta);
    setCanonical(url);
  }, [pathname]);

  return null;
}
