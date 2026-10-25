/**
 * Feature-usage analytics shared by the tracker, the `/api/analytics` route
 * and the admin dashboard. Everything here is pure; Firestore access lives in
 * `analytics-server.ts` and the browser queue in `analytics-client.ts`.
 */

export const ANALYTICS_FEATURES = [
  "home",
  "map",
  "speciesLibrary",
  "animalDetail",
  "game",
  "park",
  "passport",
  "busTrip",
  "ranger",
  "soTay",
  "shop",
  "news",
  "about",
  "chatbot",
  "share",
] as const;

export type AnalyticsFeature = (typeof ANALYTICS_FEATURES)[number];

/** `view` is a page view; the rest are explicit actions inside a feature. */
export const ANALYTICS_ACTIONS = [
  "view",
  "chatMessage",
  "cartAdd",
  "preorderSubmit",
  "share",
  /** A story beat in Sổ Tay Của Ngoại; `detail` is "c1:<beat id>". */
  "storyBeat",
] as const;

export type AnalyticsAction = (typeof ANALYTICS_ACTIONS)[number];

export const DEVICE_TYPES = ["mobile", "tablet", "desktop"] as const;

export type DeviceType = (typeof DEVICE_TYPES)[number];

export interface DeviceInfo {
  type: DeviceType;
  os: string;
  browser: string;
}

export const ANALYTICS_RANGES = [7, 30, 90] as const;
export const DEFAULT_ANALYTICS_RANGE = 30;
/** Events kept before Firestore's TTL policy on `expireAt` removes them. */
export const ANALYTICS_RETENTION_DAYS = 180;
export const MAX_EVENTS_PER_REQUEST = 20;

const ID_PATTERN = /^[A-Za-z0-9-]{8,64}$/;
const DAY_MS = 86_400_000;

function isOneOf<T extends string>(
  list: readonly T[],
  value: unknown,
): value is T {
  return (
    typeof value === "string" && (list as readonly string[]).includes(value)
  );
}

export const isAnalyticsFeature = (value: unknown): value is AnalyticsFeature =>
  isOneOf(ANALYTICS_FEATURES, value);
export const isAnalyticsAction = (value: unknown): value is AnalyticsAction =>
  isOneOf(ANALYTICS_ACTIONS, value);
export const isDeviceType = (value: unknown): value is DeviceType =>
  isOneOf(DEVICE_TYPES, value);

/** Feature a page belongs to; null for pages that are not tracked (admin, previews). */
export function featureFromPath(pathname: string): AnalyticsFeature | null {
  const segments = pathname.split("/").filter(Boolean);
  if (segments[0] === "vi" || segments[0] === "en") segments.shift();
  const [first, second, third] = segments;

  switch (first) {
    case undefined:
      return "home";
    case "map":
      return "map";
    case "animal":
      if (!second) return "speciesLibrary";
      return third === "game" ? "game" : "animalDetail";
    case "park":
      return "park";
    case "passport":
      return "passport";
    case "chuyen-xe":
      return "busTrip";
    case "kiem-lam":
      return "ranger";
    case "so-tay":
      // The script preview is a tool, not a page people visit.
      return second === "kich-ban" ? null : "soTay";
    case "shop":
      return "shop";
    case "news":
      return "news";
    case "about-us":
      return "about";
    default:
      return null;
  }
}

/** Coarse device, OS and browser from a User-Agent; null for crawlers. */
export function parseUserAgent(userAgent: string): DeviceInfo | null {
  const ua = userAgent.trim();
  if (!ua || /bot|crawl|spider|slurp|headless|lighthouse|preview/i.test(ua)) {
    return null;
  }

  const isIpad =
    /iPad/.test(ua) || (/Macintosh/.test(ua) && /Mobile\//.test(ua));
  const isTablet = isIpad || (/Android/.test(ua) && !/Mobile/.test(ua));
  const isMobile =
    !isTablet && /Mobi|iPhone|iPod|Android|Windows Phone/i.test(ua);

  const os = /Windows/.test(ua)
    ? "Windows"
    : /iPhone|iPad|iPod/.test(ua) || isIpad
      ? "iOS"
      : /Android/.test(ua)
        ? "Android"
        : /CrOS/.test(ua)
          ? "ChromeOS"
          : /Mac OS X|Macintosh/.test(ua)
            ? "macOS"
            : /Linux/.test(ua)
              ? "Linux"
              : "Other";

  const browser = /Zalo/i.test(ua)
    ? "Zalo"
    : /FBAN|FBAV|FB_IAB/.test(ua)
      ? "Facebook"
      : /coc_coc_browser/i.test(ua)
        ? "Cốc Cốc"
        : /Edg\//.test(ua)
          ? "Edge"
          : /OPR\/|Opera/.test(ua)
            ? "Opera"
            : /SamsungBrowser/.test(ua)
              ? "Samsung Internet"
              : /Firefox|FxiOS/.test(ua)
                ? "Firefox"
                : /Chrome|CriOS/.test(ua)
                  ? "Chrome"
                  : /Safari/.test(ua)
                    ? "Safari"
                    : "Other";

  return {
    type: isTablet ? "tablet" : isMobile ? "mobile" : "desktop",
    os,
    browser,
  };
}

export interface TrackedEventInput {
  feature: AnalyticsFeature;
  action: AnalyticsAction;
  path: string;
  detail: string | null;
}

export interface TrackRequest {
  visitorId: string;
  sessionId: string;
  locale: "vi" | "en";
  idToken: string | null;
  events: TrackedEventInput[];
}

type ParseResult<T> = { ok: true; value: T } | { ok: false; error: string };

function parseTrackedEvent(value: unknown): TrackedEventInput | null {
  if (typeof value !== "object" || value === null) return null;
  const { feature, action, path, detail } = value as Record<string, unknown>;
  if (!isAnalyticsFeature(feature) || !isAnalyticsAction(action)) return null;
  if (typeof path !== "string" || !path.startsWith("/") || path.length > 200) {
    return null;
  }
  if (detail != null && (typeof detail !== "string" || detail.length > 80)) {
    return null;
  }
  return { feature, action, path, detail: detail ?? null };
}

export function parseTrackRequest(payload: unknown): ParseResult<TrackRequest> {
  if (typeof payload !== "object" || payload === null) {
    return { ok: false, error: "Body must be an object." };
  }
  const { visitorId, sessionId, locale, idToken, events } = payload as Record<
    string,
    unknown
  >;
  if (typeof visitorId !== "string" || !ID_PATTERN.test(visitorId)) {
    return { ok: false, error: "Invalid visitorId." };
  }
  if (typeof sessionId !== "string" || !ID_PATTERN.test(sessionId)) {
    return { ok: false, error: "Invalid sessionId." };
  }
  if (locale !== "vi" && locale !== "en") {
    return { ok: false, error: "Invalid locale." };
  }
  if (
    idToken != null &&
    (typeof idToken !== "string" || idToken.length > 4096)
  ) {
    return { ok: false, error: "Invalid idToken." };
  }
  if (
    !Array.isArray(events) ||
    events.length === 0 ||
    events.length > MAX_EVENTS_PER_REQUEST
  ) {
    return { ok: false, error: "Invalid events." };
  }
  const parsed = events.map(parseTrackedEvent);
  if (parsed.some((event) => event === null)) {
    return { ok: false, error: "Invalid event." };
  }
  return {
    ok: true,
    value: {
      visitorId,
      sessionId,
      locale,
      idToken: idToken ?? null,
      events: parsed as TrackedEventInput[],
    },
  };
}

/** A stored event as the summary reads it back from Firestore. */
export interface AnalyticsEventRecord {
  feature: AnalyticsFeature;
  action: AnalyticsAction;
  visitorId: string;
  sessionId: string;
  uid: string | null;
  email: string | null;
  displayName: string | null;
  device: DeviceType;
  os: string;
  browser: string;
  /** Epoch milliseconds. */
  createdAt: number;
}

export interface CountRow {
  key: string;
  count: number;
}

export interface FeatureRow {
  feature: AnalyticsFeature;
  events: number;
  users: number;
  byDevice: Record<DeviceType, number>;
}

export interface DailyRow {
  date: string;
  events: number;
  users: number;
}

export interface UserRow {
  /** Pseudonymous rank label (U1, U2…) used in place of identity for the AI. */
  label: string;
  signedIn: boolean;
  displayName: string | null;
  email: string | null;
  events: number;
  sessions: number;
  topFeatures: { feature: AnalyticsFeature; events: number }[];
  device: DeviceType;
  lastSeen: number;
}

export interface AnalyticsSummary {
  rangeDays: number;
  generatedAt: number;
  truncated: boolean;
  totals: {
    events: number;
    users: number;
    signedInUsers: number;
    sessions: number;
  };
  features: FeatureRow[];
  actions: CountRow[];
  devices: CountRow[];
  os: CountRow[];
  browsers: CountRow[];
  daily: DailyRow[];
  topUsers: UserRow[];
}

const TOP_USERS = 25;
const dayFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Ho_Chi_Minh",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Calendar day in Vietnam time, `YYYY-MM-DD`. */
export const vietnamDay = (ms: number) => dayFormatter.format(new Date(ms));

function increment(map: Map<string, number>, key: string, by = 1) {
  map.set(key, (map.get(key) ?? 0) + by);
}

function sortedCounts(map: Map<string, number>): CountRow[] {
  return [...map]
    .map(([key, count]) => ({ key, count }))
    .sort((a, b) => b.count - a.count || a.key.localeCompare(b.key));
}

function mostFrequent<T extends string>(map: Map<T, number>): T {
  return [...map].sort((a, b) => b[1] - a[1])[0][0];
}

/**
 * Aggregates raw events. A visitor that signed in at any point is merged into
 * that account, so anonymous browsing before sign-in counts for the user.
 */
export function summarizeAnalytics(
  events: readonly AnalyticsEventRecord[],
  options: { rangeDays: number; now: number; truncated?: boolean },
): AnalyticsSummary {
  const visitorToUid = new Map<string, string>();
  for (const event of events) {
    if (event.uid) visitorToUid.set(event.visitorId, event.uid);
  }
  const userKey = (event: AnalyticsEventRecord) => {
    const uid = event.uid ?? visitorToUid.get(event.visitorId);
    return uid ? `u:${uid}` : `v:${event.visitorId}`;
  };

  const featureStats = new Map<
    AnalyticsFeature,
    { events: number; users: Set<string>; byDevice: Record<DeviceType, number> }
  >();
  const actions = new Map<string, number>();
  const devices = new Map<string, number>();
  const os = new Map<string, number>();
  const browsers = new Map<string, number>();
  const daily = new Map<string, { events: number; users: Set<string> }>();
  const sessions = new Set<string>();
  const users = new Map<
    string,
    {
      signedIn: boolean;
      displayName: string | null;
      email: string | null;
      events: number;
      sessions: Set<string>;
      features: Map<AnalyticsFeature, number>;
      devices: Map<DeviceType, number>;
      lastSeen: number;
    }
  >();

  for (const event of events) {
    const key = userKey(event);
    sessions.add(event.sessionId);

    const feature = featureStats.get(event.feature) ?? {
      events: 0,
      users: new Set<string>(),
      byDevice: { mobile: 0, tablet: 0, desktop: 0 },
    };
    feature.events += 1;
    feature.users.add(key);
    feature.byDevice[event.device] += 1;
    featureStats.set(event.feature, feature);

    increment(actions, event.action);

    const day = vietnamDay(event.createdAt);
    const dayStats = daily.get(day) ?? { events: 0, users: new Set<string>() };
    dayStats.events += 1;
    dayStats.users.add(key);
    daily.set(day, dayStats);

    const user = users.get(key) ?? {
      signedIn: key.startsWith("u:"),
      displayName: null,
      email: null,
      events: 0,
      sessions: new Set<string>(),
      features: new Map<AnalyticsFeature, number>(),
      devices: new Map<DeviceType, number>(),
      lastSeen: 0,
    };
    user.events += 1;
    user.sessions.add(event.sessionId);
    increment(user.features, event.feature);
    increment(user.devices, event.device);
    user.displayName ??= event.displayName;
    user.email ??= event.email;
    user.lastSeen = Math.max(user.lastSeen, event.createdAt);
    users.set(key, user);
  }

  // Devices, OS and browsers count people, not clicks: one row per user and
  // value, so a heavy user does not drown out everyone else.
  const dimensions = [
    {
      counts: devices,
      seen: new Set<string>(),
      pick: (e: AnalyticsEventRecord) => e.device,
    },
    {
      counts: os,
      seen: new Set<string>(),
      pick: (e: AnalyticsEventRecord) => e.os,
    },
    {
      counts: browsers,
      seen: new Set<string>(),
      pick: (e: AnalyticsEventRecord) => e.browser,
    },
  ];
  for (const event of events) {
    const key = userKey(event);
    for (const { counts, seen, pick } of dimensions) {
      const value = pick(event);
      const marker = `${key}|${value}`;
      if (seen.has(marker)) continue;
      seen.add(marker);
      increment(counts, value);
    }
  }

  const days: DailyRow[] = [];
  const end = options.now;
  for (let offset = options.rangeDays - 1; offset >= 0; offset -= 1) {
    const date = vietnamDay(end - offset * DAY_MS);
    if (days.at(-1)?.date === date) continue;
    const stats = daily.get(date);
    days.push({
      date,
      events: stats?.events ?? 0,
      users: stats?.users.size ?? 0,
    });
  }

  const topUsers = [...users.values()]
    .sort((a, b) => b.events - a.events || b.lastSeen - a.lastSeen)
    .slice(0, TOP_USERS)
    .map((user, index): UserRow => ({
      label: `U${index + 1}`,
      signedIn: user.signedIn,
      displayName: user.displayName,
      email: user.email,
      events: user.events,
      sessions: user.sessions.size,
      topFeatures: [...user.features]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([feature, count]) => ({ feature, events: count })),
      device: mostFrequent(user.devices),
      lastSeen: user.lastSeen,
    }));

  return {
    rangeDays: options.rangeDays,
    generatedAt: options.now,
    truncated: options.truncated ?? false,
    totals: {
      events: events.length,
      users: users.size,
      signedInUsers: [...users.values()].filter((user) => user.signedIn).length,
      sessions: sessions.size,
    },
    features: [...featureStats]
      .map(([feature, stats]) => ({
        feature,
        events: stats.events,
        users: stats.users.size,
        byDevice: stats.byDevice,
      }))
      .sort((a, b) => b.users - a.users || b.events - a.events),
    actions: sortedCounts(actions),
    devices: sortedCounts(devices),
    os: sortedCounts(os),
    browsers: sortedCounts(browsers),
    daily: days,
    topUsers,
  };
}

/** Summary with names and emails removed, the only form sent to the AI. */
export function anonymizeSummary(summary: AnalyticsSummary) {
  return {
    ...summary,
    topUsers: summary.topUsers.map((user) => ({
      label: user.label,
      signedIn: user.signedIn,
      events: user.events,
      sessions: user.sessions,
      topFeatures: user.topFeatures,
      device: user.device,
      lastSeenDay: vietnamDay(user.lastSeen),
    })),
  };
}

export function buildInsightsPrompt(
  summary: AnalyticsSummary,
  locale: "vi" | "en",
): { instructions: string; prompt: string } {
  const language = locale === "vi" ? "Vietnamese" : "English";
  const instructions = [
    "You are a product analyst for Eneden, a bilingual educational website about Mekong Delta wildlife (species library, interactive map, national parks, mini games, a passport of stamps, an AI chatbot, a merchandise pre-order shop and an on-site bus trip event game).",
    `Write the analysis in ${language}.`,
    "Use only the numbers in the JSON. Never invent figures; say when the sample is too small to conclude anything.",
    "Users are pseudonymous labels (U1, U2…); refer to them only by label.",
    "Formatting: short paragraphs and '-' bullet lists only. Use **bold** lines as section titles. No headings with '#', no tables, no code blocks.",
    "Sections, in order: overview; most and least used features; devices, OS and browsers (with what to test or optimise); user segments and notable heavy users; 3 to 5 concrete, prioritised recommendations.",
    "Keep it under 450 words.",
  ].join("\n");

  const prompt = `Feature-usage data for the last ${summary.rangeDays} days. "users" counts distinct people; devices/os/browsers count people per value; daily dates are in Vietnam time.${
    summary.truncated
      ? " Only the most recent events were loaded, so totals are a lower bound."
      : ""
  }\n\n${JSON.stringify(anonymizeSummary(summary))}`;

  return { instructions, prompt };
}

export function parseRangeDays(value: unknown): number {
  const days = Number(value);
  return (ANALYTICS_RANGES as readonly number[]).includes(days)
    ? days
    : DEFAULT_ANALYTICS_RANGE;
}
