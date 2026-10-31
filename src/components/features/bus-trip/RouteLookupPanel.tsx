"use client";

import { ArrowRightIcon, BusIcon, ChevronRightIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { CSSProperties } from "react";

import { MEKONG_MINIMAP } from "@/data/mekong-minimap";
import { cn } from "@/lib/utils";
import type { BusRoute } from "@/types/bus-trip";

import { provinceLabel } from "./bus-trip-labels";
import { toneOf } from "./route-tones";
import { TripLeaf, TripSprig } from "./trip-art";

/** Timetable at the stop: one card per line, with where it goes on the delta. */
export function RouteLookupPanel({
  board,
  tried,
  selected,
  locale,
  onPick,
}: {
  board: BusRoute[];
  tried: string[];
  /** The line the animal is riding right now; locks the board while it drives. */
  selected?: string;
  locale: string;
  onPick: (route: BusRoute) => void;
}) {
  const t = useTranslations("busTrip.stop");
  return (
    <section
      aria-labelledby="bus-trip-board"
      className="overflow-hidden rounded-[1.5rem] border border-[#e9dac2] bg-[#fbf3e3] shadow-trip"
    >
      <header className="relative flex items-center gap-3 overflow-hidden bg-[#205c38] px-3.5 py-2.5 sm:gap-3.5 sm:px-4 sm:py-4">
        <TripLeaf
          tone="leaf"
          className="pointer-events-none absolute -top-3 right-6 size-14 rotate-[100deg] opacity-45"
        />
        <TripSprig className="pointer-events-none absolute -right-2 -bottom-2 w-14 opacity-50 [&_path]:fill-[#4f9a5f] [&_path]:stroke-[#4f9a5f]" />
        <span className="relative grid size-10 shrink-0 place-items-center rounded-full bg-[#ffe29a] text-trip-earth shadow-[0_4px_10px_-4px_rgb(0_0_0/0.45)] ring-4 ring-white/12 sm:size-13">
          <BusIcon
            aria-hidden
            className="size-5 sm:size-6.5"
            strokeWidth={2.2}
          />
        </span>
        <span className="relative min-w-0">
          <h2
            id="bus-trip-board"
            className="font-trip text-[0.95rem] leading-snug font-extrabold tracking-[0.08em] text-white uppercase"
          >
            {t("board")}
          </h2>
          <span className="mt-0.5 block text-[13px] text-[#cfe8bf] sm:text-sm">
            {t("hint")}
          </span>
        </span>
      </header>
      <ul className="flex flex-col gap-2 p-2 sm:gap-2.5 sm:p-3">
        {board.map((route) => (
          <li key={route.regionSlug}>
            <RouteCard
              route={route}
              locale={locale}
              tried={tried.includes(route.regionSlug)}
              selected={selected === route.regionSlug}
              locked={selected !== undefined}
              onPick={onPick}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

function RouteCard({
  route,
  locale,
  tried,
  selected,
  locked,
  onPick,
}: {
  route: BusRoute;
  locale: string;
  tried: boolean;
  selected: boolean;
  locked: boolean;
  onPick: (route: BusRoute) => void;
}) {
  const t = useTranslations("busTrip.stop");
  const province = provinceLabel(route.regionSlug, locale);
  const tone = toneOf(route.regionSlug);
  return (
    <button
      type="button"
      disabled={locked}
      onClick={() => onPick(route)}
      aria-label={`${t("busNo", { number: route.busNo })}, ${t("route", { province })}${tried ? `, ${t("tried")}` : ""}`}
      aria-pressed={selected}
      style={{ "--tone": tone.hex } as CSSProperties}
      className={cn(
        "group flex min-h-16 w-full items-center gap-2.5 rounded-[1.125rem] border border-[#e9dac2] bg-trip-card p-2 text-left shadow-trip-soft sm:min-h-19 sm:gap-3 sm:p-3",
        "transition-[scale,border-color,background-color,box-shadow,opacity] duration-200 ease-out",
        "hover:border-(--tone)/60 active:scale-[0.98] focus-visible:ring-4 focus-visible:ring-(--tone)/35 focus-visible:outline-none",
        "disabled:cursor-wait",
        selected &&
          "border-(--tone) bg-[color-mix(in_oklab,var(--tone)_10%,#fffcf5)] ring-2 ring-(--tone)",
        locked && !selected && "opacity-55",
      )}
    >
      <RouteNumberBadge
        busNo={route.busNo}
        label={t("routeLabel")}
        regionSlug={route.regionSlug}
        dimmed={tried}
      />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1 text-xs font-medium text-trip-muted">
          {t("from")}
          <ArrowRightIcon aria-hidden className="size-3" />
        </span>
        <span
          className={cn(
            "block truncate font-trip-display text-[1.375rem] leading-tight font-extrabold text-trip-earth",
            tried && "text-trip-muted line-through decoration-trip-rust/60",
          )}
        >
          {province}
        </span>
        {tried && (
          <span className="mt-0.5 inline-flex -rotate-2 items-center gap-1 rounded-md border-[1.5px] border-trip-rust px-1.5 text-[0.65rem] font-bold tracking-wider text-trip-rust uppercase">
            <XIcon aria-hidden className="size-3" />
            {t("tried")}
          </span>
        )}
      </span>
      <RouteMiniMap regionSlug={route.regionSlug} />
      <ChevronRightIcon
        aria-hidden
        className="-ml-1 size-5 shrink-0 text-trip-muted transition-transform duration-200 group-hover:translate-x-0.5 group-disabled:translate-x-0"
      />
    </button>
  );
}

/** The line's coloured plate: "TUYẾN" over the bus number. */
function RouteNumberBadge({
  busNo,
  label,
  regionSlug,
  dimmed,
}: {
  busNo: string;
  label: string;
  regionSlug: string;
  dimmed: boolean;
}) {
  const tone = toneOf(regionSlug);
  return (
    <span
      className={cn(
        "flex size-12 shrink-0 flex-col items-center justify-center rounded-[0.875rem] shadow-[inset_0_-3px_0_rgb(0_0_0/0.14),0_3px_8px_-4px_rgb(73_48_31/0.5)] sm:size-15",
        tone.plate,
        tone.text,
        tone.text === "text-white" && "[text-shadow:0_1px_1px_rgb(0_0_0/0.25)]",
        dimmed && "opacity-50 grayscale",
      )}
    >
      <span className="text-[0.625rem] leading-none font-bold tracking-[0.14em] uppercase">
        {label}
      </span>
      <span className="mt-0.5 text-[1.375rem] leading-none font-extrabold tabular-nums sm:text-[1.625rem]">
        {busNo}
      </span>
    </span>
  );
}

/** The five provinces with the line's destination coloured in. */
function RouteMiniMap({ regionSlug }: { regionSlug: string }) {
  const { width, height, provinces } = MEKONG_MINIMAP;
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${width} ${height}`}
      className="h-11 w-14 shrink-0 sm:h-14 sm:w-18"
    >
      {provinces.map((province) => (
        <path
          key={province.regionSlug}
          d={province.d}
          className={
            province.regionSlug === regionSlug
              ? toneOf(regionSlug).fill
              : "fill-[#d9c7a6]"
          }
          stroke="#fffcf5"
          strokeWidth={1.5}
        />
      ))}
    </svg>
  );
}
