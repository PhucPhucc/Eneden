import { weatherFromWmoCode, type WeatherKind } from "@/lib/atmosphere";

/**
 * Live weather for the landing scene, fetched server-side from Open-Meteo
 * (free, keyless, CC BY 4.0). Shared by `/api/atmosphere` and its client.
 */

export type LocationSource = "query" | "ip" | "default";

export interface AtmosphereLocation {
  lat: number;
  lng: number;
  /** City name when known (IP lookups and city searches); null for GPS. */
  name: string | null;
  source: LocationSource;
}

export interface LiveWeather {
  kind: WeatherKind;
  code: number;
  temperature: number;
  /** Offset of the location's timezone from UTC, in seconds. */
  utcOffsetSeconds: number;
  timezone: string;
}

export interface AtmosphereResponse {
  location: AtmosphereLocation;
  weather: LiveWeather;
}

export interface PlaceResult {
  id: number;
  name: string;
  /** Province/state and country, for telling same-named places apart. */
  region: string;
  lat: number;
  lng: number;
}

/** Shown when neither coordinates nor an IP location are available. */
export const DEFAULT_LOCATION: AtmosphereLocation = {
  lat: 10.0452,
  lng: 105.7469,
  name: "Cần Thơ",
  source: "default",
};

/** ~1 km: precise enough for weather, coarse enough to share a cache entry. */
export function roundCoordinate(value: number) {
  return Math.round(value * 100) / 100;
}

export function parseCoordinates(
  lat: string | null | undefined,
  lng: string | null | undefined,
): { lat: number; lng: number } | null {
  if (!lat || !lng) return null;
  const latitude = Number(lat);
  const longitude = Number(lng);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null;
  return { lat: roundCoordinate(latitude), lng: roundCoordinate(longitude) };
}

export function forecastUrl(lat: number, lng: number) {
  const params = new URLSearchParams({
    latitude: String(roundCoordinate(lat)),
    longitude: String(roundCoordinate(lng)),
    current: "temperature_2m,weather_code",
    timezone: "auto",
  });
  return `https://api.open-meteo.com/v1/forecast?${params}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function parseForecast(body: unknown): LiveWeather | null {
  if (!isRecord(body) || !isRecord(body.current)) return null;
  const code = body.current.weather_code;
  const temperature = body.current.temperature_2m;
  if (typeof code !== "number" || typeof temperature !== "number") return null;
  return {
    kind: weatherFromWmoCode(code),
    code,
    temperature,
    utcOffsetSeconds:
      typeof body.utc_offset_seconds === "number" ? body.utc_offset_seconds : 0,
    timezone: typeof body.timezone === "string" ? body.timezone : "UTC",
  };
}

export const PLACE_QUERY_MIN = 2;
export const PLACE_QUERY_MAX = 80;

export function geocodeUrl(query: string, language: string) {
  const params = new URLSearchParams({
    name: query,
    count: "6",
    language,
    format: "json",
  });
  return `https://geocoding-api.open-meteo.com/v1/search?${params}`;
}

export function parsePlaces(body: unknown): PlaceResult[] {
  if (!isRecord(body) || !Array.isArray(body.results)) return [];
  return body.results.flatMap((item): PlaceResult[] => {
    if (!isRecord(item)) return [];
    const { id, name, latitude, longitude, admin1, country } = item;
    if (
      typeof id !== "number" ||
      typeof name !== "string" ||
      typeof latitude !== "number" ||
      typeof longitude !== "number"
    ) {
      return [];
    }
    const region = [admin1, country]
      .filter((part): part is string => typeof part === "string" && !!part)
      .join(", ");
    return [{ id, name, region, lat: latitude, lng: longitude }];
  });
}

/**
 * Reads the visitor's approximate location from Vercel's edge geolocation
 * headers. Returns null locally and on other hosts.
 */
export function locationFromHeaders(
  headers: Headers,
): AtmosphereLocation | null {
  const coordinates = parseCoordinates(
    headers.get("x-vercel-ip-latitude"),
    headers.get("x-vercel-ip-longitude"),
  );
  if (!coordinates) return null;
  const city = headers.get("x-vercel-ip-city");
  let name: string | null = null;
  if (city) {
    try {
      name = decodeURIComponent(city);
    } catch {
      name = city;
    }
  }
  return { ...coordinates, name, source: "ip" };
}

/** Wall-clock time at a UTC offset, formatted as HH:mm. */
export function formatLocalTime(now: Date, utcOffsetSeconds: number) {
  const shifted = new Date(now.getTime() + utcOffsetSeconds * 1000);
  const hours = String(shifted.getUTCHours()).padStart(2, "0");
  const minutes = String(shifted.getUTCMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}
