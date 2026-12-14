import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { canonicalFor, metaFor, OG_IMAGE } from "./routeMeta";

/**
 * Per-route document metadata for the SPA, mirrored from routeMeta.ts so the
 * build-time prerender and the client can never disagree.
 */
function setMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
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

/**
 * SPA route changes do not reload the document, so a screen reader user gets
 * no announcement that the page changed. This writes the new title into a
 * polite live region. Skipped on first load, where the title is already read.
 */
function announceRoute(title: string) {
  let el = document.getElementById("route-announcer");
  if (!el) {
    el = document.createElement("div");
    el.id = "route-announcer";
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    el.setAttribute("aria-atomic", "true");
    el.style.cssText =
      "position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap";
    document.body.appendChild(el);
  }
  el.textContent = title;
}

export function RouteMeta() {
  const { pathname } = useLocation();
  const first = useRef(true);

  useEffect(() => {
    const meta = metaFor(pathname);
    const url = canonicalFor(pathname);
    const image = meta.image ?? OG_IMAGE;
    document.title = meta.title;
    setMeta("name", "description", meta.description);
    setMeta("property", "og:title", meta.title);
    setMeta("property", "og:description", meta.description);
    setMeta("property", "og:url", url);
    setMeta("property", "og:type", "website");
    setMeta("property", "og:site_name", "Ziad Salah — Public Research Dossier");
    setMeta("property", "og:image", image);
    setMeta("property", "og:image:width", "1200");
    setMeta("property", "og:image:height", "630");
    setMeta("property", "og:image:alt", `${meta.title} — Ziad Salah (Zierax)`);
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", meta.title);
    setMeta("name", "twitter:description", meta.description);
    setMeta("name", "twitter:image", image);
    setMeta("name", "twitter:site", "@Zierax_x");
    setCanonical(url);

    if (first.current) first.current = false;
    else announceRoute(meta.title);
  }, [pathname]);

  return null;
}
