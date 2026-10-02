import { NextResponse } from "next/server";

import {
  type AtmosphereResponse,
  DEFAULT_LOCATION,
  forecastUrl,
  locationFromHeaders,
  parseCoordinates,
  parseForecast,
} from "@/lib/atmosphere-weather";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Open-Meteo updates its current conditions every 15 minutes. */
const FORECAST_REVALIDATE_SECONDS = 600;

function jsonResponse(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    // Answers depend on the visitor's IP location, so never share them.
    headers: { "Cache-Control": "private, max-age=300" },
  });
}

/**
 * Current weather for `?lat=&lng=`, or for the visitor's approximate IP
 * location when no coordinates are given (falling back to the Mekong Delta).
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const coordinates = parseCoordinates(
    searchParams.get("lat"),
    searchParams.get("lng"),
  );
  const location = coordinates
    ? { ...coordinates, name: null, source: "query" as const }
    : (locationFromHeaders(request.headers) ?? DEFAULT_LOCATION);

  try {
    const response = await fetch(forecastUrl(location.lat, location.lng), {
      next: { revalidate: FORECAST_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(6000),
    });
    const weather = response.ok ? parseForecast(await response.json()) : null;
    if (!weather) {
      return jsonResponse({ error: { code: "WEATHER_UNAVAILABLE" } }, 502);
    }
    return jsonResponse({ location, weather } satisfies AtmosphereResponse);
  } catch {
    return jsonResponse({ error: { code: "WEATHER_UNAVAILABLE" } }, 502);
  }
}
