"use client";

import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  FishIcon,
  HeartIcon,
  WindIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";

import { parseForestGuardianConfig } from "@/lib/animal-games";
import { localize } from "@/lib/locale-text";
import { clamp } from "@/lib/math";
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
import {
  type Bubble,
  drawOtterScene,
  otterViewMetrics,
} from "./otter-renderer";

type Direction = "up" | "down" | "left" | "right";
const SLOW_SECONDS = 1.4;
const KEY_SPEED = 60;
const RELEASED: Record<Direction, boolean> = {
  up: false,
  down: false,
  left: false,
  right: false,
};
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
  const [config] = useState(() => parseForestGuardianConfig(game.config));
  const canvas = useRef<HTMLCanvasElement>(null);
  const state = useRef<OtterState>(createRiver(config, randomSeed()));
  const target = useRef({ x: 20, y: 50 });
  const keys = useRef<Record<Direction, boolean>>({ ...RELEASED });
  const bubbles = useRef<Bubble[]>([]);
  const time = useRef(0);
  const flash = useRef(0);
  const photo = useRef(0);
  const slow = useRef(0);
  const completion = useRef(onComplete);
  useEffect(() => {
    completion.current = onComplete;
  }, [onComplete]);

  const releaseKeys = useCallback(() => {
    keys.current = { ...RELEASED };
  }, []);
  const { phase, setPhase, togglePause } = useAdventurePhase(releaseKeys);
  const { card, collected, unlockTrigger, unlockCard, tick, reset } =
    useAdventureCards(config.cards, () => {
      slow.current = SLOW_SECONDS;
    });
  const [hud, setHud] = useState({
    hearts: config.hearts,
    fish: 0,
    breath: 100,
    progress: 0,
  });
  const [stage, setStage] = useState(0);
  const [outcome, setOutcome] = useState<"won" | "failed">("failed");
  const [notice, setNotice] = useState<string | null>(null);

  const showBanner = useCallback(
    (index: number) => {
      setStage(index);
      setPhase("banner");
      target.current = { x: 20, y: surfaceY(config.stages[index].season) };
      unlockCard(config.stages[index].cardId);
    },
    [config, setPhase, unlockCard],
  );
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 2500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function start() {
    state.current = createRiver(config, randomSeed());
    bubbles.current = [];
    reset();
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
          x: clamp(
            target.current.x +
              (Number(k.right) - Number(k.left)) * KEY_SPEED * dt,
            OTTER_MIN_X,
            OTTER_MAX_X,
          ),
          y: clamp(
            target.current.y + (Number(k.down) - Number(k.up)) * KEY_SPEED * dt,
            surf - 1,
            RIVER_BOTTOM - 3,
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
        tick(dt);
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
    [config, phase, tick],
  );
  useGameCanvas(canvas, phase === "play" || phase === "banner", frame);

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
          if (event.key === "Escape" || event.key === "p") {
            togglePause();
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
        onBlur={releaseKeys}
        className={ADVENTURE_CANVAS_CLASS}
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
        <StageBanner label={stageLabel} name={stageName}>
          <p className="text-sm">{t("stageGoal", { goal })}</p>
        </StageBanner>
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
        <AdventureOverlay>
          {phase === "intro" && (
            <AdventureIntro
              title={t("introTitle")}
              intro={t("intro")}
              rules={[
                {
                  icon: <FishIcon aria-hidden className="size-4 shrink-0" />,
                  text: t("ruleFish"),
                },
                {
                  icon: <WindIcon aria-hidden className="size-4 shrink-0" />,
                  text: t("ruleBreath"),
                },
                {
                  icon: <HeartIcon aria-hidden className="size-4 shrink-0" />,
                  text: t("ruleAvoid"),
                },
              ]}
              note={t("controls")}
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
              success={outcome === "won"}
              title={outcome === "won" ? t("winTitle") : t("loseTitle")}
              summary={outcome === "won" ? t("winSummary") : t("loseSummary")}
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
