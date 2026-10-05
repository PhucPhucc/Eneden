import { ATMOSPHERE_PRESETS } from "@/data/atmosphere-presets";
import { isOneOf } from "@/lib/guards";
import { lerp, smoothstep } from "@/lib/math";

/**
 * Time of day and weather for the landing scene.
 *
 * Everything here is pure: the sun position comes from the clock and the
 * visitor's coordinates, the weather from an Open-Meteo WMO code, and both
 * resolve to one flat `AtmosphereParams` record that the WebGL scene eases
 * towards. Colours are linear RGB unless a field says otherwise.
 */

export const TIMES_OF_DAY = ["dawn", "day", "sunset", "night"] as const;
export type TimeOfDay = (typeof TIMES_OF_DAY)[number];

export const WEATHER_KINDS = [
  "clear",
  "cloudy",
  "rain",
  "storm",
  "fog",
] as const;
export type WeatherKind = (typeof WEATHER_KINDS)[number];

export type Rgb = readonly [number, number, number];

export interface AtmosphereParams {
  /** Height of the sun (or moon at night) above the horizon, radians. */
  sunElevation: number;
  skyHorizonSun: Rgb;
  skyHorizonAway: Rgb;
  skyLowSun: Rgb;
  skyLowAway: Rgb;
  skyMid: Rgb;
  skyHigh: Rgb;
  skyUpper: Rgb;
  skyZenith: Rgb;
  sunGlow: Rgb;
  sunGlowStrength: number;
  /** 0 = scattered cloudlets, 1 = overcast. */
  cloudCover: number;
  cloudShade: Rgb;
  cloudLit: Rgb;
  stars: number;
  discCore: Rgb;
  discEdge: Rgb;
  discOpacity: number;
  fog: Rgb;
  fogNear: number;
  fogFar: number;
  mist: Rgb;
  mistSun: Rgb;
  mistDensity: number;
  hillRim: Rgb;
  hillMist: Rgb;
  /** Added to the karst colour so the towers lift out of silhouette by day. */
  hillLift: Rgb;
  hillHaze: number;
  plantRim: Rgb;
  plantHaze: Rgb;
  plantLight: number;
  plantHazeDensity: number;
  craneRim: Rgb;
  /** Light colours are sRGB, like the hex colours they replace. */
  ambient: Rgb;
  ambientIntensity: number;
  hemiSky: Rgb;
  hemiGround: Rgb;
  hemiIntensity: number;
  keyLight: Rgb;
  keyIntensity: number;
  fillLight: Rgb;
  fillIntensity: number;
  waterGlint: Rgb;
  waterGlintStrength: number;
  fireflies: number;
  rain: number;
  lightning: number;
  gradeShadows: Rgb;
  gradeHighlights: Rgb;
  exposure: number;
}

function mixRgb(a: Rgb, b: Rgb, t: number): Rgb {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

/** Interpolates every field of two parameter sets. */
export function lerpAtmosphere(
  from: AtmosphereParams,
  to: AtmosphereParams,
  t: number,
): AtmosphereParams {
  const result = { ...from } as Record<string, number | Rgb>;
  for (const key of Object.keys(to) as (keyof AtmosphereParams)[]) {
    const a = from[key];
    const b = to[key];
    result[key] =
      typeof a === "number" && typeof b === "number"
        ? lerp(a, b, t)
        : mixRgb(a as Rgb, b as Rgb, t);
  }
  return result as unknown as AtmosphereParams;
}

/** Largest per-component difference, used to tell when easing has settled. */
export function atmosphereDistance(a: AtmosphereParams, b: AtmosphereParams) {
  let max = 0;
  for (const key of Object.keys(a) as (keyof AtmosphereParams)[]) {
    const x = a[key];
    const y = b[key];
    if (typeof x === "number" && typeof y === "number") {
      max = Math.max(max, Math.abs(x - y));
    } else {
      const u = x as Rgb;
      const v = y as Rgb;
      for (let i = 0; i < 3; i++) max = Math.max(max, Math.abs(u[i] - v[i]));
    }
  }
  return max;
}

export interface SunPosition {
  /** Degrees above the horizon (negative below). */
  elevation: number;
  /** The sun is still rising (before local solar noon). */
  morning: boolean;
}

const RAD = Math.PI / 180;

/**
 * Approximate solar elevation (±0.5°), from the low-precision formulas of
 * the Astronomical Almanac.
 */
export function sunPosition(date: Date, lat: number, lng: number): SunPosition {
  // Days since J2000.0 (2000-01-01 12:00 UTC).
  const d = date.getTime() / 86_400_000 - 10_957.5;
  const meanLongitude = 280.46 + 0.9856474 * d;
  const meanAnomaly = (357.528 + 0.9856003 * d) * RAD;
  const eclipticLongitude =
    (meanLongitude +
      1.915 * Math.sin(meanAnomaly) +
      0.02 * Math.sin(2 * meanAnomaly)) *
    RAD;
  const obliquity = (23.439 - 0.0000004 * d) * RAD;
  const rightAscension = Math.atan2(
    Math.cos(obliquity) * Math.sin(eclipticLongitude),
    Math.cos(eclipticLongitude),
  );
  const declination = Math.asin(
    Math.sin(obliquity) * Math.sin(eclipticLongitude),
  );
  const siderealHours = (18.697374558 + 24.06570982441908 * d) % 24;
  let hourAngle = (siderealHours * 15 + lng) * RAD - rightAscension;
  hourAngle = Math.atan2(Math.sin(hourAngle), Math.cos(hourAngle));

  const phi = lat * RAD;
  const elevation = Math.asin(
    Math.sin(phi) * Math.sin(declination) +
      Math.cos(phi) * Math.cos(declination) * Math.cos(hourAngle),
  );

  return { elevation: elevation / RAD, morning: hourAngle < 0 };
}

/** Day above 10°, golden hour down to civil dusk (-6°), night below. */
export function timeOfDayFromSun({
  elevation,
  morning,
}: SunPosition): TimeOfDay {
  if (elevation >= 10) return "day";
  if (elevation >= -6) return morning ? "dawn" : "sunset";
  return "night";
}

/**
 * Continuous look for a real sun position, so the sky warms and darkens
 * gradually through the golden hour instead of snapping between presets.
 */
export function atmosphereForSun({
  elevation,
  morning,
}: SunPosition): AtmosphereParams {
  const { dawn, day, sunset, night } = ATMOSPHERE_PRESETS;
  const golden = morning ? dawn : sunset;
  if (elevation >= 4) {
    return lerpAtmosphere(golden, day, smoothstep(4, 16, elevation));
  }
  return lerpAtmosphere(night, golden, smoothstep(-10, -2, elevation));
}

/** Maps an Open-Meteo (WMO 4677) weather code to one of the scene looks. */
export function weatherFromWmoCode(code: number): WeatherKind {
  if (code <= 1) return "clear";
  if (code <= 3) return "cloudy";
  if (code === 45 || code === 48) return "fog";
  if (code >= 95) return "storm";
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "rain";
  // Snow codes: no snow scene in the delta, so show a grey overcast sky.
  return "cloudy";
}

const SKY_KEYS = [
  "skyHorizonSun",
  "skyHorizonAway",
  "skyLowSun",
  "skyLowAway",
  "skyMid",
  "skyHigh",
  "skyUpper",
  "skyZenith",
  "cloudLit",
  "fog",
  "mist",
  "hillMist",
  "plantHaze",
] as const;

/** Drains colour towards grey and darkens it, for overcast skies. */
function mute(color: Rgb, desaturate: number, darken: number): Rgb {
  const luma = 0.2126 * color[0] + 0.7152 * color[1] + 0.0722 * color[2];
  const grey: Rgb = [luma * 0.96, luma, luma * 1.06];
  const muted = mixRgb(color, grey, desaturate);
  return [muted[0] * darken, muted[1] * darken, muted[2] * darken];
}

interface WeatherLook {
  desaturate: number;
  darken: number;
  cloudCover: number;
  glow: number;
  disc: number;
  key: number;
  fogNear: number;
  fogFar: number;
  mist: number;
  hillHaze: number;
  plantHazeDensity: number;
  fireflies: number;
  stars: number;
  rain: number;
  lightning: number;
}

const WEATHER_LOOKS: Record<Exclude<WeatherKind, "clear">, WeatherLook> = {
  cloudy: {
    desaturate: 0.4,
    darken: 0.85,
    cloudCover: 0.75,
    glow: 0.45,
    disc: 0.3,
    key: 0.45,
    fogNear: 30,
    fogFar: 130,
    mist: 1.2,
    hillHaze: 0.1,
    plantHazeDensity: 1.2,
    fireflies: 0.7,
    stars: 0.2,
    rain: 0,
    lightning: 0,
  },
  rain: {
    desaturate: 0.6,
    darken: 0.65,
    cloudCover: 1,
    glow: 0.15,
    disc: 0.05,
    key: 0.25,
    fogNear: 12,
    fogFar: 80,
    mist: 1.5,
    hillHaze: 0.3,
    plantHazeDensity: 1.6,
    fireflies: 0.15,
    stars: 0,
    rain: 1,
    lightning: 0,
  },
  storm: {
    desaturate: 0.7,
    darken: 0.45,
    cloudCover: 1,
    glow: 0.08,
    disc: 0,
    key: 0.18,
    fogNear: 10,
    fogFar: 70,
    mist: 1.6,
    hillHaze: 0.35,
    plantHazeDensity: 1.7,
    fireflies: 0,
    stars: 0,
    rain: 1.4,
    lightning: 1,
  },
  fog: {
    desaturate: 0.35,
    darken: 0.95,
    cloudCover: 0.4,
    glow: 0.4,
    disc: 0.35,
    key: 0.5,
    fogNear: 4,
    fogFar: 45,
    mist: 2.6,
    hillHaze: 0.45,
    plantHazeDensity: 2.6,
    fireflies: 0.4,
    stars: 0.3,
    rain: 0,
    lightning: 0,
  },
};

/** Layers a weather look on top of a time-of-day palette. */
export function applyWeather(
  base: AtmosphereParams,
  weather: WeatherKind,
): AtmosphereParams {
  if (weather === "clear") return base;
  const look = WEATHER_LOOKS[weather];
  const result: AtmosphereParams = { ...base };
  for (const key of SKY_KEYS) {
    result[key] = mute(base[key], look.desaturate, look.darken);
  }
  result.cloudShade = mute(base.cloudShade, look.desaturate, look.darken * 0.8);
  result.sunGlow = mute(base.sunGlow, look.desaturate * 0.5, 1);
  result.waterGlint = mute(base.waterGlint, look.desaturate * 0.5, 1);
  result.cloudCover = Math.max(base.cloudCover, look.cloudCover);
  result.sunGlowStrength = base.sunGlowStrength * look.glow;
  result.discOpacity = base.discOpacity * look.disc;
  result.waterGlintStrength = base.waterGlintStrength * look.glow;
  result.keyIntensity = base.keyIntensity * look.key;
  result.ambientIntensity = base.ambientIntensity * (1 + (1 - look.key) * 0.4);
  result.fogNear = Math.min(base.fogNear, look.fogNear);
  result.fogFar = Math.min(base.fogFar, look.fogFar);
  result.mistDensity = base.mistDensity * look.mist;
  result.hillHaze = base.hillHaze + look.hillHaze;
  result.plantHazeDensity = base.plantHazeDensity * look.plantHazeDensity;
  result.plantLight = base.plantLight * (0.75 + look.key * 0.25);
  result.fireflies = base.fireflies * look.fireflies;
  result.stars = base.stars * look.stars;
  result.rain = look.rain;
  result.lightning = look.lightning;
  return result;
}

export function resolveAtmosphere(
  time: TimeOfDay | SunPosition,
  weather: WeatherKind,
): AtmosphereParams {
  const base =
    typeof time === "string"
      ? ATMOSPHERE_PRESETS[time]
      : atmosphereForSun(time);
  return applyWeather(base, weather);
}

export function isTimeOfDay(value: unknown): value is TimeOfDay {
  return isOneOf(TIMES_OF_DAY, value);
}

export function isWeatherKind(value: unknown): value is WeatherKind {
  return isOneOf(WEATHER_KINDS, value);
}
