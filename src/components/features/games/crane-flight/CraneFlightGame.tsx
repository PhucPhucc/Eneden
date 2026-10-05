"use client";

import {
  BirdIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  MoveVerticalIcon,
  PauseIcon,
  PlayIcon,
  SproutIcon,
  ZapIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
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
import { clamp } from "@/lib/math";
import { randomSeed } from "@/lib/seeded-random";
import type { GameCard, GameModuleProps } from "@/types/game";

import { CardToast } from "../adventure/CardToast";
import { FieldNotebook } from "../adventure/FieldNotebook";
import { HoldButton } from "../adventure/HoldButton";
import { useGameCanvas } from "../adventure/use-game-canvas";
import { drawCraneScene, type Particle, viewMetrics } from "./crane-renderer";

type Phase = "intro" | "banner" | "play" | "paused" | "end";
const CARD_SECONDS = 4.5;
const SLOW_SECONDS = 1.4;
const KEY_SPEED = 80;

export function CraneFlightGame({
  animal,
  game,
  locale,
  onComplete,
}: GameModuleProps) {
  const t = useTranslations("game.crane");
  const ta = useTranslations("game.adventure");
  const vi = locale === "vi";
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
  const cardTimer = useRef(0);
  const collectedRef = useRef<string[]>([]);
  const queue = useRef<GameCard[]>([]);
  const completion = useRef(onComplete);
  useEffect(() => {
    completion.current = onComplete;
  }, [onComplete]);

  const [phase, setPhase] = useState<Phase>("intro");
  const [card, setCard] = useState<GameCard | null>(null);
  const [collected, setCollected] = useState<string[]>([]);
  const [hud, setHud] = useState({
    flock: config.flockSize,
    energy: 100,
    progress: 0,
  });
  const [stage, setStage] = useState(0);
  const [outcome, setOutcome] = useState<"arrived" | "failed">("failed");

  const name = (entry: { nameVi: string; nameEn: string }) =>
    vi ? entry.nameVi : entry.nameEn;

  const unlock = useCallback((found: GameCard | undefined) => {
    if (!found || collectedRef.current.includes(found.id)) return;
    collectedRef.current = [...collectedRef.current, found.id];
    setCollected(collectedRef.current);
    slow.current = SLOW_SECONDS;
    // Cards wait their turn so none is replaced before it can be read.
    if (cardTimer.current > 0) queue.current.push(found);
    else {
      setCard(found);
      cardTimer.current = CARD_SECONDS;
    }
  }, []);
  const unlockTrigger = useCallback(
    (trigger: string) =>
      unlock(config.cards.find((c) => c.trigger === trigger)),
    [config, unlock],
  );

  const showBanner = useCallback(
    (index: number) => {
      setStage(index);
      setPhase("banner");
      const cardId = config.stages[index].cardId;
      if (cardId) unlock(config.cards.find((c) => c.id === cardId));
    },
    [config, unlock],
  );

  useEffect(() => {
    if (phase !== "banner") return;
    const timer = window.setTimeout(() => setPhase("play"), 2200);
    return () => window.clearTimeout(timer);
  }, [phase]);

  function start() {
    state.current = createFlight(config, randomSeed());
    target.current = 45;
    trail.current = [];
    particles.current = [];
    collectedRef.current = [];
    queue.current = [];
    cardTimer.current = 0;
    setCollected([]);
    setCard(null);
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
        cardTimer.current -= dt;
        if (cardTimer.current <= 0 && card) {
          const next = queue.current.shift() ?? null;
          setCard(next);
          if (next) cardTimer.current = CARD_SECONDS;
        }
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
    [config, phase, card],
  );
  useGameCanvas(canvas, phase === "play" || phase === "banner", frame);

  useEffect(() => {
    const blur = () => {
      keys.current = { up: false, down: false };
      setPhase((p) => (p === "play" ? "paused" : p));
    };
    window.addEventListener("blur", blur);
    return () => window.removeEventListener("blur", blur);
  }, []);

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
  return (
    <section className="w-full overflow-hidden rounded-3xl border border-emerald-950/15 bg-[#dff6e5] text-emerald-950 shadow-[0_24px_70px_rgba(21,78,66,0.18)] dark:border-emerald-100/15 dark:bg-[#102d2a] dark:text-emerald-50">
      <header className="flex flex-wrap items-center gap-3 border-b border-emerald-950/10 px-4 py-3 sm:px-5 dark:border-emerald-100/10">
        <div className="min-w-0 basis-full sm:flex-1 sm:basis-auto">
          <p className="text-xs font-semibold text-emerald-700 dark:text-amber-300">
            {t("stage", { current: stage + 1, total: config.stages.length })} ·{" "}
            {name(current)}
          </p>
          <h2 className="truncate font-display text-lg font-bold">
            {vi ? game.titleVi : game.titleEn}
          </h2>
        </div>
        <div className="flex flex-1 items-center justify-between gap-3 text-sm font-semibold sm:flex-none sm:justify-end">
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
          {(phase === "play" || phase === "paused") && (
            <Button
              size="icon"
              variant="outline"
              aria-label={phase === "play" ? ta("pause") : ta("resume")}
              onClick={() => setPhase(phase === "play" ? "paused" : "play")}
            >
              {phase === "play" ? <PauseIcon /> : <PlayIcon />}
            </Button>
          )}
        </div>
        <progress
          max={1}
          value={hud.progress}
          aria-label={t("progress")}
          className="h-1 w-full overflow-hidden rounded-full [&::-moz-progress-bar]:bg-emerald-600 [&::-webkit-progress-bar]:bg-emerald-950/10 [&::-webkit-progress-value]:bg-emerald-600"
        />
      </header>
      <div className="relative h-[62svh] max-h-[640px] min-h-[380px] w-full sm:h-auto sm:min-h-0 sm:aspect-[16/9]">
        <canvas
          ref={canvas}
          tabIndex={0}
          aria-label={t("canvasLabel")}
          onPointerMove={pointer}
          onPointerDown={pointer}
          onKeyDown={(event) => {
            if (event.key === "Escape" || event.key === "p")
              setPhase((p) =>
                p === "play" ? "paused" : p === "paused" ? "play" : p,
              );
            else if (setKey(event.key, true)) event.preventDefault();
          }}
          onKeyUp={(event) => setKey(event.key, false)}
          onBlur={() => (keys.current = { up: false, down: false })}
          className="size-full touch-none outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-amber-300"
        />
        <CardToast card={phase === "end" ? null : card} locale={locale} />
        {phase === "banner" && (
          <div className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center px-4">
            <div className="rounded-2xl bg-emerald-950/80 px-6 py-3 text-center text-white shadow-xl backdrop-blur">
              <p className="text-xs font-semibold text-amber-200">
                {t("stage", {
                  current: stage + 1,
                  total: config.stages.length,
                })}
              </p>
              <p className="font-display text-2xl font-bold">{name(current)}</p>
            </div>
          </div>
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
          <div className="absolute inset-0 z-20 grid place-items-center overflow-y-auto bg-emerald-950/55 p-4 backdrop-blur-[2px]">
            <div className="my-auto w-full max-w-xl rounded-3xl border border-white/20 bg-[#f4fff4] p-5 text-emerald-950 shadow-2xl sm:p-7 dark:bg-[#173b35] dark:text-emerald-50">
              {phase === "intro" && (
                <div className="grid gap-4">
                  <h3 className="font-display text-2xl font-bold">
                    {t("introTitle")}
                  </h3>
                  <p>
                    {t("intro", {
                      flock: config.flockSize,
                      min: config.minSurvivors,
                    })}
                  </p>
                  <ul className="grid gap-2 text-sm">
                    <li className="flex items-center gap-2">
                      <MoveVerticalIcon
                        aria-hidden
                        className="size-4 shrink-0"
                      />
                      {t("ruleSteer")}
                    </li>
                    <li className="flex items-center gap-2">
                      <SproutIcon aria-hidden className="size-4 shrink-0" />
                      {t("ruleFeed")}
                    </li>
                    <li className="flex items-center gap-2">
                      <ZapIcon aria-hidden className="size-4 shrink-0" />
                      {t("ruleAvoid")}
                    </li>
                  </ul>
                  <Button className="min-h-12 text-base" onClick={start}>
                    {ta("start")}
                  </Button>
                </div>
              )}
              {phase === "paused" && (
                <div className="grid gap-4 text-center">
                  <h3 className="font-display text-2xl font-bold">
                    {ta("paused")}
                  </h3>
                  <Button
                    className="min-h-12"
                    onClick={() => {
                      setPhase("play");
                      canvas.current?.focus();
                    }}
                  >
                    {ta("resume")}
                  </Button>
                </div>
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
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
