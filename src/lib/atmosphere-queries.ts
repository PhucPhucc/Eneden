import { useQuery } from "@tanstack/react-query";

import type { AtmosphereResponse, PlaceResult } from "@/lib/atmosphere-weather";
import type { AtmospherePlace } from "@/store/atmosphereStore";

export const atmosphereKeys = {
  weather: (place: AtmospherePlace | null) =>
    place
      ? (["atmosphere", "weather", place.lat, place.lng] as const)
      : (["atmosphere", "weather", "ip"] as const),
  places: (query: string, locale: string) =>
    ["atmosphere", "places", locale, query] as const,
};

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} → ${response.status}`);
  return (await response.json()) as T;
}

/** Live weather at the chosen place, or at the visitor's IP location. */
export function useLiveWeather(place: AtmospherePlace | null, enabled = true) {
  return useQuery({
    queryKey: atmosphereKeys.weather(place),
    queryFn: () =>
      getJson<AtmosphereResponse>(
        place
          ? `/api/atmosphere?lat=${place.lat}&lng=${place.lng}`
          : "/api/atmosphere",
      ),
    enabled,
    staleTime: 10 * 60 * 1000,
    refetchInterval: 15 * 60 * 1000,
  });
}

export function usePlaceSearch(query: string, locale: string) {
  const trimmed = query.trim();
  return useQuery({
    queryKey: atmosphereKeys.places(trimmed.toLowerCase(), locale),
    queryFn: async () =>
      (
        await getJson<{ places: PlaceResult[] }>(
          `/api/atmosphere/places?q=${encodeURIComponent(trimmed)}&locale=${locale}`,
        )
      ).places,
    enabled: trimmed.length >= 2,
    staleTime: 60 * 60 * 1000,
  });
}
