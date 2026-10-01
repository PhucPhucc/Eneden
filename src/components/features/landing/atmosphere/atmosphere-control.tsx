"use client";

import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  Globe,
  LoaderCircle,
  LocateFixed,
  type LucideIcon,
  MapPin,
  Moon,
  RotateCcw,
  Search,
  Sun,
  Sunrise,
  Sunset,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { Popover } from "radix-ui";
import { useEffect, useId, useState } from "react";

import {
  type TimeOfDay,
  TIMES_OF_DAY,
  WEATHER_KINDS,
  type WeatherKind,
} from "@/lib/atmosphere";
import { usePlaceSearch } from "@/lib/atmosphere-queries";
import { cn } from "@/lib/utils";
import { useAtmosphereStore } from "@/store/atmosphereStore";
import { useLandingIntroStore } from "@/store/landingIntroStore";

import type { ResolvedAtmosphere } from "./use-atmosphere";

const TIME_ICONS: Record<TimeOfDay, LucideIcon> = {
  dawn: Sunrise,
  day: Sun,
  sunset: Sunset,
  night: Moon,
};

const WEATHER_ICONS: Record<WeatherKind, LucideIcon> = {
  clear: Sun,
  cloudy: Cloud,
  rain: CloudRain,
  storm: CloudLightning,
  fog: CloudFog,
};

/** Clear skies are best told by the time of day (sun or moon). */
function SummaryIcon({
  time,
  weather,
  className,
}: {
  time: TimeOfDay;
  weather: WeatherKind;
  className?: string;
}) {
  const Icon = weather === "clear" ? TIME_ICONS[time] : WEATHER_ICONS[weather];
  return <Icon aria-hidden className={className} />;
}

type LocateState = "idle" | "locating" | "denied" | "unavailable";

const SEARCH_DEBOUNCE_MS = 350;

function useDebounced(value: string) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(
      () => setDebounced(value),
      SEARCH_DEBOUNCE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [value]);
  return debounced;
}

function OptionChip({
  selected,
  icon: Icon,
  label,
  onSelect,
}: {
  selected: boolean;
  icon: LucideIcon;
  label: string;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        "flex min-h-11 w-full items-center gap-2 rounded-2xl border px-3 py-2 text-left text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent",
        selected
          ? "border-accent/70 bg-accent/15 text-white"
          : "border-white/10 bg-white/[0.03] text-white/70 hover:border-white/25 hover:text-white",
      )}
    >
      <Icon aria-hidden className="size-4 shrink-0" />
      <span className="truncate">{label}</span>
    </button>
  );
}

function LocationSection() {
  const t = useTranslations("atmosphere");
  const locale = useLocale();
  const place = useAtmosphereStore((state) => state.place);
  const setPlace = useAtmosphereStore((state) => state.setPlace);
  const [locate, setLocate] = useState<LocateState>("idle");
  const [query, setQuery] = useState("");
  const debounced = useDebounced(query);
  const search = usePlaceSearch(debounced, locale);
  const listId = useId();
  const showResults = debounced.trim().length >= 2;

  function locateDevice() {
    if (!("geolocation" in navigator)) {
      setLocate("unavailable");
      return;
    }
    setLocate("locating");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setPlace({
          kind: "gps",
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setLocate("idle");
      },
      (error) =>
        setLocate(
          error.code === error.PERMISSION_DENIED ? "denied" : "unavailable",
        ),
      { timeout: 10_000, maximumAge: 10 * 60 * 1000 },
    );
  }

  return (
    <section className="space-y-2.5">
      <h3 className="text-xs font-semibold tracking-[0.18em] text-white/50 uppercase">
        {t("locationLabel")}
      </h3>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={locateDevice}
          disabled={locate === "locating"}
          aria-pressed={place?.kind === "gps"}
          className={cn(
            "flex min-h-11 items-center gap-2 rounded-2xl border px-3 py-2 text-left text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-60",
            place?.kind === "gps"
              ? "border-accent/70 bg-accent/15 text-white"
              : "border-white/10 bg-white/[0.03] text-white/70 hover:border-white/25 hover:text-white",
          )}
        >
          {locate === "locating" ? (
            <LoaderCircle
              aria-hidden
              className="size-4 shrink-0 animate-spin"
            />
          ) : (
            <LocateFixed aria-hidden className="size-4 shrink-0" />
          )}
          <span className="truncate">
            {locate === "locating" ? t("locating") : t("useMyLocation")}
          </span>
        </button>
        <button
          type="button"
          onClick={() => {
            setPlace(null);
            setLocate("idle");
          }}
          aria-pressed={place === null}
          className={cn(
            "flex min-h-11 w-full items-center gap-2 rounded-2xl border px-3 py-2 text-left text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent",
            place === null
              ? "border-accent/70 bg-accent/15 text-white"
              : "border-white/10 bg-white/[0.03] text-white/70 hover:border-white/25 hover:text-white",
          )}
        >
          <Globe aria-hidden className="size-4 shrink-0" />
          <span className="truncate">{t("useNetworkLocation")}</span>
        </button>
      </div>
      {locate === "denied" || locate === "unavailable" ? (
        <p role="alert" className="text-xs text-amber-200/90">
          {locate === "denied" ? t("locationDenied") : t("locationUnavailable")}
        </p>
      ) : null}

      <div className="relative">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-white/40"
        />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label={t("searchLabel")}
          aria-controls={showResults ? listId : undefined}
          placeholder={t("searchPlaceholder")}
          maxLength={80}
          className="h-11 w-full rounded-2xl border border-white/10 bg-white/[0.04] pr-3 pl-9 text-base text-white placeholder:text-white/35 focus:border-accent/60 focus:outline-none sm:text-sm"
        />
      </div>
      {showResults ? (
        <div id={listId} aria-live="polite" className="space-y-1">
          {search.isPending ? (
            <p className="px-1 text-xs text-white/50">{t("searching")}</p>
          ) : search.isError ? (
            <p className="px-1 text-xs text-amber-200/90">{t("searchError")}</p>
          ) : search.data && search.data.length > 0 ? (
            <ul className="max-h-44 space-y-1 overflow-y-auto">
              {search.data.map((result) => (
                <li key={result.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setPlace({
                        kind: "city",
                        lat: result.lat,
                        lng: result.lng,
                        name: result.name,
                      });
                      setQuery("");
                      setLocate("idle");
                    }}
                    className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-white/80 outline-none hover:bg-white/[0.06] focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <MapPin
                      aria-hidden
                      className="size-4 shrink-0 text-accent"
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-white">
                        {result.name}
                      </span>
                      {result.region ? (
                        <span className="block truncate text-xs text-white/45">
                          {result.region}
                        </span>
                      ) : null}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-1 text-xs text-white/50">{t("noResults")}</p>
          )}
        </div>
      ) : null}
    </section>
  );
}

/**
 * Floating control for the landing sky: shows the live local time and
 * weather, and lets visitors pin a time of day, a weather or a location.
 */
export function AtmosphereControl({
  atmosphere,
}: {
  atmosphere: ResolvedAtmosphere;
}) {
  const t = useTranslations("atmosphere");
  const introDone = useLandingIntroStore((state) => state.phase === "done");
  const timeOverride = useAtmosphereStore((state) => state.timeOverride);
  const weatherOverride = useAtmosphereStore((state) => state.weatherOverride);
  const setTimeOverride = useAtmosphereStore((state) => state.setTimeOverride);
  const setWeatherOverride = useAtmosphereStore(
    (state) => state.setWeatherOverride,
  );
  const [open, setOpen] = useState(false);

  const { timeOfDay, weather, live } = atmosphere;
  const LiveTimeIcon = TIME_ICONS[live.timeOfDay];
  const LiveWeatherIcon = WEATHER_ICONS[live.weather ?? "clear"];
  const temperature =
    live.temperature === null
      ? null
      : t("temperature", { value: Math.round(live.temperature) });
  const placeLabel =
    live.placeName ??
    (live.source === "gps" ? t("myLocation") : t("unknownPlace"));
  const summary = [
    t(`times.${timeOfDay}`),
    t(`weathers.${weather}`),
    live.localTime,
    temperature,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <AnimatePresence>
      {introDone ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="fixed bottom-3 left-3 z-40 sm:bottom-5 sm:left-5"
        >
          <Popover.Root open={open} onOpenChange={setOpen}>
            <Popover.Trigger
              aria-label={t("trigger", { summary })}
              className="flex min-h-11 items-center gap-2 rounded-full border border-white/10 bg-background/60 py-1.5 pr-4 pl-1.5 text-sm text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_12px_30px_-12px_rgba(0,0,0,0.6)] backdrop-blur-2xl transition-colors outline-none hover:bg-background/80 focus-visible:ring-2 focus-visible:ring-accent data-[state=open]:bg-background/85"
            >
              <span className="flex size-8 items-center justify-center rounded-full bg-accent/15 text-accent">
                <SummaryIcon
                  time={timeOfDay}
                  weather={weather}
                  className="size-4"
                />
              </span>
              {live.localTime ? (
                <span className="font-medium tabular-nums">
                  {live.localTime}
                </span>
              ) : null}
              {temperature ? (
                <span className="text-white/60 tabular-nums">
                  {temperature}
                </span>
              ) : null}
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Content
                side="top"
                align="start"
                sideOffset={10}
                collisionPadding={12}
                className="dark z-50 max-h-[calc(100dvh-6rem)] w-[min(24rem,calc(100vw-1.5rem))] space-y-5 overflow-y-auto rounded-3xl border border-white/10 bg-background/90 p-4 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_24px_60px_-20px_rgba(0,0,0,0.8)] backdrop-blur-2xl outline-none sm:p-5"
              >
                <header className="space-y-1">
                  <h2 className="font-display text-lg font-semibold">
                    {t("title")}
                  </h2>
                  <p className="text-sm text-white/60">{t("description")}</p>
                </header>

                <div
                  aria-live="polite"
                  className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3"
                >
                  <MapPin
                    aria-hidden
                    className="mt-0.5 size-4 shrink-0 text-accent"
                  />
                  <div className="min-w-0 space-y-0.5 text-sm">
                    <p className="truncate font-medium">{placeLabel}</p>
                    {live.source ? (
                      <p className="text-xs text-white/45">
                        {t(`sources.${live.source}`)}
                      </p>
                    ) : null}
                    {live.status === "loading" ? (
                      <p className="text-xs text-white/60">
                        {t("weatherLoading")}
                      </p>
                    ) : live.status === "error" ? (
                      <p className="text-xs text-amber-200/90">
                        {t("weatherError")}
                      </p>
                    ) : live.weather && temperature ? (
                      <p className="text-xs text-white/70">
                        {t("now", {
                          weather: t(`weathers.${live.weather}`),
                          temperature,
                        })}
                      </p>
                    ) : null}
                    {live.localTime ? (
                      <p className="text-xs text-white/70 tabular-nums">
                        {t("localTime", { time: live.localTime })}
                      </p>
                    ) : null}
                  </div>
                </div>

                <section className="space-y-2.5">
                  <h3 className="text-xs font-semibold tracking-[0.18em] text-white/50 uppercase">
                    {t("timeLabel")}
                  </h3>
                  <div
                    role="radiogroup"
                    aria-label={t("timeLabel")}
                    className="grid grid-cols-2 gap-2"
                  >
                    <div className="col-span-2">
                      <OptionChip
                        selected={timeOverride === null}
                        icon={LiveTimeIcon}
                        label={`${t("live")} · ${t(`times.${live.timeOfDay}`)}`}
                        onSelect={() => setTimeOverride(null)}
                      />
                    </div>
                    {TIMES_OF_DAY.map((time) => (
                      <OptionChip
                        key={time}
                        selected={timeOverride === time}
                        icon={TIME_ICONS[time]}
                        label={t(`times.${time}`)}
                        onSelect={() => setTimeOverride(time)}
                      />
                    ))}
                  </div>
                </section>

                <section className="space-y-2.5">
                  <h3 className="text-xs font-semibold tracking-[0.18em] text-white/50 uppercase">
                    {t("weatherLabel")}
                  </h3>
                  <div
                    role="radiogroup"
                    aria-label={t("weatherLabel")}
                    className="grid grid-cols-2 gap-2"
                  >
                    <OptionChip
                      selected={weatherOverride === null}
                      icon={LiveWeatherIcon}
                      label={
                        live.weather
                          ? `${t("live")} · ${t(`weathers.${live.weather}`)}`
                          : t("live")
                      }
                      onSelect={() => setWeatherOverride(null)}
                    />
                    {WEATHER_KINDS.map((kind) => (
                      <OptionChip
                        key={kind}
                        selected={weatherOverride === kind}
                        icon={WEATHER_ICONS[kind]}
                        label={t(`weathers.${kind}`)}
                        onSelect={() => setWeatherOverride(kind)}
                      />
                    ))}
                  </div>
                </section>

                <LocationSection />

                <footer className="flex items-center justify-between gap-3 border-t border-white/10 pt-3">
                  <a
                    href="https://open-meteo.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-white/40 underline-offset-2 hover:text-white/70 hover:underline"
                  >
                    {t("attribution")}
                  </a>
                  {timeOverride !== null || weatherOverride !== null ? (
                    <button
                      type="button"
                      onClick={() => {
                        setTimeOverride(null);
                        setWeatherOverride(null);
                      }}
                      className="flex min-h-9 items-center gap-1.5 rounded-full px-2 text-xs text-white/70 outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <RotateCcw aria-hidden className="size-3.5" />
                      {t("resetAll")}
                    </button>
                  ) : null}
                </footer>
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
