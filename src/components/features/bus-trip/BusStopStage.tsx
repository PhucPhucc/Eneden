"use client";

import {
  BookOpenIcon,
  BusIcon,
  CheckIcon,
  SignpostIcon,
  XIcon,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { BUS_TRIP_BUS_SIDE } from "@/data/bus-trip";
import { buildRouteBoard, recordedSites } from "@/lib/bus-trip";
import { localize } from "@/lib/locale-text";
import { cn } from "@/lib/utils";
import type { BusRoute } from "@/types/bus-trip";

import { ChatTranscript } from "./AnimalChat";
import { provinceLabel } from "./bus-trip-labels";
import { BusStopHero, type Choice, DRIVE_MS } from "./BusStopHero";
import { RouteLookupPanel } from "./RouteLookupPanel";
import type { StageProps } from "./stage-props";
import { TripLeaf, TripSprig } from "./trip-art";

const PRIMARY_BUTTON =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#205c38] px-6 text-base font-semibold text-white shadow-trip-soft transition-[background-color,scale] duration-200 ease-out hover:bg-[#347b49] focus-visible:ring-4 focus-visible:ring-trip-green/40 focus-visible:outline-none active:scale-[0.98]";
const SECONDARY_BUTTON =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border-2 border-trip-earth/80 bg-trip-card px-4 text-sm font-semibold text-trip-earth shadow-trip-soft transition-[background-color,scale] duration-200 ease-out hover:bg-trip-ticket-light focus-visible:ring-4 focus-visible:ring-trip-green/40 focus-visible:outline-none active:scale-[0.98]";

/** Stage 2: pick the bus whose province the species is recorded in. */
export function BusStopStage({
  animal,
  species,
  progress,
  locale,
  onUpdate,
}: StageProps) {
  const t = useTranslations("busTrip.stop");
  const reduced = useReducedMotion();
  const name = localize(animal, "name", locale);
  const [board] = useState(() => buildRouteBoard(animal));
  const [tried, setTried] = useState<string[]>([]);
  const [choice, setChoice] = useState<Choice | null>(null);
  const [reread, setReread] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const pick = (route: BusRoute) => {
    setChoice({ route, status: "driving" });
    timer.current = window.setTimeout(() => {
      setChoice({ route, status: "arrived" });
      if (!route.correct)
        setTried((list) =>
          list.includes(route.regionSlug) ? list : [...list, route.regionSlug],
        );
    }, DRIVE_MS);
  };

  const province = choice ? provinceLabel(choice.route.regionSlug, locale) : "";
  const sites = choice
    ? recordedSites(animal, choice.route.regionSlug)
        .map((site) => localize(site, "site", locale))
        .join("; ")
    : "";

  return (
    <div className="relative flex flex-col gap-4 font-trip text-trip-earth sm:gap-6">
      <div className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <h1 className="font-trip-display text-[1.875rem] leading-[1.1] font-extrabold tracking-[-0.01em] text-balance sm:text-5xl">
            <span className="box-decoration-clone bg-[linear-gradient(transparent_56%,#ffe29a_56%,#ffe29a_90%,transparent_90%)] px-1">
              {t("title")}
            </span>
          </h1>
          <span
            aria-hidden
            className="pointer-events-none relative mt-1 shrink-0"
          >
            <TripSprig className="w-11 rotate-12 motion-safe:animate-trip-sway" />
            <TripLeaf
              tone="sun"
              className="absolute top-9 -left-2 size-4 -rotate-12 motion-safe:animate-trip-float"
            />
          </span>
        </div>
        {/* On phones the board's own hint says the same, so this line makes room for the routes. */}
        <p className="hidden max-w-prose text-[0.9375rem] leading-normal text-trip-muted sm:block sm:text-base">
          {t("lead", { name })}
        </p>
      </div>

      <BusStopHero
        animalImage={species.sprites.avatar ?? animal.heroImage}
        riderImage={species.sprites.inBus ?? animal.heroImage}
        busImage={species.sprites.busSide ?? BUS_TRIP_BUS_SIDE.src}
        stationImage={species.sprites.station}
        choice={choice}
      />
      {choice?.status === "driving" && (
        <p role="status" className="sr-only">
          {t("departing")}
        </p>
      )}

      {choice?.status === "arrived" ? (
        <motion.div
          role="status"
          initial={reduced ? false : { opacity: 0, y: 10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className={cn(
            "flex flex-col gap-3 rounded-[1.5rem] border p-5 shadow-trip-soft",
            choice.route.correct
              ? "border-trip-green/30 bg-[#eef6e4]"
              : "border-trip-rust/30 bg-[#fff1e6]",
          )}
        >
          <div className="flex items-center gap-3">
            <span
              aria-hidden
              className={cn(
                "grid size-10 shrink-0 place-items-center rounded-full text-white ring-[3px] ring-white",
                choice.route.correct ? "bg-trip-green" : "bg-trip-rust",
              )}
            >
              {choice.route.correct ? (
                <CheckIcon className="size-5.5" strokeWidth={3} />
              ) : (
                <XIcon className="size-5.5" strokeWidth={3} />
              )}
            </span>
            <h2 className="font-trip-display text-2xl leading-tight font-extrabold">
              {choice.route.correct ? t("rightTitle") : t("wrongTitle")}
            </h2>
          </div>
          {choice.route.correct ? (
            <>
              <p className="leading-normal">{t("right", { name, province })}</p>
              {sites && (
                <p className="text-sm leading-normal text-trip-muted">
                  {t("sites", { sites })}
                </p>
              )}
              <button
                type="button"
                className={cn(PRIMARY_BUTTON, "mt-1")}
                onClick={() => onUpdate({ stage: "road" })}
              >
                <BusIcon aria-hidden className="size-5" />
                {t("ride")}
              </button>
            </>
          ) : (
            <>
              <p className="leading-normal">{t("wrong", { name, province })}</p>
              <button
                type="button"
                className={cn(SECONDARY_BUTTON, "mt-1 min-h-12 text-base")}
                onClick={() => setChoice(null)}
              >
                <SignpostIcon aria-hidden className="size-5" />
                {t("backToStop")}
              </button>
            </>
          )}
        </motion.div>
      ) : (
        <RouteLookupPanel
          board={board}
          tried={tried}
          selected={choice?.route.regionSlug}
          locale={locale}
          onPick={pick}
        />
      )}

      {choice?.status !== "arrived" && (
        <div className="flex flex-col gap-3">
          <button
            type="button"
            className={cn(SECONDARY_BUTTON, "self-start")}
            aria-expanded={reread}
            onClick={() => setReread((open) => !open)}
          >
            <BookOpenIcon aria-hidden className="size-4" />
            {reread ? t("hide") : t("reread")}
          </button>
          {reread && (
            <ol className="relative flex flex-col gap-3 rounded-3xl border border-trip-earth/15 bg-trip-sand p-3 font-trip">
              <ChatTranscript
                animal={animal}
                species={species}
                asked={progress.asked ?? []}
                locale={locale}
              />
            </ol>
          )}
        </div>
      )}

      <Grass />
    </div>
  );
}

/** A low fringe of grass and flowers closing the stage. */
function Grass() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 360 36"
      preserveAspectRatio="xMidYMax slice"
      className="pointer-events-none -mb-4 h-9 w-full"
    >
      <g fill="#8dbe76">
        <path d="M0 36c20-14 40-18 70-16 30 2 50-6 80-8s60 8 90 6 70-10 120-4V36Z" />
      </g>
      <g fill="#4e8f4b">
        <path d="M18 36c-3-10-1-18 5-24 1 9-1 17-5 24Z" />
        <path d="M26 36c3-9 8-15 15-18-3 8-8 14-15 18Z" />
        <path d="M322 36c-4-12-2-21 5-28 2 10-1 20-5 28Z" />
        <path d="M332 36c3-10 9-16 17-19-3 9-9 15-17 19Z" />
        <path d="M186 36c-2-7 0-12 4-16 1 6-1 11-4 16Z" />
      </g>
      {[
        [44, 28],
        [300, 26],
        [196, 30],
      ].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          {[0, 72, 144, 216, 288].map((angle) => (
            <circle
              key={angle}
              cx={Math.cos((angle * Math.PI) / 180) * 2}
              cy={Math.sin((angle * Math.PI) / 180) * 2}
              r={2}
              fill="#fffdf6"
            />
          ))}
          <circle r={1.2} fill="#eba83b" />
        </g>
      ))}
    </svg>
  );
}
