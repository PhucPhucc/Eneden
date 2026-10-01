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

/** The original hand-tuned look of the landing page. */
const SUNSET: AtmosphereParams = {
  sunElevation: 0.069,
  skyHorizonSun: [1.12, 0.68, 0.3],
  skyHorizonAway: [0.86, 0.44, 0.4],
  skyLowSun: [1.0, 0.45, 0.3],
  skyLowAway: [0.74, 0.34, 0.4],
  skyMid: [0.76, 0.32, 0.44],
  skyHigh: [0.42, 0.21, 0.4],
  skyUpper: [0.19, 0.1, 0.29],
  skyZenith: [0.07, 0.045, 0.16],
  sunGlow: [1.0, 0.58, 0.28],
  sunGlowStrength: 1,
  cloudCover: 0,
  cloudShade: [0.36, 0.13, 0.24],
  cloudLit: [0.9, 0.36, 0.38],
  stars: 0,
  discCore: [1.2, 0.95, 0.7],
  discEdge: [1.0, 0.5, 0.22],
  discOpacity: 1,
  fog: [0.46, 0.25, 0.33],
  fogNear: 40,
  fogFar: 150,
  mist: [0.52, 0.29, 0.4],
  mistSun: [1.05, 0.62, 0.34],
  mistDensity: 1,
  hillRim: [0.55, 0.24, 0.12],
  hillMist: [0.42, 0.22, 0.32],
  hillLift: [0, 0, 0],
  hillHaze: 0,
  plantRim: [1.0, 0.62, 0.26],
  plantHaze: [0.5, 0.28, 0.36],
  plantLight: 1,
  plantHazeDensity: 1,
  craneRim: [1.0, 0.6, 0.28],
  ambient: [1.0, 0.851, 0.722],
  ambientIntensity: 0.35,
  hemiSky: [0.965, 0.655, 0.416],
  hemiGround: [0.078, 0.125, 0.165],
  hemiIntensity: 0.6,
  keyLight: [1.0, 0.698, 0.478],
  keyIntensity: 2.4,
  fillLight: [0.624, 0.714, 1.0],
  fillIntensity: 0.5,
  waterGlint: [1.0, 0.62, 0.28],
  waterGlintStrength: 1,
  fireflies: 1,
  rain: 0,
  lightning: 0,
  gradeShadows: [0.92, 0.86, 1.1],
  gradeHighlights: [1.04, 0.98, 0.92],
  exposure: 1,
};

/** Cool pastel daybreak: rose and peach under a fading indigo. */
const DAWN: AtmosphereParams = {
  ...SUNSET,
  sunElevation: 0.085,
  skyHorizonSun: [1.1, 0.8, 0.56],
  skyHorizonAway: [0.78, 0.62, 0.7],
  skyLowSun: [1.0, 0.62, 0.55],
  skyLowAway: [0.68, 0.52, 0.66],
  skyMid: [0.6, 0.46, 0.68],
  skyHigh: [0.36, 0.36, 0.64],
  skyUpper: [0.18, 0.22, 0.5],
  skyZenith: [0.07, 0.1, 0.3],
  sunGlow: [1.0, 0.74, 0.5],
  sunGlowStrength: 0.85,
  cloudCover: 0.05,
  cloudShade: [0.4, 0.3, 0.44],
  cloudLit: [1.0, 0.68, 0.62],
  stars: 0.12,
  discCore: [1.25, 1.08, 0.85],
  discEdge: [1.0, 0.64, 0.42],
  fog: [0.5, 0.42, 0.54],
  mist: [0.68, 0.6, 0.72],
  mistSun: [1.05, 0.8, 0.58],
  mistDensity: 1.3,
  hillRim: [0.42, 0.28, 0.22],
  hillMist: [0.48, 0.4, 0.54],
  plantRim: [1.0, 0.74, 0.48],
  plantHaze: [0.55, 0.46, 0.58],
  plantLight: 1.2,
  craneRim: [1.0, 0.72, 0.5],
  ambient: [1.0, 0.9, 0.84],
  ambientIntensity: 0.4,
  hemiSky: [0.97, 0.76, 0.63],
  hemiGround: [0.1, 0.13, 0.19],
  hemiIntensity: 0.65,
  keyLight: [1.0, 0.78, 0.6],
  keyIntensity: 2.2,
  fillLight: [0.66, 0.72, 1.0],
  fillIntensity: 0.55,
  waterGlint: [1.0, 0.75, 0.52],
  waterGlintStrength: 0.9,
  fireflies: 0.3,
  gradeShadows: [0.95, 0.9, 1.08],
  gradeHighlights: [1.04, 1.0, 0.95],
};

/**
 * Humid delta daylight: a hazy, slightly muted blue so the light page text
 * keeps its contrast against the sky.
 */
const DAY: AtmosphereParams = {
  ...SUNSET,
  sunElevation: 0.3,
  skyHorizonSun: [0.74, 0.73, 0.68],
  skyHorizonAway: [0.5, 0.57, 0.65],
  skyLowSun: [0.56, 0.61, 0.68],
  skyLowAway: [0.4, 0.5, 0.64],
  skyMid: [0.28, 0.42, 0.66],
  skyHigh: [0.16, 0.31, 0.62],
  skyUpper: [0.08, 0.2, 0.52],
  skyZenith: [0.04, 0.11, 0.4],
  sunGlow: [1.0, 0.95, 0.84],
  sunGlowStrength: 0.6,
  cloudCover: 0.15,
  cloudShade: [0.5, 0.56, 0.66],
  cloudLit: [0.82, 0.83, 0.85],
  stars: 0,
  discCore: [1.3, 1.26, 1.12],
  discEdge: [1.0, 0.94, 0.8],
  fog: [0.56, 0.66, 0.76],
  fogNear: 30,
  fogFar: 160,
  mist: [0.55, 0.62, 0.7],
  mistSun: [1.0, 0.97, 0.9],
  mistDensity: 0.7,
  hillRim: [0.16, 0.16, 0.1],
  hillMist: [0.36, 0.46, 0.56],
  hillLift: [0.04, 0.07, 0.05],
  hillHaze: 0.05,
  plantRim: [0.62, 0.62, 0.36],
  plantHaze: [0.36, 0.45, 0.56],
  plantLight: 1.9,
  craneRim: [0.36, 0.36, 0.3],
  ambient: [1.0, 1.0, 1.0],
  ambientIntensity: 0.75,
  hemiSky: [0.78, 0.87, 1.0],
  hemiGround: [0.2, 0.25, 0.16],
  hemiIntensity: 1,
  keyLight: [1.0, 0.96, 0.88],
  keyIntensity: 2.8,
  fillLight: [0.62, 0.71, 1.0],
  fillIntensity: 0.6,
  waterGlint: [1.0, 0.95, 0.85],
  waterGlintStrength: 0.6,
  fireflies: 0,
  gradeShadows: [0.97, 0.99, 1.03],
  gradeHighlights: [1.02, 1.0, 0.97],
  exposure: 0.84,
};

/** Moonlit marsh: deep navy sky, stars and more fireflies. */
const NIGHT: AtmosphereParams = {
  ...SUNSET,
  sunElevation: 0.2,
  skyHorizonSun: [0.13, 0.15, 0.26],
  skyHorizonAway: [0.07, 0.08, 0.15],
  skyLowSun: [0.08, 0.1, 0.2],
  skyLowAway: [0.045, 0.055, 0.12],
  skyMid: [0.032, 0.042, 0.095],
  skyHigh: [0.022, 0.03, 0.072],
  skyUpper: [0.013, 0.019, 0.052],
  skyZenith: [0.007, 0.011, 0.032],
  sunGlow: [0.55, 0.65, 0.9],
  sunGlowStrength: 0.35,
  cloudCover: 0,
  cloudShade: [0.05, 0.06, 0.1],
  cloudLit: [0.25, 0.3, 0.45],
  stars: 1,
  discCore: [1.1, 1.12, 1.2],
  discEdge: [0.75, 0.8, 0.95],
  discOpacity: 0.9,
  fog: [0.05, 0.06, 0.11],
  fogNear: 30,
  fogFar: 140,
  mist: [0.12, 0.14, 0.22],
  mistSun: [0.45, 0.52, 0.7],
  mistDensity: 0.8,
  hillRim: [0.1, 0.12, 0.2],
  hillMist: [0.06, 0.07, 0.13],
  plantRim: [0.35, 0.42, 0.6],
  plantHaze: [0.07, 0.08, 0.14],
  plantLight: 0.6,
  craneRim: [0.3, 0.4, 0.65],
  ambient: [0.55, 0.62, 0.85],
  ambientIntensity: 0.25,
  hemiSky: [0.3, 0.38, 0.6],
  hemiGround: [0.03, 0.04, 0.07],
  hemiIntensity: 0.4,
  keyLight: [0.7, 0.78, 1.0],
  keyIntensity: 0.9,
  fillLight: [0.45, 0.5, 0.8],
  fillIntensity: 0.3,
  waterGlint: [0.75, 0.82, 1.0],
  waterGlintStrength: 0.5,
  fireflies: 1.4,
  gradeShadows: [0.9, 0.94, 1.12],
  gradeHighlights: [0.98, 1.0, 1.05],
  exposure: 0.95,
};

export const ATMOSPHERE_PRESETS: Record<TimeOfDay, AtmosphereParams> = {
  dawn: DAWN,
  day: DAY,
  sunset: SUNSET,
  night: NIGHT,
};

function mix(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function mixRgb(a: Rgb, b: Rgb, t: number): Rgb {
  return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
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
        ? mix(a, b, t)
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

function smoothstep(edge0: number, edge1: number, value: number) {
  const t = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Continuous look for a real sun position, so the sky warms and darkens
 * gradually through the golden hour instead of snapping between presets.
 */
export function atmosphereForSun({
  elevation,
  morning,
}: SunPosition): AtmosphereParams {
  const golden = morning ? DAWN : SUNSET;
  if (elevation >= 4) {
    return lerpAtmosphere(golden, DAY, smoothstep(4, 16, elevation));
  }
  return lerpAtmosphere(NIGHT, golden, smoothstep(-10, -2, elevation));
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
  return (TIMES_OF_DAY as readonly unknown[]).includes(value);
}

export function isWeatherKind(value: unknown): value is WeatherKind {
  return (WEATHER_KINDS as readonly unknown[]).includes(value);
}
