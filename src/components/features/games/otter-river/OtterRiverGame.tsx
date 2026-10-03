"use client";

import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  FishIcon,
  HeartIcon,
  PauseIcon,
  PlayIcon,
  WindIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { parseForestGuardianConfig } from "@/lib/animal-games";
import {
  createRiver,
  nextRiverStage,
  OTTER_MAX_X,
  OTTER_MIN_X,
  type OtterEvent,
  type OtterState,
  RIVER_BOTTOM,
  stepRiver,
  surfaceY,
} from "@/lib/otter-river";
import { randomSeed } from "@/lib/seeded-random";
import { cn } from "@/lib/utils";
import type { GameCard, GameModuleProps } from "@/types/game";

import { CardToast } from "../adventure/CardToast";
import { FieldNotebook } from "../adventure/FieldNotebook";
import { HoldButton } from "../adventure/HoldButton";
import { useGameCanvas } from "../adventure/use-game-canvas";
import {
  type Bubble,
  drawOtterScene,
  otterViewMetrics,
} from "./otter-renderer";

type Phase = "intro" | "banner" | "play" | "paused" | "end";
type Direction = "up" | "down" | "left" | "right";
const CARD_SECONDS = 4.5;
const SLOW_SECONDS = 1.4;
const KEY_SPEED = 60;
const keyMap: Record<string, Direction> = {
  ArrowUp: "up",
  w: "up",
  W: "up",
  ArrowDown: "down",
  s: "down",
  S: "down",
  ArrowLeft: "left",
  a: "left",
  A: "left",
  ArrowRight: "right",
  d: "right",
  D: "right",
};

export function OtterRiverGame({
  animal,
  game,
  locale,
  onComplete,
}: GameModuleProps) {
  const t = useTranslations("game.otter");
  const ta = useTranslations("game.adventure");
  const vi = locale === "vi";
  const [config] = useState(() => parseForestGuardianConfig(game.config));
  const canvas = useRef<HTMLCanvasElement>(null);
  const state = useRef<OtterState>(createRiver(config, randomSeed()));
  const target = useRef({ x: 20, y: 50 });
  const keys = useRef<Record<Direction, boolean>>({
    up: false,
    down: false,
    left: false,
    right: false,
  });
  const bubbles = useRef<Bubble[]>([]);
  const time = useRef(0);
  const flash = useRef(0);
  const photo = useRef(0);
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
    hearts: config.hearts,
    fish: 0,
    breath: 100,
    progress: 0,
  });
  const [stage, setStage] = useState(0);
  const [outcome, setOutcome] = useState<"won" | "failed">("failed");
  const [notice, setNotice] = useState<string | null>(null);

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
      target.current = { x: 20, y: surfaceY(config.stages[index].season) };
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
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 2500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function start() {
    state.current = createRiver(config, randomSeed());
    bubbles.current = [];
    collectedRef.current = [];
    queue.current = [];
    cardTimer.current = 0;
    setCollected([]);
    setCard(null);
    unlockTrigger("intro");
    showBanner(0);
    canvas.current?.focus();
  }

  const handle = (event: OtterEvent) => {
    const s = state.current;
    if ("trigger" in event) unlockTrigger(event.trigger);
    if (event.kind === "hit") flash.current = 1;
    if (event.kind === "breath") {
      flash.current = 1;
      setNotice(t("noticeBreath"));
    }
    if (event.kind === "hungry") {
      flash.current = 1;
      setNotice(t("noticeHungry"));
    }
    if (event.kind === "camera") photo.current = 1;
    if (event.kind === "fish")
      for (let i = 0; i < 4; i++)
        bubbles.current.push({
          x: s.ox + 4,
          y: s.oy,
          r: 0.4 + Math.random() * 0.6,
          life: 1,
        });
    if (event.kind === "stage-clear") {
      state.current = nextRiverStage(config, s);
      showBanner(s.stage + 1);
    }
    if (event.kind === "won" || event.kind === "failed") {
      setOutcome(event.kind);
      setPhase("end");
      if (event.kind === "won") completion.current();
    }
  };

  const frame = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      width: number,
      height: number,
      dt: number,
    ) => {
      const s0 = state.current;
      const season = config.stages[s0.stage].season;
      if (dt > 0 && phase === "play") {
        const k = keys.current;
        const surf = surfaceY(season);
        target.current = {
          x: Math.max(
            OTTER_MIN_X,
            Math.min(
              OTTER_MAX_X,
              target.current.x +
                (Number(k.right) - Number(k.left)) * KEY_SPEED * dt,
            ),
          ),
          y: Math.max(
            surf - 1,
            Math.min(
              RIVER_BOTTOM - 3,
              target.current.y +
                (Number(k.down) - Number(k.up)) * KEY_SPEED * dt,
            ),
          ),
        };
        const scaled = slow.current > 0 ? dt * 0.4 : dt;
        slow.current = Math.max(0, slow.current - dt);
        state.current = stepRiver(config, s0, target.current, scaled);
        for (const event of state.current.events) handle(event);
        const s = state.current;
        if (s.oy > surf + 3 && Math.random() < dt * 3)
          bubbles.current.push({
            x: s.ox + 5,
            y: s.oy - 0.5,
            r: 0.3 + Math.random() * 0.4,
            life: 1,
          });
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
        photo.current = Math.max(0, photo.current - dt * 3);
        const surf = surfaceY(config.stages[state.current.stage].season);
        bubbles.current = bubbles.current
          .map((b) => ({
            ...b,
            y: b.y - 8 * dt,
            x: b.x - 2 * dt,
            life: b.life - dt * 0.6,
          }))
          .filter((b) => b.life > 0 && b.y > surf);
      }
      const s = state.current;
      const progress = Math.min(1, s.scroll / s.length);
      const breath = Math.round(s.breath);
      setHud((old) =>
        old.hearts === s.hearts &&
        old.fish === s.fish &&
        Math.abs(old.breath - breath) < 3 &&
        Math.abs(old.progress - progress) < 0.01
          ? old
          : { hearts: s.hearts, fish: s.fish, breath, progress },
      );
      drawOtterScene(ctx, width, height, {
        state: s,
        season: config.stages[s.stage].season,
        bubbles: bubbles.current,
        time: phase === "intro" ? performance.now() / 1000 : time.current,
        flash: flash.current,
        photo: photo.current,
      });
    },
    // `handle` only touches refs and stable setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [config, phase, card],
  );
  useGameCanvas(canvas, phase === "play" || phase === "banner", frame);

  useEffect(() => {
    const blur = () => {
      keys.current = { up: false, down: false, left: false, right: false };
      setPhase((p) => (p === "play" ? "paused" : p));
    };
    window.addEventListener("blur", blur);
    return () => window.removeEventListener("blur", blur);
  }, []);

  const pointer = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (event.pointerType !== "mouse" && !event.buttons) return;
    const box = event.currentTarget.getBoundingClientRect();
    const { viewW } = otterViewMetrics(box.width, box.height);
    target.current = {
      x: ((event.clientX - box.left) / box.width) * viewW,
      y: ((event.clientY - box.top) / box.height) * 100,
    };
  };

  const current = config.stages[stage];
  const goal = current.fishGoal;
  return (
    <section className="w-full overflow-hidden rounded-3xl border border-emerald-950/15 bg-[#dff6e5] text-emerald-950 shadow-[0_24px_70px_rgba(21,78,66,0.18)] dark:border-emerald-100/15 dark:bg-[#102d2a] dark:text-emerald-50">
      <header className="flex flex-wrap items-center gap-3 border-b border-emerald-950/10 px-4 py-3 sm:px-5 dark:border-emerald-100/10">
        <div className="min-w-0 basis-full sm:flex-1 sm:basis-auto">
          <p className="text-xs font-semibold text-emerald-700 dark:text-amber-300">
            {t("stage", { current: stage + 1, total: config.stages.length })} ·{" "}
            {vi ? current.nameVi : current.nameEn}
          </p>
          <h2 className="truncate font-display text-lg font-bold">
            {vi ? game.titleVi : game.titleEn}
          </h2>
        </div>
        <div className="flex flex-1 items-center justify-between gap-3 text-sm font-semibold sm:flex-none sm:justify-end">
          <span
            className="flex items-center gap-0.5"
            aria-label={t("heartsLabel", { count: hud.hearts })}
          >
            {Array.from({ length: config.hearts }, (_, i) => (
              <HeartIcon
                key={i}
                aria-hidden
                className={cn(
                  "size-4",
                  i < hud.hearts ? "fill-red-500 text-red-500" : "opacity-30",
                )}
              />
            ))}
          </span>
          <span
            className="flex items-center gap-1"
            aria-label={t("fishLabel", { count: hud.fish, goal })}
          >
            <FishIcon aria-hidden className="size-4" />
            {t("fishCount", { count: hud.fish, goal })}
          </span>
          <span className="flex items-center gap-1">
            <WindIcon aria-hidden className="size-4" />
            <progress
              max={100}
              value={hud.breath}
              aria-label={t("breath")}
              className={cn(
                "h-2 w-16 overflow-hidden rounded-full [&::-webkit-progress-bar]:bg-emerald-950/15",
                hud.breath < 30
                  ? "[&::-moz-progress-bar]:bg-red-500 [&::-webkit-progress-value]:bg-red-500"
                  : "[&::-moz-progress-bar]:bg-sky-500 [&::-webkit-progress-value]:bg-sky-500",
              )}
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
            if (event.key === "Escape" || event.key === "p") {
              setPhase((p) =>
                p === "play" ? "paused" : p === "paused" ? "play" : p,
              );
              return;
            }
            const direction = keyMap[event.key];
            if (!direction) return;
            event.preventDefault();
            keys.current[direction] = true;
          }}
          onKeyUp={(event) => {
            const direction = keyMap[event.key];
            if (direction) keys.current[direction] = false;
          }}
          onBlur={() =>
            (keys.current = {
              up: false,
              down: false,
              left: false,
              right: false,
            })
          }
          className="size-full touch-none outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-amber-300"
        />
        <CardToast card={phase === "end" ? null : card} locale={locale} />
        {notice && phase === "play" && (
          <p
            role="status"
            className="pointer-events-none absolute inset-x-0 top-1/2 mx-auto w-fit rounded-full bg-red-900/80 px-4 py-2 text-sm font-semibold text-white"
          >
            {notice}
          </p>
        )}
        {phase === "banner" && (
          <div className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center px-4">
            <div className="rounded-2xl bg-emerald-950/80 px-6 py-3 text-center text-white shadow-xl backdrop-blur">
              <p className="text-xs font-semibold text-amber-200">
                {t("stage", {
                  current: stage + 1,
                  total: config.stages.length,
                })}
              </p>
              <p className="font-display text-2xl font-bold">
                {vi ? current.nameVi : current.nameEn}
              </p>
              <p className="text-sm">{t("stageGoal", { goal })}</p>
            </div>
          </div>
        )}
        {phase === "play" && (
          <div className="absolute right-3 bottom-3 grid grid-cols-3 gap-1.5 [@media(hover:hover)]:hidden">
            <span />
            <HoldButton label={t("up")} onChange={(p) => (keys.current.up = p)}>
              <ChevronUpIcon aria-hidden className="size-6" />
            </HoldButton>
            <span />
            <HoldButton
              label={t("left")}
              onChange={(p) => (keys.current.left = p)}
            >
              <ChevronLeftIcon aria-hidden className="size-6" />
            </HoldButton>
            <HoldButton
              label={t("down")}
              onChange={(p) => (keys.current.down = p)}
            >
              <ChevronDownIcon aria-hidden className="size-6" />
            </HoldButton>
            <HoldButton
              label={t("right")}
              onChange={(p) => (keys.current.right = p)}
            >
              <ChevronRightIcon aria-hidden className="size-6" />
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
                  <p>{t("intro")}</p>
                  <ul className="grid gap-2 text-sm">
                    <li className="flex items-center gap-2">
                      <FishIcon aria-hidden className="size-4 shrink-0" />
                      {t("ruleFish")}
                    </li>
                    <li className="flex items-center gap-2">
                      <WindIcon aria-hidden className="size-4 shrink-0" />
                      {t("ruleBreath")}
                    </li>
                    <li className="flex items-center gap-2">
                      <HeartIcon aria-hidden className="size-4 shrink-0" />
                      {t("ruleAvoid")}
                    </li>
                  </ul>
                  <p className="text-xs opacity-75">{t("controls")}</p>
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
                  success={outcome === "won"}
                  title={outcome === "won" ? t("winTitle") : t("loseTitle")}
                  summary={
                    outcome === "won" ? t("winSummary") : t("loseSummary")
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
