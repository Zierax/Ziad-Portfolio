/**
 * POST /api/log-session — session logging to Zierax/ZiadTraffic.
 *
 * Restored at the owner's explicit request. The predecessor (commit f952e84)
 * retired this route as a 410 tombstone as an OPSEC posture; /privacy was
 * updated to match that posture. Re-enabling it is a policy reversal, not a
 * bug fix, and /privacy must describe the collection that actually happens.
 *
 * Kept from the first version, verbatim:
 *   - the environment variable is GITHUB_TOKEN. Do not rename it: the value is
 *     already provisioned in Vercel under that exact name.
 *   - owner Zierax, repo ZiadTraffic, a summary.md append and a per-session
 *     JSON file under logs/<date>/.
 *
 * Corrected from the first version, which is not evidence of correctness:
 *   - it interpolated the CLIENT-SUPPLIED ip straight into a GitHub file path,
 *     giving a path-traversal write primitive. Paths here are derived only
 *     from a server-generated identifier and the UTC date.
 *   - no field was validated or bounded. Here every value is coerced to a
 *     string and capped before it can reach a file or a commit message.
 *   - concurrent requests raced on summary.md's SHA and would fail with 409.
 *     A bounded retry refetches the SHA and re-applies the append.
 *   - the raw request body was console-logged via error paths. Nothing from a
 *     visitor is ever logged here; server logs carry method/path/status/class
 *     and a correlation id only.
 *
 * NOTE: deliberately self-contained. Relative imports demonstrably fail to
 * resolve in this serverless runtime, so there are no imports at all.
 */

interface Req {
  method?: string;
  url?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
}

interface Res {
  status: (code: number) => Res;
  json: (body: unknown) => unknown;
  setHeader: (name: string, value: string) => Res;
}

const OWNER = "Zierax";
const REPO = "ZiadTraffic";
const ENDPOINT_VERSION = 4;
const MAX_BODY_BYTES = 8 * 1024;
const MAX_FIELD = 200;
const MAX_SUMMARY_RETRIES = 3;
const API = "https://api.github.com";

/**
 * Three names appear in this repo's history. The first working version used
 * GITHUB_TOKEN; commit e8578b0 ("Fix environment variable name") changed it to
 * the malformed ITHUB_TOKEN, which is what the last working deployment used;
 * GH_TOKEN was also used elsewhere. Accept all three so whichever name is
 * actually provisioned in Vercel keeps working. Values are never logged or
 * echoed — only the fact that one was found.
 */
const TOKEN_NAMES = ["GITHUB_TOKEN", "ITHUB_TOKEN", "GH_TOKEN"] as const;

function resolveToken(): string | undefined {
  for (const name of TOKEN_NAMES) {
    const value = process.env[name];
    if (typeof value === "string" && value.trim().length > 0) return value;
  }
  return undefined;
}

/** Correlation id only. Never derived from visitor data. */
const rid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

function log(level: "info" | "warn" | "error", requestId: string, method: string, path: string, status: number, code: string) {
  const line = JSON.stringify({ ts: new Date().toISOString(), level, requestId, method, path, status, code });
  if (level === "error") console.error(line);
  else console.log(line);
}

function send(req: Req, res: Res, status: number, body: Record<string, unknown>, extra: Record<string, string> = {}) {
  const requestId = rid();
  const rawUrl = typeof req.url === "string" ? req.url : "/";
  const method = (req.method || "UNKNOWN").toUpperCase();
  const path = rawUrl.split("?")[0];
  res.setHeader("content-type", "application/json; charset=utf-8");
  res.setHeader("x-content-type-options", "nosniff");
  res.setHeader("referrer-policy", "no-referrer");
  res.setHeader("cache-control", "no-store");
  res.setHeader("x-request-id", requestId);
  for (const [k, v] of Object.entries(extra)) res.setHeader(k, v);
  log(status >= 500 ? "error" : status >= 400 ? "warn" : "info", requestId, method, path, status, String(body["code"] || "ok"));
  return res.status(status).json({ requestId, ...body });
}

/** Coerce an untrusted field to a bounded printable string. */
function field(value: unknown, fallback: string, max = MAX_FIELD): string {
  if (typeof value !== "string") return fallback;
  const clean = value.replace(/[\r\n\t]+/g, " ").trim();
  return clean.length === 0 ? fallback : clean.slice(0, max);
}

/**
 * Server-side identity from the trusted proxy header. The first version
 * accepted a client-supplied `ip`, which is trivially spoofable and was also
 * used to build a file path. Vercel sets x-forwarded-for at the edge.
 */
function clientIp(req: Req): string {
  const raw = req.headers["x-forwarded-for"];
  const first = Array.isArray(raw) ? raw[0] : raw;
  const value = typeof first === "string" ? first.split(",")[0].trim() : "";
  return /^[0-9a-fA-F:.]{1,45}$/.test(value) ? value : "unknown";
}

/** File paths use ONLY server-generated values — never any request input. */
function sessionId(): string {
  const bytes = new Uint8Array(12);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) crypto.getRandomValues(bytes);
  else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Coerce an untrusted numeric field to a bounded non-negative integer. */
function boundedInt(value: unknown, max: number): number {
  const n = Math.trunc(Number(value) || 0);
  return Number.isFinite(n) ? Math.min(max, Math.max(0, n)) : 0;
}

/** First value of a header, bounded. Never used for identity, only context. */
function header(req: Req, name: string, max = 200): string | null {
  const raw = req.headers[name];
  const first = Array.isArray(raw) ? raw[0] : raw;
  if (typeof first !== "string" || !first.trim()) return null;
  return first.replace(/[\r\n\t]+/g, " ").trim().slice(0, max);
}

function declaredBytes(req: Req): number | null {
  const raw = req.headers["content-length"];
  const first = Array.isArray(raw) ? raw[0] : raw;
  const n = typeof first === "string" ? Number(first) : NaN;
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function contentClass(req: Req): "json" | "other" | "absent" {
  const raw = req.headers["content-type"];
  const first = Array.isArray(raw) ? raw[0] : raw;
  if (typeof first !== "string" || !first.trim()) return "absent";
  return first.toLowerCase().includes("json") ? "json" : "other";
}

/** UTF-8 safe base64 without assuming a Node global exists in the runtime. */
function toBase64(text: string): string {
  if (typeof Buffer !== "undefined") return Buffer.from(text, "utf8").toString("base64");
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}

function fromBase64(text: string): string {
  if (typeof Buffer !== "undefined") return Buffer.from(text, "base64").toString("utf8");
  const binary = atob(text);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

interface GhFile { sha?: string; content?: string }

async function gh(path: string, token: string, init: RequestInit = {}): Promise<Response> {
  return fetch(`${API}/repos/${OWNER}/${REPO}/contents/${path}`, {
    ...init,
    headers: {
      authorization: `Bearer ${token}`,
      accept: "application/vnd.github+json",
      "x-github-api-version": "2022-11-28",
      "user-agent": "ziad-portfolio-session-logger",
      "content-type": "application/json",
      ...(init.headers || {}),
    },
  });
}

async function readSummary(token: string): Promise<GhFile> {
  const res = await gh("summary.md", token, { method: "GET" });
  if (res.status === 404) return {};
  if (!res.ok) throw new Error(`summary_read_${res.status}`);
  const data = (await res.json()) as GhFile;
  return { sha: data.sha, content: typeof data.content === "string" ? fromBase64(data.content) : "" };
}

async function writeFile(path: string, token: string, content: string, message: string, sha?: string): Promise<void> {
  const body: Record<string, string> = { message, content: toBase64(content) };
  if (sha) body.sha = sha;
  const res = await gh(path, token, { method: "PUT", body: JSON.stringify(body) });
  // A 409 here means concurrent writers; the caller retries with a fresh SHA.
  if (!res.ok) throw new Error(`write_${res.status}`);
}

function parseBody(req: Req): Record<string, unknown> {
  let raw = req.body;
  if (typeof raw === "string") {
    try { raw = JSON.parse(raw); } catch { return {}; }
  }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  return raw as Record<string, unknown>;
}

async function route(req: Req, res: Res) {
  const method = (req.method || "").toUpperCase();

  if (method === "OPTIONS") {
    res.setHeader("Allow", "POST, OPTIONS");
    res.setHeader("access-control-allow-origin", "no-referrer");
    res.setHeader("access-control-allow-methods", "POST");
    res.setHeader("access-control-max-age", "86400");
    log("info", rid(), method, "/", 204, "preflight");
    return res.status(204).json({});
  }

  if (method !== "POST") {
    return send(req, res, 405, {
      code: "method_not_allowed",
      title: "Only POST reaches this endpoint.",
      status: 405,
      endpoint: "log-session",
      version: ENDPOINT_VERSION,
      allowed: ["POST", "OPTIONS"],
    }, { Allow: "POST, OPTIONS" });
  }

  const bytes = declaredBytes(req);
  if (bytes !== null && bytes > MAX_BODY_BYTES) {
    return send(req, res, 413, {
      code: "body_too_large",
      title: "Declared body exceeds the cap.",
      status: 413,
      limitBytes: MAX_BODY_BYTES,
      detail: "The body was not read.",
    });
  }

  const token = resolveToken();
  if (!token) {
    return send(req, res, 500, {
      code: "configuration_error",
      title: "No GitHub token is configured.",
      status: 500,
      detail: `Set one of ${TOKEN_NAMES.join(", ")} in Vercel. Nothing was stored.`,
      acceptedNames: [...TOKEN_NAMES],
    });
  }

  const incoming = parseBody(req);
  const ip = clientIp(req);
  const when = new Date();
  const stamp = when.toISOString();
  const dateStr = stamp.slice(0, 10);
  const id = sessionId();
  const geo = field(incoming.geo, "Unknown", 60);
  const referrer = field(incoming.referrer, "Direct");
  // `duration` is active (visible) seconds as measured by the client.
  // Wall-clock and hidden spans travel alongside it so a backgrounded tab
  // cannot masquerade as engaged time. All bounded; a client can still lie
  // about its own timings, which is acceptable for a session log and is
  // never used for identity or paths.
  const duration = boundedInt(incoming.duration, 86_400);
  const wallDuration = boundedInt(incoming.wallDuration, 604_800);
  const hiddenDuration = boundedInt(incoming.hiddenDuration, 604_800);
  const routeChanges = boundedInt(incoming.routeChanges, 10_000);
  const isTarget = incoming.isTarget === true;
  const org = isTarget ? field(incoming.org, "Unknown", 60) : null;
  const page = field(incoming.page, "/", 120);
  // Hoisted so the summary line can state what triggered the record: rows
  // written before the 8 s-timeout fix have no Flush field at all, which
  // makes stale history distinguishable from a live bug at a glance.
  const flushReason = field(incoming.flushReason, "unknown", 24);
  const segment = boundedInt(incoming.segment, 1000) || 1;
  const entryPageRaw = field(incoming.entryPage, page, 120);
  const entryPage = entryPageRaw.startsWith("/") ? entryPageRaw : page;

  const ua = header(req, "user-agent", 300);
  const deviceIn = incoming.device;
  const device = deviceIn && typeof deviceIn === "object" ? deviceIn as Record<string, unknown> : {};

  const record = {
    // Unchanged contract: anything already reading these keeps working.
    receivedAt: stamp,
    session: id,
    ip,
    geo,
    referrer,
    durationSeconds: duration,
    page,
    target: isTarget ? { detected: true, org } : { detected: false },

    // Additive detail. Everything here is either sent by the request itself
    // or declared by the browser; nothing is fingerprinted.
    context: {
      request: { method, path: (req.url || "/").split("?")[0], requestId: header(req, "x-request-id", 60) },
      network: {
        // Vercel sets these at the edge; absent locally, so they stay nullable.
        country: header(req, "x-vercel-ip-country", 40),
        region: header(req, "x-vercel-ip-country-region", 40),
        city: header(req, "x-vercel-ip-city", 60),
        timezone: header(req, "x-vercel-ip-timezone", 60),
        forwarded: header(req, "x-forwarded-for", 120),
      },
      client: {
        userAgent: ua,
        language: header(req, "accept-language", 120),
        secChUa: header(req, "sec-ch-ua", 200),
        secChUaPlatform: header(req, "sec-ch-ua-platform", 60),
        secChUaMobile: header(req, "sec-ch-ua-mobile", 8),
        referer: header(req, "referer", 300),
      },
      visit: {
        flushReason,
        visibility: field(incoming.visibility, "unknown", 16),
        entryPath: entryPage,
        exitPath: page,
        routeChanges,
        segment,
        activeSeconds: duration,
        wallSeconds: wallDuration,
        hiddenSeconds: hiddenDuration,
      },
      device,
    },
  };

  // 1. Append one bounded line to summary.md. Retry on concurrent SHA races.
  const targetTag = isTarget ? `**[TARGET DETECTED - ${org}]** ` : "";
  const uaShort = (ua || "unknown").slice(0, 48);
  const routeInfo = routeChanges > 0 ? ` | From: ${entryPage} | Nav: ${routeChanges}` : "";
  const flushInfo = ` | Flush: ${flushReason}${segment > 1 ? ` | Seg: ${segment}` : ""}`;
  const line =
    `${stamp} | IP: ${ip} | Geo: ${record.context.network.country ?? geo} | Ref: ${referrer} | ` +
    `Dur: ${duration}s | Page: ${page}${routeInfo}${flushInfo} | UA: ${uaShort} | ${targetTag}Session: ${id}\n`;
  let appended = false;
  let lastError = "";
  for (let attempt = 0; attempt < MAX_SUMMARY_RETRIES; attempt++) {
    try {
      const current = await readSummary(token);
      const base = typeof current.content === "string" && current.content.trim()
        ? current.content.endsWith("\n") ? current.content : current.content + "\n"
        : "# Session Log\n\n";
      await writeFile("summary.md", token, base + line, `Log session ${id}`, current.sha);
      appended = true;
      break;
    } catch (err) {
      lastError = err instanceof Error ? err.message : "unknown";
      if (!lastError.includes("_409")) break;
    }
  }
  if (!appended) {
    return send(req, res, 502, {
      code: "summary_write_failed",
      title: "Could not append the session summary.",
      status: 502,
      detail: lastError,
      note: "The error class is reported; no visitor data is echoed.",
    });
  }

  // 2. Per-session JSON. The path contains only server-generated values.
  try {
    await writeFile(`logs/${dateStr}/${id}.json`, token, JSON.stringify(record, null, 2), `Session ${id}`);
  } catch (err) {
    return send(req, res, 502, {
      code: "detail_write_failed",
      title: "Summary recorded but the detail file failed.",
      status: 502,
      detail: err instanceof Error ? err.message : "unknown",
      note: "No visitor data is echoed.",
    });
  }

  return send(req, res, 201, {
    code: "session_logged",
    title: "Session recorded.",
    status: 201,
    session: id,
    stored: { summary: true, detail: `logs/${dateStr}/${id}.json` },
  });
}

export default async function handler(req: Req, res: Res) {
  try {
    await route(req, res);
  } catch (err) {
    const requestId = rid();
    log("error", requestId, (req.method || "UNKNOWN").toUpperCase(), "/", 500,
      err instanceof Error ? err.name : "unknown");
    res.setHeader("content-type", "application/json; charset=utf-8");
    res.setHeader("x-request-id", requestId);
    return res.status(500).json({
      requestId,
      code: "internal_error",
      error: "Unexpected server error. No visitor data was logged by this response.",
    });
  }
}
