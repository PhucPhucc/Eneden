import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import {
  isTimeOfDay,
  isWeatherKind,
  type TimeOfDay,
  type WeatherKind,
} from "@/lib/atmosphere";
import { roundCoordinate } from "@/lib/atmosphere-weather";

/**
 * Where the landing sky takes its real-world time and weather from:
 * the network (IP) location by default, the device's GPS, or a searched city.
 */
export type AtmospherePlace =
  | { kind: "gps"; lat: number; lng: number }
  | { kind: "city"; lat: number; lng: number; name: string };

interface AtmospherePreferences {
  place: AtmospherePlace | null;
  /** Fixed time of day, or null to follow the real clock. */
  timeOverride: TimeOfDay | null;
  /** Fixed weather, or null to follow the live forecast. */
  weatherOverride: WeatherKind | null;
}

interface AtmosphereStore extends AtmospherePreferences {
  setPlace: (place: AtmospherePlace | null) => void;
  setTimeOverride: (time: TimeOfDay | null) => void;
  setWeatherOverride: (weather: WeatherKind | null) => void;
}

const DEFAULT_PREFERENCES: AtmospherePreferences = {
  place: null,
  timeOverride: null,
  weatherOverride: null,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function normalizePlace(value: unknown): AtmospherePlace | null {
  if (!isRecord(value)) return null;
  const { kind, lat, lng, name } = value;
  if (typeof lat !== "number" || typeof lng !== "number") return null;
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  if (kind === "gps") return { kind, lat, lng };
  if (kind === "city" && typeof name === "string") {
    return { kind, lat, lng, name };
  }
  return null;
}

export function normalizeAtmospherePreferences(
  value: unknown,
): AtmospherePreferences {
  if (!isRecord(value)) return DEFAULT_PREFERENCES;
  return {
    place: normalizePlace(value.place),
    timeOverride: isTimeOfDay(value.timeOverride) ? value.timeOverride : null,
    weatherOverride: isWeatherKind(value.weatherOverride)
      ? value.weatherOverride
      : null,
  };
}

export const useAtmosphereStore = create<AtmosphereStore>()(
  persist(
    (set) => ({
      ...DEFAULT_PREFERENCES,
      setPlace: (place) =>
        set({
          // Stored coarsely: the weather does not need the exact address.
          place: place && {
            ...place,
            lat: roundCoordinate(place.lat),
            lng: roundCoordinate(place.lng),
          },
        }),
      setTimeOverride: (timeOverride) => set({ timeOverride }),
      setWeatherOverride: (weatherOverride) => set({ weatherOverride }),
    }),
    {
      name: "eneden-atmosphere",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state): AtmospherePreferences => ({
        place: state.place,
        timeOverride: state.timeOverride,
        weatherOverride: state.weatherOverride,
      }),
      merge: (persisted, current) => ({
        ...current,
        ...normalizeAtmospherePreferences(persisted),
      }),
    },
  ),
);
