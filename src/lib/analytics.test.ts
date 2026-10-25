import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  type AnalyticsEventRecord,
  anonymizeSummary,
  buildInsightsPrompt,
  featureFromPath,
  parseRangeDays,
  parseTrackRequest,
  parseUserAgent,
  summarizeAnalytics,
} from "./analytics";

const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";
const ANDROID_PHONE =
  "Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36";
const ANDROID_TABLET =
  "Mozilla/5.0 (Linux; Android 13; SM-X700) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36";
const WINDOWS_EDGE =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36 Edg/126.0";
const ZALO =
  "Mozilla/5.0 (Linux; Android 12; Redmi) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Mobile Safari/537.36 Zalo android/12";

describe("featureFromPath", () => {
  it("maps localized routes to features", () => {
    assert.equal(featureFromPath("/vi"), "home");
    assert.equal(featureFromPath("/en/"), "home");
    assert.equal(featureFromPath("/vi/map"), "map");
    assert.equal(featureFromPath("/vi/animal"), "speciesLibrary");
    assert.equal(featureFromPath("/vi/animal/sarus-crane"), "animalDetail");
    assert.equal(featureFromPath("/en/animal/otter/game/quiz"), "game");
    assert.equal(featureFromPath("/vi/park/tram-chim"), "park");
    assert.equal(featureFromPath("/vi/chuyen-xe/man-hinh"), "busTrip");
    assert.equal(featureFromPath("/en/kiem-lam"), "ranger");
    assert.equal(featureFromPath("/vi/so-tay"), "soTay");
    assert.equal(featureFromPath("/vi/so-tay/kich-ban"), null);
    assert.equal(featureFromPath("/vi/shop/orders"), "shop");
    assert.equal(featureFromPath("/vi/about-us"), "about");
  });

  it("skips admin and dev pages", () => {
    assert.equal(featureFromPath("/vi/admin/analytics"), null);
    assert.equal(featureFromPath("/vi/typing-preview"), null);
  });
});

describe("parseUserAgent", () => {
  it("detects device type, OS and browser", () => {
    assert.deepEqual(parseUserAgent(IPHONE), {
      type: "mobile",
      os: "iOS",
      browser: "Safari",
    });
    assert.deepEqual(parseUserAgent(ANDROID_PHONE), {
      type: "mobile",
      os: "Android",
      browser: "Chrome",
    });
    assert.equal(parseUserAgent(ANDROID_TABLET)?.type, "tablet");
    assert.deepEqual(parseUserAgent(WINDOWS_EDGE), {
      type: "desktop",
      os: "Windows",
      browser: "Edge",
    });
    assert.equal(parseUserAgent(ZALO)?.browser, "Zalo");
  });

  it("drops crawlers and empty agents", () => {
    assert.equal(parseUserAgent("Googlebot/2.1"), null);
    assert.equal(parseUserAgent(""), null);
  });
});

describe("parseTrackRequest", () => {
  const valid = {
    visitorId: "visitor-1234",
    sessionId: "session-1234",
    locale: "vi",
    events: [{ feature: "map", action: "view", path: "/vi/map" }],
  };

  it("accepts a well-formed batch", () => {
    const result = parseTrackRequest(valid);
    assert.ok(result.ok);
    assert.equal(result.value.idToken, null);
    assert.equal(result.value.events[0].detail, null);
  });

  it("rejects unknown features, bad ids and oversized batches", () => {
    assert.equal(
      parseTrackRequest({
        ...valid,
        events: [{ feature: "admin", action: "view", path: "/" }],
      }).ok,
      false,
    );
    assert.equal(parseTrackRequest({ ...valid, visitorId: "x" }).ok, false);
    assert.equal(
      parseTrackRequest({ ...valid, events: Array(21).fill(valid.events[0]) })
        .ok,
      false,
    );
    assert.equal(parseTrackRequest({ ...valid, events: [] }).ok, false);
  });
});

function event(
  overrides: Partial<AnalyticsEventRecord> = {},
): AnalyticsEventRecord {
  return {
    feature: "map",
    action: "view",
    visitorId: "visitor-a",
    sessionId: "session-a",
    uid: null,
    email: null,
    displayName: null,
    device: "mobile",
    os: "iOS",
    browser: "Safari",
    createdAt: Date.UTC(2026, 9, 18, 3),
    ...overrides,
  };
}

describe("summarizeAnalytics", () => {
  const now = Date.UTC(2026, 9, 19, 3);
  const events = [
    event(),
    event({ feature: "chatbot", action: "chatMessage" }),
    // Same visitor signs in later: merged into one user.
    event({
      feature: "passport",
      uid: "uid-1",
      email: "a@example.com",
      displayName: "An",
      createdAt: now,
    }),
    event({
      visitorId: "visitor-b",
      sessionId: "session-b",
      device: "desktop",
      os: "Windows",
      browser: "Chrome",
    }),
  ];
  const summary = summarizeAnalytics(events, { rangeDays: 7, now });

  it("merges anonymous visits into the signed-in account", () => {
    assert.deepEqual(summary.totals, {
      events: 4,
      users: 2,
      signedInUsers: 1,
      sessions: 2,
    });
    assert.equal(summary.topUsers[0].email, "a@example.com");
    assert.equal(summary.topUsers[0].events, 3);
    assert.equal(summary.topUsers[0].label, "U1");
  });

  it("ranks features by distinct users and splits by device", () => {
    assert.equal(summary.features[0].feature, "map");
    assert.equal(summary.features[0].users, 2);
    assert.deepEqual(summary.features[0].byDevice, {
      mobile: 1,
      tablet: 0,
      desktop: 1,
    });
  });

  it("counts devices per person, not per event", () => {
    assert.deepEqual(summary.devices, [
      { key: "desktop", count: 1 },
      { key: "mobile", count: 1 },
    ]);
  });

  it("fills every day in the range", () => {
    assert.equal(summary.daily.length, 7);
    assert.equal(summary.daily.at(-1)?.date, "2026-10-19");
    assert.equal(summary.daily.at(-2)?.events, 3);
    assert.equal(summary.daily[0].events, 0);
  });

  it("keeps names and emails out of the AI prompt", () => {
    const anonymous = anonymizeSummary(summary);
    assert.equal(JSON.stringify(anonymous).includes("a@example.com"), false);
    const { prompt, instructions } = buildInsightsPrompt(summary, "vi");
    assert.equal(prompt.includes("a@example.com"), false);
    assert.equal(prompt.includes('"displayName"'), false);
    assert.match(instructions, /Vietnamese/);
  });
});

describe("parseRangeDays", () => {
  it("falls back to 30 days for unsupported values", () => {
    assert.equal(parseRangeDays("7"), 7);
    assert.equal(parseRangeDays("365"), 30);
    assert.equal(parseRangeDays(null), 30);
  });
});
