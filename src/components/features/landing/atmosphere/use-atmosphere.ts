"use client";

import { useSyncExternalStore } from "react";

import {
  type AtmosphereParams,
  resolveAtmosphere,
  sunPosition,
  type TimeOfDay,
  timeOfDayFromSun,
  type WeatherKind,
} from "@/lib/atmosphere";
import { useLiveWeather } from "@/lib/atmosphere-queries";
import { formatLocalTime } from "@/lib/atmosphere-weather";
import { useAtmosphereStore } from "@/store/atmosphereStore";

const CLOCK_INTERVAL_MS = 30_000;

let clockNow = Date.now();
const clockListeners = new Set<() => void>();
let clockTimer: number | undefined;

function tick() {
  clockNow = Date.now();
  clockListeners.forEach((listener) => listener());
}

function subscribeToClock(listener: () => void) {
  clockListeners.add(listener);
  if (clockListeners.size === 1) {
    clockTimer = window.setInterval(tick, CLOCK_INTERVAL_MS);
    // The module may have loaded long ago on a client-side navigation.
    queueMicrotask(tick);
  }
  return () => {
    clockListeners.delete(listener);
    if (clockListeners.size === 0) window.clearInterval(clockTimer);
  };
}

/** Current time, refreshed every 30 s; null during SSR and hydration. */
function useNow() {
  return useSyncExternalStore<number | null>(
    subscribeToClock,
    () => clockNow,
    () => null,
  );
}

export type LiveStatus = "loading" | "ready" | "error";

export interface ResolvedAtmosphere {
  timeOfDay: TimeOfDay;
  weather: WeatherKind;
  params: AtmosphereParams;
  /** Whether each value follows real-world data rather than a user choice. */
  timeIsLive: boolean;
  weatherIsLive: boolean;
  live: {
    status: LiveStatus;
    timeOfDay: TimeOfDay;
    weather: WeatherKind | null;
    temperature: number | null;
    /** HH:mm at the location, or on the device until the forecast arrives. */
    localTime: string | null;
    placeName: string | null;
    source: "gps" | "city" | "ip" | "default" | null;
  };
}

/**
 * Before the forecast tells us where the visitor is, the device timezone
 * gives a rough longitude, enough to tell day from night.
 */
function approximateCoordinates(now: number) {
  const offsetHours = -new Date(now).getTimezoneOffset() / 60;
  return { lat: 10, lng: Math.max(-180, Math.min(180, offsetHours * 15)) };
}

function deviceTime(now: number) {
  const date = new Date(now);
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

/**
 * Resolves the landing sky from the visitor's preferences, the live forecast
 * and the clock. Until the clock is known (SSR) it shows the classic sunset.
 */
export function useAtmosphere(): ResolvedAtmosphere {
  const place = useAtmosphereStore((state) => state.place);
  const timeOverride = useAtmosphereStore((state) => state.timeOverride);
  const weatherOverride = useAtmosphereStore((state) => state.weatherOverride);
  const now = useNow();
  const forecast = useLiveWeather(place, now !== null);
  const data = forecast.data;

  const coordinates =
    place ?? data?.location ?? approximateCoordinates(now ?? 0);
  const sun =
    now === null
      ? null
      : sunPosition(new Date(now), coordinates.lat, coordinates.lng);
  // Half-degree steps keep the scene from re-easing on every clock tick.
  const steppedSun = sun && {
    ...sun,
    elevation: Math.round(sun.elevation * 2) / 2,
  };

  const liveTime: TimeOfDay = sun ? timeOfDayFromSun(sun) : "sunset";
  const liveWeather = data?.weather.kind ?? null;
  const timeOfDay = timeOverride ?? liveTime;
  const weather = weatherOverride ?? liveWeather ?? "clear";
  const params = resolveAtmosphere(
    timeOverride ?? steppedSun ?? "sunset",
    weather,
  );

  const placeName =
    place?.kind === "city"
      ? place.name
      : place?.kind === "gps"
        ? null
        : (data?.location.name ?? null);

  return {
    timeOfDay,
    weather,
    params,
    timeIsLive: timeOverride === null,
    weatherIsLive: weatherOverride === null,
    live: {
      status: forecast.isError ? "error" : data ? "ready" : "loading",
      timeOfDay: liveTime,
      weather: liveWeather,
      temperature: data?.weather.temperature ?? null,
      localTime:
        now === null
          ? null
          : data
            ? formatLocalTime(new Date(now), data.weather.utcOffsetSeconds)
            : deviceTime(now),
      placeName,
      source:
        place?.kind ??
        (data && data.location.source !== "query"
          ? data.location.source
          : null),
    },
  };
}
