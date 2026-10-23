"use client";

import { BusIcon, ChevronRightIcon, FastForwardIcon } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState } from "react";

import Image from "@/components/ui/image";
import { INK_SHADOW, StickerButton, Tape } from "@/components/ui/journal";
import { BUS_ROUTES, BUS_TRIP_BUS_SIDE } from "@/data/bus-trip";
import { localize } from "@/lib/locale-text";
import { cn } from "@/lib/utils";
import type { Animal } from "@/types/animal";
import type { BusTripSpecies } from "@/types/bus-trip";

import { provinceLabel } from "./bus-trip-labels";
import { toneOf } from "./route-tones";

/**
 * Walk in, look over the board while the bus pulls in, then zoom into the
 * board: about six seconds in all.
 */
const WALK_MS = 2600;
const LOOK_MS = 2800;
const LEAVE_MS = 600;
const HIGHLIGHT_MS = 380;
/** The bus sets off this long into the look phase. */
const BUS_DELAY_S = 0.3;
const BUS_DRIVE_S = 1.5;
/** The departure board flips its lines on one after another. */
const FLAP_DELAY_S = 0.35;
const FLAP_STEP_S = 0.12;

type Phase = "walk" | "look" | "leave";

/** Paw prints along the platform, as fractions of the walk. */
const PRINTS = Array.from({ length: 9 }, (_, index) => index / 9);

/**
 * Cutscene between stage 1 and 2: the animal walks along the platform of the
 * Eneden bus station, leaving paw prints, stops under the tiled roof and
 * reads the departure board while the Eneden bus pulls in; then the camera
 * moves into the board and the stop stage takes over. Skippable, and skipped
 * for reduced motion.
 */
export function StationCutscene({
  animal,
  species,
  locale,
  onDone,
}: {
  animal: Animal;
  species: BusTripSpecies;
  locale: string;
  onDone: () => void;
}) {
  const t = useTranslations("busTrip.cutscene");
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("walk");
  const [busIn, setBusIn] = useState(false);
  const [highlight, setHighlight] = useState(-1);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  }, [onDone]);
  const name = localize(animal, "name", locale);
  const image =
    species.sprites.avatar ?? species.sprites.standing ?? animal.heroImage;
  const busImage = species.sprites.busSide ?? BUS_TRIP_BUS_SIDE.src;

  useEffect(() => {
    if (reduced) {
      done.current();
      return;
    }
    const timers = [
      window.setTimeout(() => setPhase("look"), WALK_MS),
      window.setTimeout(() => setPhase("leave"), WALK_MS + LOOK_MS),
      window.setTimeout(() => done.current(), WALK_MS + LOOK_MS + LEAVE_MS),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [reduced]);

  // While looking, the lines light up one after another.
  useEffect(() => {
    if (phase !== "look") return;
    const timer = window.setInterval(
      () => setHighlight((index) => (index + 1) % BUS_ROUTES.length),
      HIGHLIGHT_MS,
    );
    return () => window.clearInterval(timer);
  }, [phase]);

  if (reduced) return null;
  const walking = phase === "walk";

  return (
    <motion.div
      role="dialog"
      aria-modal
      aria-label={t("label")}
      // `light`: the scene is an illustration, so it keeps paper and ink colours.
      className="light fixed inset-0 z-[90] overflow-hidden bg-linear-to-b from-sky-400 via-sky-200 to-amber-100"
      style={{ transformOrigin: "50% 38%" }}
      initial={{ opacity: 0 }}
      animate={
        phase === "leave"
          ? { opacity: 0, scale: 1.2 }
          : { opacity: 1, scale: 1 }
      }
      transition={{
        duration: (phase === "leave" ? LEAVE_MS : 300) / 1000,
        ease: "easeIn",
      }}
    >
      <Sky />
      <Horizon />

      {/* Platform: tiled walkway, kerb, then the road the bus pulls in on. */}
      <div className="absolute inset-x-0 bottom-[22%] h-[12%] border-t-2 landscape:bottom-[17%] landscape:h-[9%] [@media(max-height:700px)_and_(orientation:portrait)]:bottom-[19%] [@media(max-height:700px)_and_(orientation:portrait)]:h-[11%] border-ink/50 bg-amber-100 bg-[repeating-linear-gradient(90deg,transparent_0_46px,rgb(120_80_40/0.14)_46px_48px)]">
        <span className="absolute inset-x-0 bottom-3 h-1.5 bg-[repeating-linear-gradient(90deg,var(--color-amber-400)_0_10px,transparent_10px_14px)]" />
        <span className="absolute inset-x-0 bottom-0 h-3 border-y-2 border-ink bg-stone-400" />
      </div>
      <div className="absolute inset-x-0 bottom-0 h-[22%] bg-stone-600 landscape:h-[17%] [@media(max-height:700px)_and_(orientation:portrait)]:h-[19%]">
        <span className="absolute inset-x-0 top-[45%] h-1 bg-[repeating-linear-gradient(90deg,var(--color-amber-200)_0_28px,transparent_28px_56px)] opacity-80" />
      </div>

      {/* The station: roof, sign and board, with the animal underneath. */}
      <motion.div
        className="absolute inset-x-0 top-[12%] bottom-[34%] mx-auto flex w-[min(92vw,44rem)] flex-col landscape:top-[8%] landscape:bottom-[26%] landscape:w-[min(92vw,40rem)] [@media(max-height:700px)_and_(orientation:portrait)]:bottom-[30%]"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <Roof />
        <span className="absolute top-8 bottom-0 left-[4%] w-3 rounded-t-sm border-2 border-ink bg-red-800 sm:w-4" />
        <span className="absolute top-8 right-[4%] bottom-0 w-3 rounded-t-sm border-2 border-ink bg-red-800 sm:w-4" />

        <StationSign label={t("station")} />
        <DepartureBoard highlight={highlight} locale={locale} />

        {/* Room under the board for the animal; the bench sits on the right. */}
        <div className="relative h-28 shrink-0 sm:h-32 lg:h-36 [@media(max-height:700px)_and_(orientation:portrait)]:h-24">
          <Bench />
          <PawPrints />

          <motion.div
            className="absolute bottom-0 left-[10%] z-10"
            initial={{ x: "-60vw" }}
            animate={{ x: 0 }}
            transition={{ duration: WALK_MS / 1000, ease: "linear" }}
          >
            {phase !== "walk" && <ThoughtBubble>{t("thinking")}</ThoughtBubble>}
            <motion.div
              className="relative size-20 rounded-full border-4 border-ink bg-paper-card shadow-lg sm:size-24 lg:size-28 [@media(max-height:700px)_and_(orientation:portrait)]:size-16"
              animate={
                walking
                  ? { y: [0, -10, 0], rotate: [-4, 4, -4] }
                  : { y: 0, rotate: [0, -10, -10, 6, 6, 0] }
              }
              transition={
                walking
                  ? { duration: 0.42, repeat: Infinity, ease: "easeInOut" }
                  : { duration: LOOK_MS / 1000, ease: "easeInOut" }
              }
            >
              <span className="absolute inset-0 overflow-hidden rounded-full">
                <Image
                  src={image}
                  alt=""
                  fill
                  sizes="128px"
                  className="object-cover"
                  priority
                />
              </span>
              <Tape size="sm" className="-top-2 left-1/2 -translate-x-1/2" />
            </motion.div>
            <motion.span
              className="mx-auto mt-1 block h-2 w-16 rounded-full bg-ink/25"
              animate={walking ? { scaleX: [1, 0.75, 1] } : { scaleX: 1 }}
              transition={
                walking
                  ? { duration: 0.42, repeat: Infinity, ease: "easeInOut" }
                  : { duration: 0.2 }
              }
            />
          </motion.div>
        </div>
      </motion.div>

      {/* The Eneden bus pulls in on the road once the animal has arrived. */}
      <motion.div
        aria-hidden
        className="absolute right-[4%] bottom-[3%] w-[min(46vw,17rem)] landscape:w-[min(30vw,15rem)]"
        initial={{ x: "-120vw" }}
        animate={walking ? { x: "-120vw" } : { x: 0 }}
        transition={{
          duration: BUS_DRIVE_S,
          delay: BUS_DELAY_S,
          ease: "circOut",
        }}
        onAnimationComplete={() => {
          if (!walking) setBusIn(true);
        }}
      >
        <motion.div
          className="relative aspect-[960/587]"
          animate={busIn ? { y: 0, rotate: 0 } : { y: [0, -3, 0] }}
          transition={
            busIn
              ? { type: "spring", stiffness: 300, damping: 8 }
              : { duration: 0.3, repeat: Infinity }
          }
        >
          <Image
            src={busImage}
            alt=""
            fill
            sizes="272px"
            className="object-contain"
          />
          {busIn && (
            <motion.span
              className={cn(
                INK_SHADOW.xs,
                "absolute -top-5 right-0 rotate-6 rounded-full border-2 border-ink bg-amber-300 px-2.5 py-0.5 font-display text-sm font-bold text-ink lg:text-base",
              )}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 14 }}
            >
              {t("honk")}
            </motion.span>
          )}
        </motion.div>
      </motion.div>

      <motion.p
        key={busIn ? "arrived" : "walking"}
        role="status"
        className={cn(
          INK_SHADOW.xs,
          "absolute top-4 left-4 max-w-[calc(100%-9.5rem)] -rotate-1 rounded-lg border-2 border-ink bg-paper-card px-3 py-2 text-sm font-semibold text-ink sm:text-base",
        )}
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Tape size="sm" className="-top-2.5 left-4 -rotate-6" />
        {busIn ? t("arrived") : t("walking", { name })}
      </motion.p>

      <StickerButton
        size="sm"
        className="absolute top-4 right-4"
        onClick={() => done.current()}
      >
        <FastForwardIcon aria-hidden className="size-4" />
        {t("skip")}
      </StickerButton>
    </motion.div>
  );
}

/** Sun with slowly turning rays, drifting clouds and a few birds. */
function Sky() {
  return (
    <div aria-hidden className="absolute inset-0">
      <div className="absolute top-[5%] left-[52%] size-40">
        <motion.span
          className="absolute inset-0 rounded-full bg-[repeating-conic-gradient(rgb(254_243_199/0.7)_0deg_8deg,transparent_8deg_20deg)] mask-radial-from-20% mask-radial-to-70%"
          animate={{ rotate: 360 }}
          transition={{ duration: 30, ease: "linear", repeat: Infinity }}
        />
        <span className="absolute inset-[30%] rounded-full border-2 border-amber-500/40 bg-amber-300" />
      </div>
      {[
        "top-[10%] left-[6%] h-6 w-24",
        "top-[20%] right-[8%] h-5 w-20",
        "top-[30%] left-[30%] h-4 w-14",
      ].map((place, index) => (
        <motion.span
          key={place}
          className={cn("absolute rounded-full bg-white/85", place)}
          animate={{ x: [0, index % 2 ? -24 : 24] }}
          transition={{
            duration: 6,
            ease: "easeInOut",
            repeat: Infinity,
            repeatType: "mirror",
          }}
        />
      ))}
      <motion.svg
        viewBox="0 0 80 30"
        className="absolute top-[16%] w-20 fill-none stroke-ink/70"
        strokeWidth={2}
        strokeLinecap="round"
        initial={{ left: "100%" }}
        animate={{ left: "-20%", y: [0, -12, 0, 8] }}
        transition={{ duration: 7, ease: "linear" }}
      >
        <path d="M2 10 Q7 4 12 10 Q17 4 22 10" />
        <path d="M30 22 Q34 17 38 22 Q42 17 46 22" />
        <path d="M54 6 Q59 0 64 6 Q69 0 74 6" />
      </motion.svg>
    </div>
  );
}

/** Two rows of tree crowns and a few coconut palms behind the station. */
function Horizon() {
  return (
    <div
      aria-hidden
      className="absolute inset-x-0 bottom-[34%] landscape:bottom-[26%] [@media(max-height:700px)_and_(orientation:portrait)]:bottom-[30%]"
    >
      <span className="absolute inset-x-0 bottom-0 h-20 bg-[radial-gradient(circle_at_50%_100%,var(--color-emerald-600)_58%,transparent_60%)] bg-size-[72px_80px] bg-repeat-x opacity-60" />
      <span className="absolute inset-x-0 bottom-0 h-12 bg-[radial-gradient(circle_at_50%_100%,var(--color-emerald-700)_58%,transparent_60%)] bg-size-[48px_48px] bg-position-[24px_0] bg-repeat-x" />
      <Palm className="absolute bottom-0 left-[1%] h-44 sm:h-56" />
      <Palm className="absolute bottom-0 left-[12%] hidden h-36 -scale-x-100 sm:block" />
      <Palm className="absolute right-[2%] bottom-0 h-48 -scale-x-100 sm:h-60" />
    </div>
  );
}

function Palm({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 200" className={className}>
      <path
        d="M60 200 C58 150 54 110 64 60"
        className="fill-none stroke-amber-900"
        strokeWidth={7}
        strokeLinecap="round"
      />
      <g className="fill-emerald-800">
        <path d="M64 60 C40 42 18 48 2 70 C26 56 44 56 64 60Z" />
        <path d="M64 60 C50 30 30 20 10 24 C34 32 48 42 64 60Z" />
        <path d="M64 60 C70 30 88 16 110 18 C90 28 78 40 64 60Z" />
        <path d="M64 60 C90 46 110 54 118 76 C100 62 84 58 64 60Z" />
        <path d="M64 60 C62 36 66 14 78 2 C72 22 70 40 64 60Z" />
      </g>
      <circle cx="60" cy="64" r="5" className="fill-amber-700" />
      <circle cx="68" cy="66" r="4.5" className="fill-amber-800" />
    </svg>
  );
}

/** Terracotta tiles under a ridge whose ends curl up, like a southern đình. */
function Roof() {
  const tiles = useId();
  return (
    <svg
      aria-hidden
      viewBox="0 0 400 80"
      className="relative z-20 -mx-[3%] w-[106%] shrink-0 overflow-visible"
    >
      <defs>
        <pattern
          id={tiles}
          width="14"
          height="80"
          patternUnits="userSpaceOnUse"
        >
          <rect width="14" height="80" className="fill-red-700" />
          <rect x="10" width="4" height="80" className="fill-red-900/70" />
        </pattern>
      </defs>
      <path
        d="M64 20 H336 L384 64 Q396 62 400 46 Q402 74 384 78 H16 Q-2 74 0 46 Q4 62 16 64 Z"
        fill={`url(#${tiles})`}
        className="stroke-ink"
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <path d="M16 66 H384" className="stroke-ink" strokeWidth={2} />
      <path
        d="M44 6 Q50 20 64 20 H336 Q350 20 356 6"
        className="fill-none stroke-red-950"
        strokeWidth={7}
        strokeLinecap="round"
      />
      <circle
        cx="200"
        cy="10"
        r="7"
        className="fill-amber-300 stroke-ink"
        strokeWidth={2}
      />
    </svg>
  );
}

/** Wooden plaque hanging from the roof. */
function StationSign({ label }: { label: string }) {
  return (
    <div className="relative z-10 mx-auto -mt-1 w-fit">
      <span className="absolute -top-2 left-4 h-3 w-0.5 bg-ink" />
      <span className="absolute -top-2 right-4 h-3 w-0.5 bg-ink" />
      <p
        className={cn(
          INK_SHADOW.sm,
          "mt-1 -rotate-1 rounded-md border-2 border-ink bg-amber-100 p-1",
        )}
      >
        <span className="block rounded-sm border border-dashed border-stamp px-3 py-0.5 font-display text-base font-bold tracking-wide whitespace-nowrap text-stamp uppercase sm:text-lg lg:text-2xl">
          {label}
        </span>
      </p>
    </div>
  );
}

/**
 * Split-flap departure board with the same numbers, colours and provinces
 * as the stage 2 board. Lines flip on as the scene opens; while the animal
 * reads, an arrow walks down them.
 */
function DepartureBoard({
  highlight,
  locale,
}: {
  highlight: number;
  locale: string;
}) {
  const t = useTranslations("busTrip.cutscene");
  return (
    <div
      className={cn(
        INK_SHADOW.md,
        "relative mx-[10%] mt-4 mb-2 flex max-h-[22rem] min-h-0 flex-1 flex-col rounded-xl border-2 border-ink bg-emerald-950 p-1.5 lg:p-2",
      )}
    >
      <span className="absolute -top-4 left-6 h-4 w-0.5 bg-ink" />
      <span className="absolute -top-4 right-6 h-4 w-0.5 bg-ink" />
      <p className="flex items-center justify-between gap-2 px-1.5 pb-1 font-mono text-[0.6rem] font-bold tracking-widest text-amber-300 uppercase sm:text-xs lg:pb-1.5 lg:text-sm">
        <span className="flex items-center gap-1">
          <BusIcon aria-hidden className="size-3 shrink-0 sm:size-4" />
          {t("board")}
        </span>
        <span className="flex items-center gap-1.5 text-emerald-300">
          <motion.span
            className="size-1.5 rounded-full bg-emerald-400 sm:size-2"
            animate={{ opacity: [1, 0.2, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
          />
          {t("boarding")}
        </span>
      </p>
      <ul className="flex min-h-0 flex-1 flex-col gap-1">
        {BUS_ROUTES.map((route, index) => {
          const lit = highlight === index;
          return (
            <motion.li
              key={route.regionSlug}
              className={cn(
                "relative flex min-h-5 flex-1 items-center [@media(max-height:700px)_and_(orientation:portrait)]:min-h-4 gap-2 rounded-md bg-black/35 pr-2 pl-5 transition-colors duration-200 lg:gap-3 lg:pl-7",
                lit && "bg-amber-300/20",
              )}
              style={{ transformPerspective: 400 }}
              initial={{ rotateX: -90, opacity: 0 }}
              animate={{ rotateX: 0, opacity: 1 }}
              transition={{
                delay: FLAP_DELAY_S + index * FLAP_STEP_S,
                duration: 0.35,
                ease: "backOut",
              }}
            >
              {/* The hinge line across each flap. */}
              <span className="absolute inset-x-0 top-1/2 h-px bg-black/60" />
              {lit && (
                <motion.span
                  layoutId="cutscene-route-arrow"
                  className="absolute left-0.5 text-amber-300 lg:left-1"
                  transition={{ duration: 0.2 }}
                >
                  <ChevronRightIcon
                    aria-hidden
                    strokeWidth={3}
                    className="size-4 lg:size-5"
                  />
                </motion.span>
              )}
              <span
                className={cn(
                  "relative shrink-0 rounded border border-white/50 px-1 font-mono text-[0.65rem] font-bold text-white sm:text-xs lg:px-1.5 lg:text-base",
                  toneOf(route.regionSlug).plate,
                )}
              >
                {route.busNo}
              </span>
              <span
                className={cn(
                  "relative truncate font-mono text-xs font-semibold tracking-wider uppercase sm:text-sm lg:text-lg",
                  lit ? "text-amber-300" : "text-amber-50/90",
                )}
              >
                {provinceLabel(route.regionSlug, locale)}
              </span>
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}

/** A thought, with the little bubbles trailing back to the animal's head. */
function ThoughtBubble({ children }: { children: string }) {
  return (
    <motion.div
      className="absolute bottom-[45%] left-[85%] z-20 flex items-end"
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      style={{ transformOrigin: "0% 100%" }}
      transition={{ type: "spring", stiffness: 260, damping: 18 }}
    >
      <span className="mr-0.5 mb-0 size-2 shrink-0 rounded-full border-2 border-ink bg-paper-card" />
      <span className="mr-1 mb-2 size-3 shrink-0 rounded-full border-2 border-ink bg-paper-card" />
      <p
        role="status"
        className={cn(
          INK_SHADOW.sm,
          "mb-4 w-40 rounded-[1.75rem] [@media(max-height:700px)_and_(orientation:portrait)]:mb-2 [@media(max-height:700px)_and_(orientation:portrait)]:w-36 [@media(max-height:700px)_and_(orientation:portrait)]:text-xs border-2 border-ink bg-paper-card px-3 py-2 text-center text-sm font-semibold text-ink sm:w-48 lg:w-60 lg:text-lg",
        )}
      >
        {children}
      </p>
    </motion.div>
  );
}

/** Ink paw prints stamped onto the platform as the animal passes. */
function PawPrints() {
  return (
    // Spans from the left edge of the screen to where the animal stops.
    <div
      aria-hidden
      className="absolute right-[90%] bottom-1 left-[calc(50%-50vw)] h-4"
    >
      {PRINTS.map((at, index) => (
        <motion.svg
          key={at}
          viewBox="0 0 20 20"
          className={cn(
            "absolute size-3.5 rotate-90 fill-ink/30 lg:size-4",
            index % 2 ? "bottom-0" : "bottom-2",
          )}
          style={{ left: `${at * 100}%` }}
          initial={{ opacity: 0, scale: 1.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            delay: 0.1 + at * (WALK_MS / 1000) * 0.95,
            duration: 0.15,
          }}
        >
          <ellipse cx="10" cy="13.5" rx="5" ry="4" />
          <circle cx="3.5" cy="8" r="2" />
          <circle cx="7.5" cy="4.5" r="2" />
          <circle cx="12.5" cy="4.5" r="2" />
          <circle cx="16.5" cy="8" r="2" />
        </motion.svg>
      ))}
    </div>
  );
}

function Bench() {
  return (
    <div
      aria-hidden
      className="absolute right-[9%] bottom-0 h-9 w-[28%] lg:h-11"
    >
      <span className="absolute inset-x-0 top-0 h-2.5 rounded-sm border-2 border-ink bg-amber-700" />
      <span className="absolute inset-x-1 top-3 h-2 rounded-sm border-2 border-ink bg-amber-700" />
      <span className="absolute top-4 bottom-0 left-2 w-1.5 bg-ink" />
      <span className="absolute top-4 right-2 bottom-0 w-1.5 bg-ink" />
    </div>
  );
}
