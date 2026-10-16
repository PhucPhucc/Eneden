"use client";

import {
  ArrowRightIcon,
  BookOpenIcon,
  BusIcon,
  CheckIcon,
  SignpostIcon,
  XIcon,
} from "lucide-react";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import Image from "@/components/ui/image";
import {
  INK_SHADOW,
  JournalHeading,
  PaperCard,
  StickerButton,
} from "@/components/ui/journal";
import { BUS_TRIP_BUS_SIDE } from "@/data/bus-trip";
import { MEKONG_MINIMAP } from "@/data/mekong-minimap";
import { buildRouteBoard, recordedSites } from "@/lib/bus-trip";
import { localize } from "@/lib/locale-text";
import { cn } from "@/lib/utils";
import type { BusRoute } from "@/types/bus-trip";

import { ChatTranscript } from "./AnimalChat";
import { provinceLabel } from "./bus-trip-labels";
import { toneOf } from "./route-tones";
import type { StageProps } from "./stage-props";

const DRIVE_MS = 1600;

type Choice = { route: BusRoute; status: "driving" | "arrived" };

/** Stage 2: pick the bus whose province the species is recorded in. */
export function BusStopStage({
  animal,
  species,
  progress,
  locale,
  onUpdate,
}: StageProps) {
  const t = useTranslations("busTrip.stop");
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
    <>
      <JournalHeading level={1}>{t("title")}</JournalHeading>
      <p>{t("lead", { name })}</p>

      <Scene
        animalImage={species.sprites.standing ?? animal.heroImage}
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
        <PaperCard
          role="status"
          className={cn(
            "flex flex-col gap-3 p-5",
            !choice.route.correct && "bg-tape",
          )}
        >
          <JournalHeading level={2} size="small">
            {choice.route.correct ? t("rightTitle") : t("wrongTitle")}
          </JournalHeading>
          {choice.route.correct ? (
            <>
              <p>{t("right", { name, province })}</p>
              {sites && <p className="text-sm">{t("sites", { sites })}</p>}
              <StickerButton
                tone="primary"
                size="lg"
                className="min-h-12 text-base"
                onClick={() => onUpdate({ stage: "road" })}
              >
                <BusIcon aria-hidden className="size-5" />
                {t("ride")}
              </StickerButton>
            </>
          ) : (
            <>
              <p>{t("wrong", { name, province })}</p>
              <StickerButton
                size="lg"
                className="min-h-12"
                onClick={() => setChoice(null)}
              >
                <SignpostIcon aria-hidden className="size-5" />
                {t("backToStop")}
              </StickerButton>
            </>
          )}
        </PaperCard>
      ) : (
        <RouteBoard
          board={board}
          tried={tried}
          disabled={choice !== null}
          locale={locale}
          onPick={pick}
        />
      )}

      {choice?.status !== "arrived" && (
        <div className="flex flex-col gap-3">
          <StickerButton
            size="sm"
            className="self-start"
            aria-expanded={reread}
            onClick={() => setReread((open) => !open)}
          >
            <BookOpenIcon aria-hidden className="size-4" />
            {reread ? t("hide") : t("reread")}
          </StickerButton>
          {reread && (
            <ol className="relative flex flex-col gap-3 rounded-3xl border-2 border-ink/20 bg-paper p-3">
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
    </>
  );
}

/** Timetable sign at the stop: one row per line, with where it goes on the delta. */
function RouteBoard({
  board,
  tried,
  disabled,
  locale,
  onPick,
}: {
  board: BusRoute[];
  tried: string[];
  disabled: boolean;
  locale: string;
  onPick: (route: BusRoute) => void;
}) {
  const t = useTranslations("busTrip.stop");
  return (
    <section
      aria-labelledby="bus-trip-board"
      className={cn(
        "overflow-hidden rounded-3xl border-2 border-ink bg-paper-card",
        INK_SHADOW.md,
      )}
    >
      <header className="flex items-center gap-3 bg-primary px-4 py-3 text-primary-foreground">
        <span className="grid size-10 shrink-0 place-items-center rounded-full border-2 border-ink bg-accent text-accent-foreground">
          <BusIcon aria-hidden className="size-5" />
        </span>
        <span className="min-w-0">
          <h2
            id="bus-trip-board"
            className="font-mono text-sm font-bold tracking-widest uppercase"
          >
            {t("board")}
          </h2>
          <span className="block text-xs text-primary-foreground/80">
            {t("hint")}
          </span>
        </span>
      </header>
      <ul className="divide-y-2 divide-dashed divide-ink/15">
        {board.map((route) => {
          const wasTried = tried.includes(route.regionSlug);
          const province = provinceLabel(route.regionSlug, locale);
          const tone = toneOf(route.regionSlug);
          return (
            <li key={route.regionSlug}>
              <button
                type="button"
                disabled={disabled}
                onClick={() => onPick(route)}
                aria-label={`${t("busNo", { number: route.busNo })}, ${t("route", { province })}${wasTried ? `, ${t("tried")}` : ""}`}
                className="group flex w-full items-center gap-3 px-3 py-3 text-left transition-colors hover:bg-tape/30 focus-visible:bg-tape/40 focus-visible:outline-none disabled:cursor-wait sm:px-4"
              >
                <span
                  className={cn(
                    "flex w-14 shrink-0 flex-col items-center rounded-xl border-2 border-ink py-1 text-white",
                    INK_SHADOW.xs,
                    "transition-transform group-hover:-translate-y-0.5",
                    tone.plate,
                    wasTried && "opacity-50 grayscale",
                  )}
                >
                  <span className="text-[0.6rem] font-semibold tracking-wider uppercase opacity-90">
                    {t("routeLabel")}
                  </span>
                  <span className="font-mono text-2xl leading-none font-black">
                    {route.busNo}
                  </span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1 text-xs text-ink/70">
                    {t("from")}
                    <ArrowRightIcon aria-hidden className="size-3" />
                  </span>
                  <span
                    className={cn(
                      "block truncate font-display text-xl font-bold",
                      wasTried && "text-ink/70 line-through",
                    )}
                  >
                    {province}
                  </span>
                  {wasTried && (
                    <span className="mt-0.5 inline-flex -rotate-2 items-center gap-1 rounded border-2 border-stamp px-1.5 text-[0.65rem] font-bold tracking-wider text-stamp uppercase">
                      <XIcon aria-hidden className="size-3" />
                      {t("tried")}
                    </span>
                  )}
                </span>
                <MiniMap regionSlug={route.regionSlug} />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** The five provinces with the line's destination coloured in. */
function MiniMap({ regionSlug }: { regionSlug: string }) {
  const { width, height, provinces } = MEKONG_MINIMAP;
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${width} ${height}`}
      className="h-16 w-20 shrink-0"
    >
      {provinces.map((province) => (
        <path
          key={province.regionSlug}
          d={province.d}
          className={
            province.regionSlug === regionSlug
              ? toneOf(regionSlug).fill
              : "fill-ink/20"
          }
          stroke="var(--paper-card)"
          strokeWidth={1.5}
        />
      ))}
    </svg>
  );
}

/**
 * The illustrated Eneden bus. Its passenger windows are see-through glass
 * over a dark cabin; once the animal boards it sits behind them, so it shows
 * only through the windows. The plate shows the chosen line.
 */
function EnedenBus({
  src,
  regionSlug,
  busNo,
  riderImage,
  boarded,
}: {
  src: string;
  regionSlug?: string;
  busNo?: string;
  riderImage: string;
  boarded: boolean;
}) {
  return (
    <div className="relative aspect-[960/587] w-44 sm:w-52">
      {/* Cabin and rider, positioned behind the window row of eneden-bus.png. */}
      <span className="absolute top-[32%] left-[12%] h-[25%] w-[60%] rounded-sm bg-emerald-950" />
      {boarded && (
        <motion.span
          className="absolute top-[29%] left-[44%] block aspect-[4/5] w-[22%] overflow-hidden rounded-t-full"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, y: [0, -3, 0] }}
          transition={{
            opacity: { delay: 0.3, duration: 0.2 },
            y: { duration: 0.35, repeat: Infinity, ease: "easeInOut" },
          }}
        >
          <Image
            src={riderImage}
            alt=""
            fill
            sizes="48px"
            className="object-cover"
          />
        </motion.span>
      )}
      <Image
        src={src}
        alt=""
        fill
        sizes="208px"
        className="object-contain"
        priority
      />
      {busNo && (
        <span
          className={cn(
            "absolute top-[77%] left-[84%] rounded-sm border border-ink px-1 font-mono text-[0.6rem] leading-tight font-bold text-white",
            toneOf(regionSlug).plate,
          )}
        >
          {busNo}
        </span>
      )}
    </div>
  );
}

/** The stop: the animal waits beside the bus, boards, and rides off right or wrong. */
/** Width of an element, kept current as it resizes (0 before layout). */
function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

/** Roadside crowns for the moving scene; two identical halves loop seamlessly. */
const ROADSIDE = [
  "size-10",
  "size-14",
  "size-12",
  "size-16",
  "size-10",
  "size-12",
];
/** Left offset of the parked bus, matching `left-[8.75rem]`. */
const BUS_LEFT = 140;
const CATCH_UP_S = 1.4;

function Scene({
  animalImage,
  riderImage,
  busImage,
  stationImage,
  choice,
}: {
  animalImage: string;
  riderImage: string;
  busImage: string;
  stationImage?: string;
  choice: Choice | null;
}) {
  const t = useTranslations("busTrip.stop");
  const [sceneRef, sceneWidth] = useWidth<HTMLDivElement>();
  const [busRef, busWidth] = useWidth<HTMLDivElement>();
  const leaving = choice !== null;
  const correct = choice?.route.correct === true;
  const wrong = choice?.status === "arrived" && !correct;
  // Right route: the bus drives until its nose leaves the frame, then the
  // camera catches up and the world scrolls past while it keeps driving.
  const cruising = correct && choice?.status === "arrived";
  const exitX = sceneWidth - BUS_LEFT - busWidth * 0.45;
  const centreX = (sceneWidth - busWidth) / 2 - BUS_LEFT;

  const busAnimate = !leaving
    ? { x: 0, y: 0, rotate: 0 }
    : cruising
      ? { x: centreX, y: [0, -2, 0], rotate: 0 }
      : correct
        ? { x: exitX, y: 0, rotate: 0 }
        : wrong
          ? { x: "34vw", y: -10, rotate: -8 }
          : { x: "75vw", y: 0, rotate: 0 };
  const busTransition = cruising
    ? {
        x: { duration: CATCH_UP_S, ease: "easeInOut" as const },
        y: { duration: 0.4, repeat: Infinity, ease: "easeInOut" as const },
      }
    : {
        duration: DRIVE_MS / 1000,
        ease: "easeIn" as const,
        delay: leaving ? 0.3 : 0,
      };

  return (
    <div
      ref={sceneRef}
      className="relative h-48 overflow-hidden rounded-2xl border-2 border-ink bg-sky-100 sm:h-56"
      aria-hidden
    >
      {/* Sky; clouds drift back once the bus is on its way. */}
      <span className="absolute top-4 right-6 size-10 rounded-full bg-amber-300" />
      <motion.div
        className="absolute top-0 left-0 flex h-24 w-[200%]"
        animate={cruising ? { x: ["0%", "-50%"] } : { x: "0%" }}
        transition={
          cruising
            ? { duration: 9, ease: "linear", repeat: Infinity }
            : { duration: 0 }
        }
      >
        {[0, 1].map((half) => (
          <span key={half} className="relative h-full w-1/2">
            <span className="absolute top-8 left-10 h-4 w-16 rounded-full bg-white/80" />
            <span className="absolute top-14 right-24 h-3 w-12 rounded-full bg-white/70" />
          </span>
        ))}
      </motion.div>

      {/* Roadside trees roll past while cruising. */}
      {cruising && (
        <motion.div
          className="absolute bottom-[4.25rem] left-0 flex w-[200%]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, x: ["0%", "-50%"] }}
          transition={{
            opacity: { duration: 0.6 },
            x: { duration: 2.4, ease: "linear", repeat: Infinity },
          }}
        >
          {[0, 1].map((half) => (
            <span key={half} className="flex w-1/2 items-end justify-around">
              {ROADSIDE.map((size, index) => (
                <span key={index} className="flex flex-col items-center">
                  <span className={cn("rounded-full bg-emerald-600", size)} />
                  <span className="-mt-1 h-4 w-1.5 bg-stone-500" />
                </span>
              ))}
            </span>
          ))}
        </motion.div>
      )}

      {/* Kerb and road; the lane markings run while the bus drives on. */}
      <div className="absolute inset-x-0 bottom-14 h-3 bg-stone-300" />
      <div className="absolute inset-x-0 bottom-0 h-14 bg-stone-600">
        <motion.div
          className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 bg-[repeating-linear-gradient(90deg,var(--color-amber-200)_0_24px,transparent_24px_48px)] opacity-80"
          animate={
            cruising
              ? { backgroundPositionX: ["0px", "-48px"] }
              : { backgroundPositionX: "0px" }
          }
          transition={
            cruising
              ? { duration: 0.3, ease: "linear", repeat: Infinity }
              : { duration: 0 }
          }
        />
      </div>

      {/* The stop (and station art) is left behind as the camera follows. */}
      <motion.div
        className="absolute inset-0"
        animate={{ x: cruising ? -sceneWidth : 0 }}
        transition={{ duration: CATCH_UP_S, ease: "easeIn" }}
      >
        {stationImage && (
          <Image
            src={stationImage}
            alt=""
            fill
            sizes="(min-width: 672px) 672px, 100vw"
            className="object-cover"
          />
        )}
        <div className="absolute bottom-[4.25rem] left-2 flex items-end gap-1">
          <SignpostIcon className="size-14 text-emerald-900" />
          <motion.div
            className="relative size-18 overflow-hidden rounded-full border-2 border-ink bg-paper-card"
            initial={false}
            animate={
              leaving
                ? { x: 56, y: 18, scale: 0.4, opacity: 0 }
                : { x: 0, y: 0, scale: 1, opacity: 1 }
            }
            transition={{ duration: 0.35 }}
          >
            <Image
              src={animalImage}
              alt=""
              fill
              sizes="72px"
              className="object-cover"
            />
          </motion.div>
        </div>
      </motion.div>

      {/* Parked right beside the animal until it boards. */}
      <motion.div
        ref={busRef}
        className="absolute bottom-5 left-[8.75rem]"
        initial={false}
        animate={busAnimate}
        transition={busTransition}
      >
        <EnedenBus
          src={busImage}
          regionSlug={choice?.route.regionSlug}
          busNo={choice?.route.busNo}
          riderImage={riderImage}
          boarded={leaving}
        />
      </motion.div>

      {choice?.status === "driving" && (
        <p className="absolute top-3 left-3 rounded-full bg-paper-card px-3 py-1 text-sm font-semibold text-ink">
          {t("departing")}
        </p>
      )}
      {choice?.status === "arrived" && (
        <span className="absolute top-3 left-3 grid size-10 place-items-center rounded-full border-2 border-ink bg-paper-card">
          {choice.route.correct ? (
            <CheckIcon className="size-6 text-primary" />
          ) : (
            <XIcon className="size-6 text-stamp" />
          )}
        </span>
      )}
    </div>
  );
}
