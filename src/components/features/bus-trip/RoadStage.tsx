"use client";

import {
  BanIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ConstructionIcon,
  FlameIcon,
  TimerIcon,
  UtensilsIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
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

import {
  ADVENTURE_CANVAS_CLASS,
  AdventureFrame,
  AdventureIntro,
  AdventureOverlay,
  AdventurePaused,
  StageBanner,
} from "../games/adventure/AdventureFrame";
import { useAdventurePhase } from "../games/adventure/use-adventure";
import { useGameCanvas } from "../games/adventure/use-game-canvas";
import { drawRoad, type Popup, type RoadSprites } from "./road-renderer";
import type { StageProps } from "./stage-props";

const config = BUS_TRIP_ROAD;
const SWIPE_PX = 30;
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
  const name = localize(animal, "name", locale);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [initial] = useState(() =>
    createRoad(config, species.items, progress.seed),
  );
  const state = useRef<RoadState>(initial);
  const popups = useRef<Popup[]>([]);
  const flash = useRef(0);
  const swipe = useRef<{ x: number; id: number } | null>(null);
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
  const [hud, setHud] = useState({ score: 0, seconds: 0, streak: 0 });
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
      });
    },
    // `handle` only touches refs and stable setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [phase, names, sprites],
  );
  useGameCanvas(canvas, phase === "play" || phase === "banner", frame);

  const bad = result ? result.tally["wrong-food"] + result.tally.trash : 0;
  return (
    // The road runs top to bottom, so the game takes the rest of the screen
    // below the page header instead of a fixed 16:9 box.
    <div className="h-[calc(100svh-7.5rem)] min-h-[28rem] sm:h-[calc(100svh-8.5rem)]">
      <AdventureFrame
        fill
        stageLabel={t("title")}
        title={name}
        phase={phase}
        onTogglePause={togglePause}
        progress={1 - hud.seconds / config.durationSeconds}
        progressLabel={t("progress")}
        hud={
          <>
            <span className="flex items-center gap-1" aria-live="off">
              <TimerIcon aria-hidden className="size-4" />
              {t("timeLeft", { seconds: hud.seconds })}
            </span>
            {hud.streak >= 2 && (
              <span className="flex items-center gap-1 text-amber-700 dark:text-amber-300">
                <FlameIcon aria-hidden className="size-4" />
                {t("streak", { count: hud.streak })}
              </span>
            )}
            <span aria-label={t("scoreLabel")}>
              {t("score", { score: hud.score })}
            </span>
          </>
        }
      >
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
            swipe.current = { x: event.clientX, id: event.pointerId };
          }}
          onPointerUp={(event) => {
            const begin = swipe.current;
            swipe.current = null;
            if (!begin || begin.id !== event.pointerId) return;
            const dx = event.clientX - begin.x;
            if (Math.abs(dx) >= SWIPE_PX) {
              move(dx < 0 ? -1 : 1);
              return;
            }
            const box = event.currentTarget.getBoundingClientRect();
            move(event.clientX - box.left < box.width / 2 ? -1 : 1);
          }}
          onPointerCancel={() => {
            swipe.current = null;
          }}
          className={ADVENTURE_CANVAS_CLASS}
        />
        {phase === "play" && (
          <div className="pointer-events-none absolute inset-x-3 bottom-3 flex justify-between [@media(hover:hover)]:hidden">
            <span className="grid size-11 place-items-center rounded-full bg-emerald-950/40 text-white">
              <ChevronLeftIcon aria-hidden className="size-6" />
              <span className="sr-only">{t("left")}</span>
            </span>
            <span className="grid size-11 place-items-center rounded-full bg-emerald-950/40 text-white">
              <ChevronRightIcon aria-hidden className="size-6" />
              <span className="sr-only">{t("right")}</span>
            </span>
          </div>
        )}
        {phase === "banner" && (
          <StageBanner label={t("title")} name={name}>
            <p className="text-sm">{t("menu", { foods })}</p>
          </StageBanner>
        )}
        {(phase === "intro" || phase === "paused" || phase === "end") && (
          <AdventureOverlay>
            {phase === "intro" && (
              <AdventureIntro
                title={t("introTitle", { name })}
                intro={t("intro", { name, seconds: config.durationSeconds })}
                rules={[
                  {
                    icon: (
                      <UtensilsIcon aria-hidden className="size-4 shrink-0" />
                    ),
                    text: `${t("ruleFood", { points: config.points.food })} · ${t("menu", { foods })}`,
                  },
                  {
                    icon: <BanIcon aria-hidden className="size-4 shrink-0" />,
                    text: t("ruleBad", { points: config.points["wrong-food"] }),
                  },
                  {
                    icon: (
                      <ConstructionIcon
                        aria-hidden
                        className="size-4 shrink-0"
                      />
                    ),
                    text: t("ruleObstacle", { points: config.points.obstacle }),
                  },
                ]}
                note={t("controls")}
                onStart={() => start(progress.seed)}
              />
            )}
            {phase === "paused" && (
              <AdventurePaused onResume={() => setPhase("play")} />
            )}
            {phase === "end" && result && (
              <div className="grid gap-4">
                <h3 className="font-display text-2xl font-bold">
                  {t("endTitle")}
                </h3>
                <p>
                  {t("endSummary", {
                    score: result.score,
                    food: result.tally.food,
                    bad,
                    hits: result.tally.obstacle,
                  })}
                </p>
                <Button
                  className="min-h-12 text-base"
                  onClick={() =>
                    onUpdate({
                      stage: "arrival",
                      via: "game",
                      score: result.score,
                    })
                  }
                >
                  {t("continue")}
                </Button>
                <Button variant="outline" onClick={() => start()}>
                  {t("replay")}
                </Button>
              </div>
            )}
          </AdventureOverlay>
        )}
      </AdventureFrame>
    </div>
  );
}
