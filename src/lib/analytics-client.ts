import {
  type AnalyticsAction,
  type AnalyticsFeature,
  MAX_EVENTS_PER_REQUEST,
  type TrackedEventInput,
} from "@/lib/analytics";

/**
 * Browser side of feature analytics: queues events and posts them to
 * `/api/analytics` in small batches. The visitor id lives in localStorage and
 * the session id in sessionStorage; both are random, never personal data.
 */

const ENDPOINT = "/api/analytics";
const VISITOR_KEY = "eneden-visitor-id";
const SESSION_KEY = "eneden-session-id";
const FLUSH_DELAY_MS = 4_000;

type TokenSource = () => Promise<string | null>;

let queue: TrackedEventInput[] = [];
let flushTimer: ReturnType<typeof setTimeout> | undefined;
let tokenSource: TokenSource | null = null;
/** Last token fetched, for beacons sent while the page unloads. */
let lastToken: string | null = null;
let listening = false;

function randomId() {
  return typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

function storedId(storage: () => Storage, key: string): string {
  try {
    const existing = storage().getItem(key);
    if (existing) return existing;
    const id = randomId();
    storage().setItem(key, id);
    return id;
  } catch {
    // Private mode or blocked storage: a per-page id still groups the batch.
    return randomId();
  }
}

function currentLocale(): "vi" | "en" {
  return window.location.pathname.startsWith("/en") ? "en" : "vi";
}

/** Signed-in pages pass a getter so events carry the verified account. */
export function setAnalyticsTokenSource(source: TokenSource | null) {
  tokenSource = source;
  lastToken = null;
}

async function flush(useBeacon = false) {
  clearTimeout(flushTimer);
  flushTimer = undefined;
  if (queue.length === 0) return;

  const events = queue.slice(0, MAX_EVENTS_PER_REQUEST);
  queue = queue.slice(MAX_EVENTS_PER_REQUEST);
  const base = {
    visitorId: storedId(() => localStorage, VISITOR_KEY),
    sessionId: storedId(() => sessionStorage, SESSION_KEY),
    locale: currentLocale(),
    events,
  };

  if (useBeacon && typeof navigator.sendBeacon === "function") {
    // No await on page hide, so the last fetched token is sent.
    navigator.sendBeacon(
      ENDPOINT,
      new Blob([JSON.stringify({ ...base, idToken: lastToken })], {
        type: "application/json",
      }),
    );
  } else {
    lastToken = (await tokenSource?.().catch(() => null)) ?? null;
    await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...base, idToken: lastToken }),
      keepalive: true,
    }).catch(() => undefined);
  }

  if (queue.length > 0) scheduleFlush();
}

function scheduleFlush() {
  flushTimer ??= setTimeout(() => void flush(), FLUSH_DELAY_MS);
}

function listenForPageHide() {
  if (listening) return;
  listening = true;
  window.addEventListener("pagehide", () => void flush(true));
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") void flush(true);
  });
}

export function trackFeature(
  feature: AnalyticsFeature,
  action: AnalyticsAction = "view",
  detail: string | null = null,
) {
  if (typeof window === "undefined") return;
  listenForPageHide();
  queue.push({
    feature,
    action,
    path: window.location.pathname.slice(0, 200),
    detail: detail?.slice(0, 80) ?? null,
  });
  if (queue.length >= MAX_EVENTS_PER_REQUEST) void flush();
  else scheduleFlush();
}
