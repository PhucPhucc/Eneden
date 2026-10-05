"use client";

import { Globe, LoaderCircle, LocateFixed, MapPin, Search } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useId, useState } from "react";

import { usePlaceSearch } from "@/lib/atmosphere-queries";
import { cn } from "@/lib/utils";
import { useAtmosphereStore } from "@/store/atmosphereStore";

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

export function LocationSection() {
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
