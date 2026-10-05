"use client";

import {
  BirdIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  MoveVerticalIcon,
  SproutIcon,
  ZapIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";

import { parseMigrationJourneyConfig } from "@/lib/animal-games";
import {
  type CraneEvent,
  type CraneState,
  createFlight,
  GROUND_Y,
  nextStage,
  SKY_TOP,
  stepFlight,
} from "@/lib/crane-flight";
import { localize } from "@/lib/locale-text";
import { clamp } from "@/lib/math";
import { randomSeed } from "@/lib/seeded-random";
import type { GameModuleProps } from "@/types/game";

import {
  ADVENTURE_CANVAS_CLASS,
  AdventureFrame,
  AdventureIntro,
  AdventureOverlay,
  AdventurePaused,
  StageBanner,
} from "../adventure/AdventureFrame";
import { CardToast } from "../adventure/CardToast";
import { FieldNotebook } from "../adventure/FieldNotebook";
import { HoldButton } from "../adventure/HoldButton";
import {
  useAdventureCards,
  useAdventurePhase,
} from "../adventure/use-adventure";
import { useGameCanvas } from "../adventure/use-game-canvas";
import { drawCraneScene, type Particle, viewMetrics } from "./crane-renderer";

const SLOW_SECONDS = 1.4;
const KEY_SPEED = 80;

export function CraneFlightGame({
  animal,
  game,
  locale,
  onComplete,
}: GameModuleProps) {
  const t = useTranslations("game.crane");
  const [config] = useState(() => parseMigrationJourneyConfig(game.config));
  const canvas = useRef<HTMLCanvasElement>(null);
  const state = useRef<CraneState>(createFlight(config, randomSeed()));
  const target = useRef(45);
  const keys = useRef({ up: false, down: false });
  const trail = useRef<number[]>([]);
  const particles = useRef<Particle[]>([]);
  const time = useRef(0);
  const flash = useRef(0);
  const slow = useRef(0);
  const completion = useRef(onComplete);
  useEffect(() => {
    completion.current = onComplete;
  }, [onComplete]);

  const releaseKeys = useCallback(() => {
    keys.current = { up: false, down: false };
  }, []);
  const { phase, setPhase, togglePause } = useAdventurePhase(releaseKeys);
  const { card, collected, unlockTrigger, unlockCard, tick, reset } =
    useAdventureCards(config.cards, () => {
      slow.current = SLOW_SECONDS;
    });
  const [hud, setHud] = useState({
    flock: config.flockSize,
    energy: 100,
    progress: 0,
  });
  const [stage, setStage] = useState(0);
  const [outcome, setOutcome] = useState<"arrived" | "failed">("failed");

  const showBanner = useCallback(
    (index: number) => {
      setStage(index);
      setPhase("banner");
      unlockCard(config.stages[index].cardId);
    },
    [config, setPhase, unlockCard],
  );

  function start() {
    state.current = createFlight(config, randomSeed());
    target.current = 45;
    trail.current = [];
    particles.current = [];
    reset();
    unlockTrigger("intro");
    showBanner(0);
    canvas.current?.focus();
  }

  const burst = (x: number, y: number, color: string, count: number) => {
    for (let i = 0; i < count; i++)
      particles.current.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 30,
        vy: (Math.random() - 0.8) * 22,
        life: 1,
        color,
        size: 0.6 + Math.random() * 0.8,
      });
  };

  const handle = (event: CraneEvent, originX: number) => {
    const s = state.current;
    if ("trigger" in event) unlockTrigger(event.trigger);
    if (
      event.kind === "hit" ||
      event.kind === "poison" ||
      event.kind === "exhausted"
    ) {
      flash.current = 1;
      burst(originX, s.y, "#e5e9ec", 12);
    }
    if (event.kind === "feed") burst(originX + 3, GROUND_Y, "#8fd07a", 10);
    if (event.kind === "stage-clear") {
      state.current = nextStage(config, s);
      showBanner(s.stage + 1);
    }
    if (event.kind === "arrived" || event.kind === "failed") {
      setOutcome(event.kind);
      setPhase("end");
      if (event.kind === "arrived") completion.current();
    }
  };

  const frame = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      width: number,
      height: number,
      dt: number,
    ) => {
      const { originX } = viewMetrics(width, height);
      if (dt > 0 && phase === "play") {
        if (keys.current.up) target.current -= KEY_SPEED * dt;
        if (keys.current.down) target.current += KEY_SPEED * dt;
        target.current = clamp(target.current, SKY_TOP, GROUND_Y);
        const scaled = slow.current > 0 ? dt * 0.4 : dt;
        slow.current = Math.max(0, slow.current - dt);
        const before = state.current;
        state.current = stepFlight(config, before, target.current, scaled);
        for (const event of state.current.events) handle(event, originX);
        trail.current.push(state.current.y);
        if (trail.current.length > 80) trail.current.shift();
        time.current += scaled;
      }
      if (dt > 0) {
        tick(dt);
        flash.current = Math.max(0, flash.current - dt * 2.5);
        particles.current = particles.current
          .map((p) => ({
            ...p,
            x: p.x + p.vx * dt,
            y: p.y + p.vy * dt,
            vy: p.vy + 30 * dt,
            life: p.life - dt * 1.2,
          }))
          .filter((p) => p.life > 0);
      }
      const s = state.current;
      const progress = Math.min(1, s.x / s.length);
      const energy = Math.round(s.energy);
      setHud((old) =>
        old.flock === s.flock &&
        Math.abs(old.energy - energy) < 2 &&
        Math.abs(old.progress - progress) < 0.01
          ? old
          : { flock: s.flock, energy, progress },
      );
      drawCraneScene(ctx, width, height, {
        state: s,
        scenery: config.stages[s.stage].scenery,
        trail: trail.current,
        particles: particles.current,
        time: phase === "intro" ? performance.now() / 1000 : time.current,
        flash: flash.current,
      });
    },
    // `handle` only touches refs and stable setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [config, phase, tick],
  );
  useGameCanvas(canvas, phase === "play" || phase === "banner", frame);

  const setKey = (key: string, pressed: boolean) => {
    if (key === "ArrowUp" || key === "w" || key === "W")
      keys.current.up = pressed;
    else if (key === "ArrowDown" || key === "s" || key === "S")
      keys.current.down = pressed;
    else return false;
    return true;
  };

  const pointer = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (event.pointerType === "mouse" || event.buttons) {
      const box = event.currentTarget.getBoundingClientRect();
      target.current = ((event.clientY - box.top) / box.height) * 100;
    }
  };

  const current = config.stages[stage];
  const stageLabel = t("stage", {
    current: stage + 1,
    total: config.stages.length,
  });
  const stageName = localize(current, "name", locale);
  return (
    <AdventureFrame
      stageLabel={`${stageLabel} · ${stageName}`}
      title={localize(game, "title", locale)}
      phase={phase}
      onTogglePause={togglePause}
      progress={hud.progress}
      progressLabel={t("progress")}
      hud={
        <>
          <span
            className="flex items-center gap-1"
            aria-label={t("flockLabel", { count: hud.flock })}
          >
            <BirdIcon aria-hidden className="size-4" />
            {hud.flock}
          </span>
          <span className="flex items-center gap-2">
            <span className="text-xs">{t("energy")}</span>
            <progress
              max={100}
              value={hud.energy}
              aria-label={t("energy")}
              className="h-2 w-20 overflow-hidden rounded-full [&::-moz-progress-bar]:bg-amber-400 [&::-webkit-progress-bar]:bg-emerald-950/15 [&::-webkit-progress-value]:bg-amber-400"
            />
          </span>
        </>
      }
    >
      <canvas
        ref={canvas}
        tabIndex={0}
        aria-label={t("canvasLabel")}
        onPointerMove={pointer}
        onPointerDown={pointer}
        onKeyDown={(event) => {
          if (event.key === "Escape" || event.key === "p") togglePause();
          else if (setKey(event.key, true)) event.preventDefault();
        }}
        onKeyUp={(event) => setKey(event.key, false)}
        onBlur={releaseKeys}
        className={ADVENTURE_CANVAS_CLASS}
      />
      <CardToast card={phase === "end" ? null : card} locale={locale} />
      {phase === "banner" && (
        <StageBanner label={stageLabel} name={stageName} />
      )}
      {phase === "play" && (
        <div className="absolute right-3 bottom-3 flex flex-col gap-2 [@media(hover:hover)]:hidden">
          <HoldButton label={t("up")} onChange={(p) => (keys.current.up = p)}>
            <ChevronUpIcon aria-hidden className="size-7" />
          </HoldButton>
          <HoldButton
            label={t("down")}
            onChange={(p) => (keys.current.down = p)}
          >
            <ChevronDownIcon aria-hidden className="size-7" />
          </HoldButton>
        </div>
      )}
      {(phase === "intro" || phase === "paused" || phase === "end") && (
        <AdventureOverlay>
          {phase === "intro" && (
            <AdventureIntro
              title={t("introTitle")}
              intro={t("intro", {
                flock: config.flockSize,
                min: config.minSurvivors,
              })}
              rules={[
                {
                  icon: (
                    <MoveVerticalIcon aria-hidden className="size-4 shrink-0" />
                  ),
                  text: t("ruleSteer"),
                },
                {
                  icon: <SproutIcon aria-hidden className="size-4 shrink-0" />,
                  text: t("ruleFeed"),
                },
                {
                  icon: <ZapIcon aria-hidden className="size-4 shrink-0" />,
                  text: t("ruleAvoid"),
                },
              ]}
              onStart={start}
            />
          )}
          {phase === "paused" && (
            <AdventurePaused
              onResume={() => {
                setPhase("play");
                canvas.current?.focus();
              }}
            />
          )}
          {phase === "end" && (
            <FieldNotebook
              success={outcome === "arrived"}
              title={outcome === "arrived" ? t("winTitle") : t("loseTitle")}
              summary={
                outcome === "arrived"
                  ? t("winSummary", { count: hud.flock })
                  : t("loseSummary")
              }
              cards={config.cards}
              collected={collected}
              takeaways={config.takeaways}
              locale={locale}
              animalSlug={animal.slug}
              onReplay={start}
            />
          )}
        </AdventureOverlay>
      )}
    </AdventureFrame>
  );
}
