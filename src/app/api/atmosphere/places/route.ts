import { NextResponse } from "next/server";

import {
  geocodeUrl,
  parsePlaces,
  PLACE_QUERY_MAX,
  PLACE_QUERY_MIN,
} from "@/lib/atmosphere-weather";

export const runtime = "nodejs";

/** City search for the landing page's weather location picker. */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim() ?? "";
  const language = searchParams.get("locale") === "en" ? "en" : "vi";

  if (query.length < PLACE_QUERY_MIN || query.length > PLACE_QUERY_MAX) {
    return NextResponse.json(
      { error: { code: "INVALID_QUERY" } },
      { status: 400 },
    );
  }

  try {
    const response = await fetch(geocodeUrl(query, language), {
      next: { revalidate: 86_400 },
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) throw new Error(`Geocoding ${response.status}`);
    return NextResponse.json(
      { places: parsePlaces(await response.json()) },
      { headers: { "Cache-Control": "public, max-age=3600" } },
    );
  } catch {
    return NextResponse.json(
      { error: { code: "GEOCODING_UNAVAILABLE" } },
      { status: 502 },
    );
  }
}
