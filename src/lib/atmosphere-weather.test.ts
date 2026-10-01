import assert from "node:assert/strict";
import test from "node:test";

import {
  forecastUrl,
  formatLocalTime,
  locationFromHeaders,
  parseCoordinates,
  parseForecast,
  parsePlaces,
} from "./atmosphere-weather";

test("coordinates are validated and rounded to about a kilometre", () => {
  assert.deepEqual(parseCoordinates("10.04523", "105.74689"), {
    lat: 10.05,
    lng: 105.75,
  });
  assert.equal(parseCoordinates("91", "0"), null);
  assert.equal(parseCoordinates("10", "abc"), null);
  assert.equal(parseCoordinates(null, "1"), null);
});

test("the forecast request asks for current conditions in local time", () => {
  const url = new URL(forecastUrl(10.04523, 105.74689));
  assert.equal(url.hostname, "api.open-meteo.com");
  assert.equal(url.searchParams.get("latitude"), "10.05");
  assert.equal(url.searchParams.get("current"), "temperature_2m,weather_code");
  assert.equal(url.searchParams.get("timezone"), "auto");
});

test("forecasts are parsed defensively", () => {
  assert.deepEqual(
    parseForecast({
      timezone: "Asia/Bangkok",
      utc_offset_seconds: 25200,
      current: { temperature_2m: 31.4, weather_code: 80 },
    }),
    {
      kind: "rain",
      code: 80,
      temperature: 31.4,
      utcOffsetSeconds: 25200,
      timezone: "Asia/Bangkok",
    },
  );
  assert.equal(parseForecast({ current: { weather_code: "1" } }), null);
  assert.equal(parseForecast(null), null);
});

test("place results keep only well-formed entries", () => {
  const places = parsePlaces({
    results: [
      {
        id: 1,
        name: "Cần Thơ",
        latitude: 10.03,
        longitude: 105.78,
        admin1: "Cần Thơ",
        country: "Việt Nam",
      },
      { id: 2, name: "Broken" },
    ],
  });
  assert.deepEqual(places, [
    {
      id: 1,
      name: "Cần Thơ",
      region: "Cần Thơ, Việt Nam",
      lat: 10.03,
      lng: 105.78,
    },
  ]);
  assert.deepEqual(parsePlaces({}), []);
});

test("Vercel geolocation headers give an approximate IP location", () => {
  const headers = new Headers({
    "x-vercel-ip-latitude": "21.0278",
    "x-vercel-ip-longitude": "105.8342",
    "x-vercel-ip-city": "H%C3%A0%20N%E1%BB%99i",
  });
  assert.deepEqual(locationFromHeaders(headers), {
    lat: 21.03,
    lng: 105.83,
    name: "Hà Nội",
    source: "ip",
  });
  assert.equal(locationFromHeaders(new Headers()), null);
});

test("local time follows the UTC offset of the location", () => {
  const instant = new Date("2026-10-02T17:30:00Z");
  assert.equal(formatLocalTime(instant, 7 * 3600), "00:30");
  assert.equal(formatLocalTime(instant, -4 * 3600), "13:30");
});
