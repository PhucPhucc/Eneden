"use client";

import {
  ChevronLeftIcon,
  ChevronRightIcon,
  FlameIcon,
  PauseIcon,
  PlayIcon,
} from "lucide-react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { BUS_TRIP_ROAD } from "@/data/bus-trip";
import {
  BUS_Y,
  createRoad,
  type RoadEvent,
  type RoadState,
  steer,
  stepRoad,
} from "@/lib/bus-trip";
import { localize } from "@/lib/locale-text";
import { randomSeed } from "@/lib/seeded-random";

import { useAdventurePhase } from "../games/adventure/use-adventure";
import { useGameCanvas } from "../games/adventure/use-game-canvas";
import { drawRoad, type Popup, type RoadSprites } from "./road-renderer";
import { RoadStatusPanel } from "./RoadHud";
import { RoadBanner, RoadEnd, RoadIntro, RoadPaused } from "./RoadOverlays";
import type { StageProps } from "./stage-props";

const config = BUS_TRIP_ROAD;
/**
 * Finger travel that counts as a swipe. It fires during the drag, not on
 * release, so a flick changes lane the moment it is long enough; a longer
 * drag keeps going lane by lane.
 */
const SWIPE_PX = 24;
const keyDirection: Record<string, -1 | 1> = {
  ArrowLeft: -1,
  a: -1,
  A: -1,
  ArrowRight: 1,
  d: 1,
  D: 1,
};

/** Loads the species' item and bus art; missing art falls back to tokens. */
function useRoadSprites(species: StageProps["species"]): RoadSprites {
  const sprites = useMemo<RoadSprites>(() => {
    if (typeof window === "undefined") return { items: new Map() };
    const load = (src?: string) => {
      if (!src) return undefined;
      const image = new Image();
      image.decoding = "async";
      image.src = src;
      return image;
    };
    return {
      bus: load(species.sprites.busTop),
      road: load(species.sprites.road),
      items: new Map(
        species.items.flatMap((item) => {
          const image = load(item.imageUrl);
          return image ? [[item.id, image] as const] : [];
        }),
      ),
    };
  }, [species]);
  return sprites;
}

/** Stage 3: a 30-second drive collecting the species' food. */
export function RoadStage({
  animal,
  species,
  progress,
  locale,
  onUpdate,
}: StageProps) {
  const t = useTranslations("busTrip.road");
  const tGame = useTranslations("game.adventure");
  const calm = useReducedMotion() ?? false;
  const name = localize(animal, "name", locale);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [initial] = useState(() =>
    createRoad(config, species.items, progress.seed),
  );
  const state = useRef<RoadState>(initial);
  const popups = useRef<Popup[]>([]);
  const flash = useRef(0);
  const swipe = useRef<{ x: number; id: number; swiped: boolean } | null>(null);
  // The canvas draws in the trip's Inter once the page has resolved it.
  const font = useRef("system-ui, sans-serif");
  useEffect(() => {
    if (canvas.current)
      font.current =
        getComputedStyle(canvas.current).fontFamily || font.current;
  }, []);
  const sprites = useRoadSprites(species);
  const names = useMemo(
    () =>
      new Map(
        species.items.map((item) => [item.id, localize(item, "name", locale)]),
      ),
    [species.items, locale],
  );
  const foods = species.items
    .filter((item) => item.kind === "food")
    .map((item) => localize(item, "name", locale))
    .join(", ");

  const { phase, setPhase, togglePause } = useAdventurePhase(() => {});
  const [hud, setHud] = useState({
    score: 0,
    seconds: config.durationSeconds,
    streak: 0,
  });
  const [result, setResult] = useState<RoadState | null>(null);
  useEffect(() => {
    if (phase === "play") canvas.current?.focus();
  }, [phase]);

  function start(seed = randomSeed()) {
    state.current = createRoad(config, species.items, seed);
    popups.current = [];
    setResult(null);
    setPhase("banner");
  }

  const move = (direction: -1 | 1) => {
    if (phase === "play") state.current = steer(state.current, direction);
  };

  const handle = (event: RoadEvent, s: RoadState) => {
    if (event.kind === "collect") {
      popups.current.push({
        lane: Math.round(s.busX),
        y: BUS_Y - 10,
        points: event.points,
        kind: event.item,
        streak: event.streak,
        life: 1,
      });
      if (event.points < 0) flash.current = 1;
      navigator.vibrate?.(event.points < 0 ? 60 : 15);
    }
    if (event.kind === "finished") {
      setResult(s);
      setPhase("end");
    }
  };

  const frame = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      width: number,
      height: number,
      dt: number,
    ) => {
      if (dt > 0 && phase === "play") {
        state.current = stepRoad(config, state.current, dt);
        for (const event of state.current.events) handle(event, state.current);
      }
      if (dt > 0) {
        flash.current = Math.max(0, flash.current - dt * 3);
        popups.current = popups.current
          .map((popup) => ({
            ...popup,
            y: popup.y - 18 * dt,
            life: popup.life - dt * 1.4,
          }))
          .filter((popup) => popup.life > 0);
      }
      const s = state.current;
      const seconds = Math.ceil(config.durationSeconds - s.time);
      setHud((old) =>
        old.score === s.score &&
        old.seconds === seconds &&
        old.streak === s.streak
          ? old
          : { score: s.score, seconds, streak: s.streak },
      );
      drawRoad(ctx, width, height, {
        state: s,
        names,
        sprites,
        popups: popups.current,
        flash: flash.current,
        font: font.current,
        calm,
      });
    },
    // `handle` only touches refs and stable setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [phase, names, sprites, calm],
  );
  useGameCanvas(canvas, phase === "play" || phase === "banner", frame);

  return (
    // The road runs top to bottom, so the game takes the rest of the screen
    // below the page header instead of a fixed 16:9 box.
    <div className="flex h-[calc(100svh-7.5rem)] min-h-[34rem] flex-col gap-3 font-trip sm:h-[calc(100svh-8.5rem)]">
      <RoadStatusPanel
        name={name}
        image={
          species.sprites.avatar ?? species.sprites.standing ?? animal.heroImage
        }
        cutout={!!species.sprites.standing}
        seconds={hud.seconds}
        score={hud.score}
        progress={1 - hud.seconds / config.durationSeconds}
      />
      <div className="relative min-h-0 flex-1 overflow-hidden rounded-[24px] bg-[#4d8a48] shadow-trip ring-1 ring-trip-earth/20">
        <canvas
          ref={canvas}
          tabIndex={0}
          aria-label={t("canvasLabel")}
          onKeyDown={(event) => {
            if (event.key === "Escape" || event.key === "p") {
              togglePause();
              return;
            }
            const direction = keyDirection[event.key];
            if (!direction) return;
            event.preventDefault();
            move(direction);
          }}
          onPointerDown={(event) => {
            // Keep the pointer even when the finger leaves the canvas mid-swipe.
            try {
              event.currentTarget.setPointerCapture(event.pointerId);
            } catch {
              // Not every browser allows capture here; the swipe still works inside the canvas.
            }
            swipe.current = {
              x: event.clientX,
              id: event.pointerId,
              swiped: false,
            };
          }}
          onPointerMove={(event) => {
            const begin = swipe.current;
            if (!begin || begin.id !== event.pointerId) return;
            const dx = event.clientX - begin.x;
            if (Math.abs(dx) < SWIPE_PX) return;
            move(dx < 0 ? -1 : 1);
            // Measure the next lane from here, so one long drag can cross two lanes.
            begin.x = event.clientX;
            begin.swiped = true;
          }}
          onPointerUp={(event) => {
            const begin = swipe.current;
            swipe.current = null;
            if (!begin || begin.id !== event.pointerId || begin.swiped) return;
            // A plain tap: left or right half of the road.
            const box = event.currentTarget.getBoundingClientRect();
            move(event.clientX - box.left < box.width / 2 ? -1 : 1);
          }}
          onPointerCancel={() => {
            swipe.current = null;
          }}
          className="size-full touch-none font-trip outline-none focus-visible:ring-4 focus-visible:ring-trip-sun focus-visible:ring-inset"
        />
        {phase === "play" && hud.streak >= 2 && (
          <p className="pointer-events-none absolute top-3 left-3 inline-flex h-9 items-center gap-1.5 rounded-full bg-trip-ticket px-3 text-sm font-bold text-trip-earth shadow-trip-soft ring-1 ring-trip-earth/15">
            <FlameIcon aria-hidden className="size-4 text-trip-rust" />
            {t("streak", { count: hud.streak })}
          </p>
        )}
        {(phase === "play" || phase === "paused") && (
          <button
            type="button"
            aria-label={phase === "play" ? tGame("pause") : tGame("resume")}
            onClick={togglePause}
            className="absolute top-2 right-2 z-30 grid size-11 place-items-center rounded-full bg-trip-card/90 text-trip-earth shadow-trip-soft ring-1 ring-trip-earth/20 transition-[background-color,scale] duration-200 hover:bg-trip-card focus-visible:ring-4 focus-visible:ring-trip-sun focus-visible:outline-none active:scale-95"
          >
            {phase === "play" ? (
              <PauseIcon aria-hidden className="size-5" />
            ) : (
              <PlayIcon aria-hidden className="size-5" />
            )}
          </button>
        )}
        {phase === "play" && (
          <div className="pointer-events-none absolute inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] flex justify-between [@media(hover:hover)]:hidden">
            {[
              { icon: ChevronLeftIcon, label: t("left") },
              { icon: ChevronRightIcon, label: t("right") },
            ].map(({ icon: Icon, label }) => (
              <span
                key={label}
                className="grid size-11 place-items-center rounded-full bg-trip-card/75 text-trip-earth shadow-trip-soft ring-1 ring-trip-earth/15"
              >
                <Icon aria-hidden className="size-6" strokeWidth={2.4} />
                <span className="sr-only">{label}</span>
              </span>
            ))}
          </div>
        )}
        {phase === "banner" && <RoadBanner name={name} foods={foods} />}
        <AnimatePresence>
          {phase === "intro" && (
            <RoadIntro
              key="intro"
              name={name}
              foods={foods}
              onStart={() => start(progress.seed)}
            />
          )}
          {phase === "paused" && (
            <RoadPaused key="paused" onResume={() => setPhase("play")} />
          )}
          {phase === "end" && result && (
            <RoadEnd
              key="end"
              result={result}
              onContinue={() =>
                onUpdate({
                  stage: "arrival",
                  via: "game",
                  score: result.score,
                })
              }
              onReplay={() => start()}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
