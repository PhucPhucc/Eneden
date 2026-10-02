import assert from "node:assert/strict";
import test from "node:test";

import { normalizeAtmospherePreferences } from "./atmosphereStore";

const EMPTY = { place: null, timeOverride: null, weatherOverride: null };

test("stored preferences are kept when valid", () => {
  const stored = {
    place: { kind: "city", lat: 10.03, lng: 105.78, name: "Cần Thơ" },
    timeOverride: "night",
    weatherOverride: "rain",
  };
  assert.deepEqual(normalizeAtmospherePreferences(stored), stored);
});

test("invalid stored preferences fall back to live data", () => {
  assert.deepEqual(
    normalizeAtmospherePreferences({
      place: { kind: "gps", lat: 200, lng: 0 },
      timeOverride: "noon",
      weatherOverride: 3,
    }),
    EMPTY,
  );
  assert.deepEqual(normalizeAtmospherePreferences("junk"), EMPTY);
});
