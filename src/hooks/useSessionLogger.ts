import { useEffect } from "react";

/**
 * Sends one session record to POST /api/log-session.
 *
 * This is the client half of the pipeline restored at the owner's request; the
 * retired endpoint had no caller left, so restoring the API alone would have
 * kept ZiadTraffic empty. Keep this deliberately small:
 *
 * - exactly one request per page load, guarded by a module-level flag so
 *   React StrictMode's double-mount cannot double-log;
 * - no fingerprinting, no canvas/WebRTC/font probing, no third-party calls;
 * - only the fields the server already validates and bounds;
 * - failures are silent to the visitor and never retried in a loop;
 * - uses keepalive so a navigating visitor still completes the POST.
 */
const SENT_KEY = "__ziad_session_logged__";

export function useSessionLogger(): void {
  useEffect(() => {
    const scope = window as typeof window & { [SENT_KEY]?: boolean };
    if (scope[SENT_KEY]) return;
    scope[SENT_KEY] = true;

    const started = Date.now();
    const send = () => {
      const payload = {
        geo: "Unknown",
        referrer: document.referrer || "Direct",
        duration: Math.max(0, Math.round((Date.now() - started) / 1000)),
        isTarget: false,
        page: window.location.pathname.slice(0, 120) || "/",
      };
      try {
        void fetch("/api/log-session", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(payload),
          keepalive: true,
          credentials: "omit",
          cache: "no-store",
        }).catch(() => undefined);
      } catch {
        // Logging must never break the page.
      }
    };

    // Defer so page load is not blocked and the recorded duration is nonzero.
    const timer = window.setTimeout(send, 1500);
    return () => window.clearTimeout(timer);
  }, []);
}
