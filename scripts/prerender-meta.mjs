/**
 * Post-build prerender of route heads.
 *
 * The site is an SPA, so every route served the same index.html shell: a
 * crawler that does not execute JavaScript saw the homepage title, the
 * homepage description and no body text for /portfolio, /academic, every
 * engineering note. Google renders JS; most social and AI crawlers do not.
 *
 * This writes dist/<route>.html for each route with:
 *   - that route's title, description, canonical, OG and Twitter tags
 *   - WebPage + BreadcrumbList JSON-LD
 *   - a <noscript> summary that matches the visible page (progressive
 *     enhancement, not cloaking)
 *
 * vercel.json sets cleanUrls, so /portfolio serves portfolio.html, and the
 * SPA rewrite only catches paths with no static document.
 *
 * The metadata comes from src/seo/routeMeta.ts itself, bundled here, so there
 * is exactly one source of truth.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { buildSync } from "esbuild";

const require = createRequire(import.meta.url);
const DIST = "dist";
// Outside the repo on purpose: a temp bundle must never be staged or shipped.
const TMP = join(tmpdir(), "ziad-prerender");

mkdirSync(TMP, { recursive: true });
buildSync({
  entryPoints: ["src/seo/routeMeta.ts"],
  bundle: true,
  platform: "node",
  format: "cjs",
  outfile: `${TMP}/routeMeta.cjs`,
  alias: { "@": "./src" },
  logLevel: "error",
});
const { metaFor, canonicalFor, staticRoutes, NOT_FOUND_META, SITE, OG_IMAGE, getNote } = require(join(TMP, "routeMeta.cjs"));
buildSync({
  entryPoints: ["src/data/news.ts"],
  bundle: true, platform: "node", format: "cjs",
  outfile: `${TMP}/news.cjs`, alias: { "@": "./src" }, logLevel: "error",
});
const { sortedNews } = require(join(TMP, "news.cjs"));

const template = readFileSync(join(DIST, "index.html"), "utf8");

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function setTag(html, re, replacement) {
  if (!re.test(html)) throw new Error(`template missing expected tag: ${re}`);
  return html.replace(re, replacement);
}

function buildPage(route, opts = {}) {
  const meta = opts.meta ?? metaFor(route);
  const url = canonicalFor(route);
  const image = meta.image ?? OG_IMAGE;
  let html = template;

  // The static head describes the homepage, including a ProfilePage node.
  // That is correct on "/" and wrong everywhere else, so it is dropped from
  // the inherited graph on other routes rather than left to mislead.
  if (route !== "/") {
    html = html.replace(/(<script type="application\/ld\+json">\s*)([\s\S]*?)(\s*<\/script>)/, (all, open, body, close) => {
      const data = JSON.parse(body);
      data["@graph"] = data["@graph"].filter((node) => node["@type"] !== "ProfilePage");
      return open + JSON.stringify(data, null, 2) + close;
    });
  }

  html = setTag(html, /<title>[\s\S]*?<\/title>/, `<title>${esc(meta.title)}</title>`);
  html = setTag(html, /<meta name="description"[\s\S]*?\/>/, `<meta name="description" content="${esc(meta.description)}" />`);
  // A noindex document must not advertise a canonical, and an internal
  // placeholder path must never reach production.
  html = opts.omitCanonical
    ? html.replace(/\s*<link rel="canonical"[^>]*>/, "")
    : setTag(html, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`);
  html = setTag(html, /<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${esc(meta.title)}" />`);
  html = setTag(html, /<meta property="og:description"[\s\S]*?\/>/, `<meta property="og:description" content="${esc(meta.description)}" />`);
  html = setTag(html, /<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`);
  html = setTag(html, /<meta property="og:image" content="[^"]*" \/>/, `<meta property="og:image" content="${image}" />`);
  html = setTag(html, /<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${esc(meta.title)}" />`);
  html = setTag(html, /<meta name="twitter:description"[\s\S]*?\/>/, `<meta name="twitter:description" content="${esc(meta.description)}" />`);
  html = setTag(html, /<meta name="twitter:image" content="[^"]*" \/>/, `<meta name="twitter:image" content="${image}" />`);

  if (opts.note) {
    html = setTag(html, /<meta property="og:type" content="[^"]*" \/>/, '<meta property="og:type" content="article" />');
    html = html.replace(
      "</head>",
      `  <meta property="article:published_time" content="${opts.note.date}" />\n` +
      `  <meta property="article:author" content="Ziad Salah" />\n` +
      `  <meta property="article:section" content="${esc(opts.note.tags[0] || "Engineering")}" />\n</head>`
    );
  }

  const crumbs = route.split("/").filter(Boolean);
  const jsonld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": opts.collection ? "CollectionPage" : "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: meta.title,
        description: meta.description,
        isPartOf: { "@id": `${SITE}/#website` },
        about: { "@id": `${SITE}/#person` },
        inLanguage: "en",
        ...(opts.collection
          ? { hasPart: staticRoutes().filter((r) => r.startsWith(route + "/")).map((r) => ({ "@type": "TechArticle", "@id": `${SITE}${r}#article`, url: `${SITE}${r}`, headline: getNote(r.slice(route.length + 1))?.title })) }
          : {}),
      },
      ...(opts.note
        ? [{
            "@type": "TechArticle",
            "@id": `${url}#article`,
            headline: opts.note.title,
            description: opts.note.summary,
            author: { "@id": `${SITE}/#person` },
            publisher: { "@id": `${SITE}/#person` },
            datePublished: opts.note.date,
            dateModified: opts.note.date,
            keywords: opts.note.tags.join(", "),
            mainEntityOfPage: { "@id": `${url}#webpage` },
            inLanguage: "en",
          }]
        : []),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
          ...crumbs.map((seg, i) => ({
            "@type": "ListItem",
            position: i + 2,
            name: seg.replace(/-/g, " "),
            item: `${SITE}/${crumbs.slice(0, i + 1).join("/")}`,
          })),
        ],
      },
    ],
  };
  if (!opts.omitJsonLd) {
    html = html.replace(
      "</head>",
      `  <script type="application/ld+json">\n${JSON.stringify(jsonld, null, 2)}\n  </script>\n</head>`
    );
  }

  // Matching no-JS summary: same subject as the rendered page, never a
  // different offer to the crawler.
  html = html.replace(
    /<body([^>]*)>/,
    `<body$1>\n    <noscript>\n      <div style="max-width:60ch;margin:4rem auto;padding:0 1.25rem;font-family:monospace;color:#e4d3b4;background:#060a07">\n        <p style="color:#fab742">${esc(meta.title)}</p>\n        <p>${esc(meta.fallback)}</p>\n        <p><a style="color:#a855f7" href="${SITE}/portfolio">/portfolio</a> · <a style="color:#a855f7" href="${SITE}/academic">/academic</a> · <a style="color:#a855f7" href="${SITE}/engineering">/engineering</a></p>\n      </div>\n    </noscript>`
  );

  return { html, url, title: meta.title };
}

let written = 0;
for (const route of staticRoutes()) {
  const note = route.startsWith("/engineering/") ? getNote(route.slice("/engineering/".length)) : undefined;
  const { html, title } = buildPage(route, { note, collection: route === "/engineering" });
  const out = join(DIST, `${route.replace(/^\//, "")}.html`);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
  written += 1;
  console.log(`  prerendered ${route.padEnd(34)} ${title.slice(0, 48)}`);
}
// A real 404 document: Vercel serves dist/404.html with HTTP 404 for any path
// with no static file, so an unknown URL is no longer a soft 200.
{
  const { html } = buildPage("/__not_found__", {
    meta: NOT_FOUND_META,
    omitCanonical: true,
    omitJsonLd: true,
  });
  const noindex = html.replace("</head>", `  <meta name="robots" content="noindex, follow" />\n</head>`);
  writeFileSync(join(DIST, "404.html"), noindex);
  console.log("  prerendered 404.html                     (HTTP 404, noindex)");
}
// RSS for the engineering notes: a discovery surface that costs nothing and
// gives aggregators a stable URL to poll.
{
  const items = staticRoutes()
    .filter((r) => r.startsWith("/engineering/"))
    .map((r) => {
      const note = getNote(r.slice("/engineering/".length));
      const url = canonicalFor(r);
      return `    <item>
      <title>${esc(note.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${esc(note.summary)}</description>
      <category>${esc(note.tags.join(", "))}</category>
    </item>`;
    })
    .join("\n");
  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Engineering notes — Ziad Salah (Zierax)</title>
    <link>${SITE}/engineering</link>
    <description>Technical notes on sandboxes, embedded detection, disclosure and verification.</description>
    <language>en</language>
${items}
  </channel>
</rss>
`;
  writeFileSync(join(DIST, "feed.xml"), feed);
  console.log("  generated  feed.xml                     (engineering notes)");
}
// News feed. Dates are deliberately NOT emitted as pubDate: several entries
// only have a year, and padding them to a fake RFC-822 date would be a lie.
{
  const items = sortedNews.map((item) => `    <item>
      <title>${esc(item.title)}</title>
      <link>${item.link?.startsWith("http") ? item.link : `${SITE}/news`}</link>
      <guid isPermaLink="false">${esc(`${SITE}/news#${item.id}`)}</guid>
      <description>${esc(`${item.when} · ${item.kind} · ${item.body}`)}</description>
    </item>`).join("\n");
  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Signal log — Ziad Salah (Zierax)</title>
    <link>${SITE}/news</link>
    <description>Dated record of talks, accepted papers, awards, releases and coverage.</description>
    <language>en</language>
${items}
  </channel>
</rss>
`;
  mkdirSync(join(DIST, "news"), { recursive: true });
  writeFileSync(join(DIST, "news/feed.xml"), feed);
  console.log("  generated  news/feed.xml               (signal log)");
}
// Keep the sitemap in step with the routes that actually exist. It is edited
// by hand and by the weekly snapshot bot, so it is completed rather than
// regenerated: anything already listed keeps its lastmod and priority.
{
  const sitemapPath = join(DIST, "sitemap.xml");
  let xml = readFileSync(sitemapPath, "utf8");
  const today = new Date().toISOString().slice(0, 10);
  const missing = staticRoutes().filter((r) => !xml.includes(`<loc>${SITE}${r}</loc>`));
  if (missing.length) {
    const entries = missing
      .map((r) => `  <url>\n    <loc>${SITE}${r}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>\n`)
      .join("");
    xml = xml.replace("</urlset>", `${entries}</urlset>`);
    writeFileSync(sitemapPath, xml);
  }
  console.log(`  sitemap   ${missing.length} route(s) added, ${(xml.match(/<loc>/g) || []).length} total`);
}

console.log(`prerendered ${written} route head(s)`);
