import { useEffect } from "react";

/**
 * Sends one session record to POST /api/log-session.
 *
 * Scope, deliberately chosen rather than maximal:
 *
 * - Rich but honest context: page, referrer, real time-on-page, viewport and
 *   screen size, pixel ratio, languages, timezone, colour scheme, reduced
 *   motion, touch, CPU/memory class, connection type.
 * - NO fingerprinting: no canvas/audio hashes, no WebRTC local-IP probing, no
 *   font enumeration, no third-party calls. Those are unreliable *and* a
 *   visitor trap, and this portfolio is the thing that must not be one.
 * - Exactly one record per page load. Flushed on pagehide/visibility-hidden so
 *   `duration` is the real time on page, with an 8 s fallback so a record is
 *   never lost if the tab is simply left open.
 * - StrictMode-safe: setup runs once at module scope, not per effect.
 * - Failures are silent to the visitor and never retried in a loop.
 */

let started = false;

function num(value: unknown, max: number): number | undefined {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.min(max, Math.round(n)) : undefined;
}

function collectDevice(): Record<string, unknown> {
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { effectiveType?: string; saveData?: boolean };
    hardwareConcurrency?: number;
  };
  const device: Record<string, unknown> = {
    viewport: { w: num(window.innerWidth, 100_000), h: num(window.innerHeight, 100_000) },
    screen: { w: num(window.screen?.width, 100_000), h: num(window.screen?.height, 100_000) },
    devicePixelRatio: num(window.devicePixelRatio, 20),
    languages: (nav.languages || [nav.language]).filter(Boolean).slice(0, 4),
    timezone: (() => {
      try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return undefined; }
    })(),
    colorScheme: window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light",
    reducedMotion: Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches),
    touch: (nav.maxTouchPoints || 0) > 0,
    hardwareConcurrency: num(nav.hardwareConcurrency, 512),
    deviceMemory: num(nav.deviceMemory, 1024),
  };
  const connection = nav.connection;
  if (connection) {
    device.connection = connection.effectiveType;
    device.saveData = Boolean(connection.saveData);
  }
  return device;
}

function start(): void {
  if (typeof window === "undefined" || started) return;
  started = true;

  const startedAt = Date.now();
  let sent = false;

  const flush = (reason: string) => {
    if (sent) return;
    sent = true;

    const payload = {
      geo: "Unknown", // server derives location from the trusted proxy headers
      referrer: document.referrer || "Direct",
      duration: Math.max(0, Math.round((Date.now() - startedAt) / 1000)),
      isTarget: false,
      page: window.location.pathname.slice(0, 120) || "/",
      flushReason: reason,
      visibility: document.visibilityState,
      device: collectDevice(),
    };

    const body = JSON.stringify(payload);
    try {
      // sendBeacon survives unload; fall back to a keepalive fetch.
      const beacon = navigator.sendBeacon?.(
        "/api/log-session",
        new Blob([body], { type: "application/json" })
      );
      if (!beacon) {
        void fetch("/api/log-session", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body,
          keepalive: true,
          credentials: "omit",
          cache: "no-store",
        }).catch(() => undefined);
      }
    } catch {
      // Logging must never break the page.
    }
  };

  window.addEventListener("pagehide", () => flush("pagehide"));
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flush("hidden");
  });
  // Guarantee a record even if the visitor never leaves the tab.
  window.setTimeout(() => flush("timeout"), 8000);
}

export function useSessionLogger(): void {
  useEffect(() => {
    start();
  }, []);
}
