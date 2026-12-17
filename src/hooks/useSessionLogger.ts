import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Sends one session record to POST /api/log-session.
 *
 * Scope, deliberately chosen rather than maximal:
 *
 * - Rich but honest context: entry/exit path, in-site route-change count,
 *   referrer, active time-on-page, wall-clock time, viewport and screen size,
 *   pixel ratio, languages, timezone, colour scheme, reduced motion, touch,
 *   CPU/memory class, connection type.
 * - NO fingerprinting: no canvas/audio hashes, no WebRTC local-IP probing, no
 *   font enumeration, no third-party calls. Those are unreliable *and* a
 *   visitor trap, and this portfolio is the thing that must not be one.
 * - Exactly one record per page load, sent on `pagehide` — i.e. when the
 *   visitor actually leaves. There is deliberately NO timed fallback: an
 *   earlier version flushed after 8 s, which stamped almost every record
 *   with a duration of exactly 8 s and then suppressed the real exit flush.
 * - `duration` is *active* time: the clock pauses while the tab is hidden
 *   (visibilitychange/freeze) and resumes when it is visible again, so a
 *   tab left open in the background does not inflate the figure. Switching
 *   tabs no longer finalizes the record early either.
 * - Back/forward cache: entering the cache fires a persisted `pagehide`.
 *   That still flushes (it may be the last chance — a same-site navigation
 *   otherwise loses the record), and if the page is then restored it
 *   continues as a new numbered segment with its own final record.
 * - StrictMode-safe: setup runs once at module scope, not per effect.
 *   Must be called from a component inside <BrowserRouter> (it reads the
 *   current route to attribute in-site navigations).
 * - Failures are silent to the visitor and never retried in a loop.
 */

interface Visit {
  startedAt: number;
  entryPath: string;
  currentPath: string;
  routeChanges: number;
  /** Milliseconds spent visible, banked whenever the page hides. */
  activeMs: number;
  /** Timestamp the current visible stretch began, or null while hidden. */
  visibleSince: number | null;
  sent: boolean;
  /** 1 for a normal load; increments when a flushed page is bfcache-restored. */
  segment: number;
}

let started = false;
let visit: Visit | null = null;

function cleanPath(pathname: string): string {
  return pathname.slice(0, 120) || "/";
}

/** Record an in-site navigation (called from the route effect below). */
function noteRoute(pathname: string): void {
  if (!visit || visit.sent) return;
  const path = cleanPath(pathname);
  if (path !== visit.currentPath) {
    visit.currentPath = path;
    visit.routeChanges += 1;
  }
}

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

  const now = Date.now();
  const entryPath = cleanPath(window.location.pathname);
  visit = {
    startedAt: now,
    entryPath,
    currentPath: entryPath,
    routeChanges: 0,
    activeMs: 0,
    visibleSince: document.visibilityState === "visible" ? now : null,
    sent: false,
    segment: 1,
  };

  const bankActive = () => {
    if (!visit || visit.visibleSince === null) return;
    visit.activeMs += Math.max(0, Date.now() - visit.visibleSince);
    visit.visibleSince = null;
  };

  const resumeActive = () => {
    if (!visit || visit.sent || visit.visibleSince !== null) return;
    if (document.visibilityState === "visible") visit.visibleSince = Date.now();
  };

  const activeMs = () =>
    visit
      ? visit.activeMs + (visit.visibleSince === null ? 0 : Math.max(0, Date.now() - visit.visibleSince))
      : 0;

  const flush = (reason: string) => {
    if (!visit || visit.sent) return;
    visit.sent = true;

    const at = Date.now();
    const activeSeconds = Math.round(activeMs() / 1000);
    const wallSeconds = Math.max(0, Math.round((at - visit.startedAt) / 1000));

    const payload = {
      geo: "Unknown", // server derives location from the trusted proxy headers
      referrer: document.referrer || "Direct",
      // Legacy field: active (visible) seconds on page. See wallDuration for
      // the full wall-clock span including time spent in a hidden tab.
      duration: activeSeconds,
      wallDuration: wallSeconds,
      hiddenDuration: Math.max(0, wallSeconds - activeSeconds),
      isTarget: false,
      page: visit.currentPath,
      entryPage: visit.entryPath,
      routeChanges: visit.routeChanges,
      segment: visit.segment,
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

  // Leaving the page is the only flush trigger. A persisted pagehide
  // (entry to the back/forward cache) flushes too: it may be the last
  // chance to record this segment, and same-site navigations otherwise
  // lose it silently.
  window.addEventListener("pagehide", () => flush("pagehide"));
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted || !visit) return;
    if (visit.sent) {
      // Restored after its segment was flushed on bfcache entry: start a
      // fresh, numbered segment rather than losing the resumed time.
      const at = Date.now();
      visit.startedAt = at;
      visit.entryPath = visit.currentPath;
      visit.routeChanges = 0;
      visit.activeMs = 0;
      visit.visibleSince = document.visibilityState === "visible" ? at : null;
      visit.sent = false;
      visit.segment += 1;
    } else {
      resumeActive();
    }
  });

  // Tab switches and freezes only pause/resume the active-time clock.
  // They must never send the record: returning to the tab is not a new visit,
  // and finalizing on hide is what truncated real sessions to a few seconds.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      bankActive();
    } else {
      resumeActive();
    }
  });
  document.addEventListener("freeze", bankActive);
  document.addEventListener("resume", resumeActive);
}

export function useSessionLogger(): void {
  const { pathname } = useLocation();
  useEffect(() => {
    start();
    noteRoute(pathname);
  }, [pathname]);
}
