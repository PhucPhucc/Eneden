import assert from "node:assert/strict";
import test from "node:test";

import { ATMOSPHERE_PRESETS } from "@/data/atmosphere-presets";

import {
  applyWeather,
  atmosphereDistance,
  atmosphereForSun,
  lerpAtmosphere,
  resolveAtmosphere,
  sunPosition,
  timeOfDayFromSun,
  weatherFromWmoCode,
} from "./atmosphere";

const CAN_THO = { lat: 10.03, lng: 105.78 };

function sunInCanTho(iso: string) {
  return sunPosition(new Date(iso), CAN_THO.lat, CAN_THO.lng);
}

test("the sun is high at noon and below the horizon at midnight in Can Tho", () => {
  // 12:00 and 00:00 local time (UTC+7) at the March equinox.
  const noon = sunInCanTho("2026-03-20T05:00:00Z");
  const midnight = sunInCanTho("2026-03-20T17:00:00Z");

  assert.ok(noon.elevation > 75, `noon elevation ${noon.elevation}`);
  assert.ok(midnight.elevation < -70, `midnight ${midnight.elevation}`);
  assert.equal(timeOfDayFromSun(noon), "day");
  assert.equal(timeOfDayFromSun(midnight), "night");
});

test("sunrise reads as dawn and sunset as sunset", () => {
  // Around 06:05 and 18:10 local time in Can Tho.
  const sunrise = sunInCanTho("2026-03-19T23:05:00Z");
  const sunset = sunInCanTho("2026-03-20T11:10:00Z");

  assert.ok(Math.abs(sunrise.elevation) < 4, `sunrise ${sunrise.elevation}`);
  assert.ok(Math.abs(sunset.elevation) < 4, `sunset ${sunset.elevation}`);
  assert.equal(sunrise.morning, true);
  assert.equal(sunset.morning, false);
  assert.equal(timeOfDayFromSun(sunrise), "dawn");
  assert.equal(timeOfDayFromSun(sunset), "sunset");
});

test("the same instant is day in Hanoi and night in New York", () => {
  const instant = new Date("2026-06-21T05:00:00Z");
  assert.equal(timeOfDayFromSun(sunPosition(instant, 21.03, 105.85)), "day");
  assert.equal(timeOfDayFromSun(sunPosition(instant, 40.71, -74.01)), "night");
});

test("WMO codes map to scene weather", () => {
  assert.equal(weatherFromWmoCode(0), "clear");
  assert.equal(weatherFromWmoCode(1), "clear");
  assert.equal(weatherFromWmoCode(3), "cloudy");
  assert.equal(weatherFromWmoCode(45), "fog");
  assert.equal(weatherFromWmoCode(61), "rain");
  assert.equal(weatherFromWmoCode(81), "rain");
  assert.equal(weatherFromWmoCode(95), "storm");
  assert.equal(weatherFromWmoCode(73), "cloudy");
});

test("lerping between presets hits both ends", () => {
  const { day, night } = ATMOSPHERE_PRESETS;
  assert.equal(atmosphereDistance(lerpAtmosphere(day, night, 0), day), 0);
  assert.ok(atmosphereDistance(lerpAtmosphere(day, night, 1), night) < 1e-12);
  const mid = lerpAtmosphere(day, night, 0.5);
  const expected = (day.keyIntensity + night.keyIntensity) / 2;
  assert.ok(Math.abs(mid.keyIntensity - expected) < 1e-12);
});

test("the real sun blends smoothly from night through golden hour to day", () => {
  const evening = (elevation: number) =>
    atmosphereForSun({ elevation, morning: false });
  assert.ok(atmosphereDistance(evening(-20), ATMOSPHERE_PRESETS.night) < 1e-9);
  assert.ok(atmosphereDistance(evening(0), ATMOSPHERE_PRESETS.sunset) < 1e-9);
  assert.ok(atmosphereDistance(evening(30), ATMOSPHERE_PRESETS.day) < 1e-9);
  // No jumps between neighbouring half-degree steps (fog distances are in
  // world units, so leave them out of the comparison).
  const withoutFog = (elevation: number) => ({
    ...evening(elevation),
    fogNear: 0,
    fogFar: 0,
  });
  for (let e = -12; e < 18; e += 0.5) {
    const step = atmosphereDistance(withoutFog(e), withoutFog(e + 0.5));
    assert.ok(step < 0.2, `step ${step} at ${e}`);
  }
  const morning = atmosphereForSun({ elevation: 0, morning: true });
  assert.ok(atmosphereDistance(morning, ATMOSPHERE_PRESETS.dawn) < 1e-9);
});

test("weather layers over the time of day", () => {
  const sunset = ATMOSPHERE_PRESETS.sunset;
  assert.equal(applyWeather(sunset, "clear"), sunset);

  const rain = resolveAtmosphere("sunset", "rain");
  assert.equal(rain.rain, 1);
  assert.equal(rain.cloudCover, 1);
  assert.ok(rain.keyIntensity < sunset.keyIntensity);
  assert.ok(rain.fogFar < sunset.fogFar);

  const storm = resolveAtmosphere("night", "storm");
  assert.equal(storm.lightning, 1);
  assert.equal(storm.stars, 0);

  const fog = resolveAtmosphere("day", "fog");
  assert.ok(fog.mistDensity > ATMOSPHERE_PRESETS.day.mistDensity * 2);
  assert.ok(fog.plantHazeDensity > 2);
});
