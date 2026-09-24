"use client";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Fish,
  Pause,
  Trophy,
  Waves,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";

import { parseRiverRunnerConfig } from "@/lib/animal-games";
import {
  advanceRunner,
  createRunner,
  type RunnerAction,
  runnerAction,
  runnerBestKey,
  type RunnerStatus,
  saveRunnerBest,
  seededRandom,
} from "@/lib/river-runner";
import type { GameModuleProps } from "@/types/game";

import { drawRunner } from "./runner-canvas";

export function RiverRunnerGame({ animal, game, locale }: GameModuleProps) {
  const t = useTranslations("game.runner");
  const [config] = useState(() => parseRiverRunnerConfig(game.config));
  const state = useRef(createRunner(config));
  const random = useRef(seededRandom(1));
  const canvas = useRef<HTMLCanvasElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);
  const [status, setStatus] = useState<RunnerStatus>("ready");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const storageKey = runnerBestKey(animal.slug, game.id);
  const pause = useCallback(() => {
    pointer.current = null;
    if (state.current.status === "playing") {
      state.current.status = "paused";
      setStatus("paused");
    }
  }, []);
  const action = (value: RunnerAction) => runnerAction(state.current, value);
  const start = () => {
    state.current = createRunner(config);
    state.current.status = "playing";
    random.current = seededRandom(Date.now());
    setScore(0);
    setStatus("playing");
    canvas.current?.focus();
  };
  const resume = () => {
    state.current.status = "playing";
    setStatus("playing");
    canvas.current?.focus();
  };
  useEffect(() => {
    let id = 0;
    let previous = 0;
    let lastScore = -1;
    const target = canvas.current;
    const ctx = target?.getContext("2d");
    if (!target || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const resize = () => {
      // Bound the backing buffer on high-DPI screens (under one megapixel).
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      target.width = Math.round(target.clientWidth * ratio);
      target.height = Math.round(target.clientHeight * ratio);
      drawRunner(ctx, state.current, config, reduced.matches);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(target);
    resize();
    const frame = (now: number) => {
      const dt = previous ? Math.min((now - previous) / 1000, 0.05) : 0;
      previous = now;
      const run = state.current;
      const wasPlaying = run.status === "playing";
      advanceRunner(run, config, dt, random.current);
      if (run.score !== lastScore) {
        lastScore = run.score;
        setScore(run.score);
        try {
          setBest(saveRunnerBest(localStorage, storageKey, run.score));
        } catch {
          setBest((value) => Math.max(value, run.score));
        }
      }
      if (wasPlaying && run.status === "over") setStatus("over");
      drawRunner(ctx, run, config, reduced.matches);
      // No background animation loop on menus, game over, or pause.
      if (run.status === "playing") id = requestAnimationFrame(frame);
    };
    id = requestAnimationFrame(frame);
    const hidden = () => {
      if (document.hidden) pause();
    };
    window.addEventListener("blur", pause);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      cancelAnimationFrame(id);
      observer.disconnect();
      window.removeEventListener("blur", pause);
      document.removeEventListener("visibilitychange", hidden);
    };
  }, [config, pause, storageKey, status]);
  const buttonClass =
    "flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 font-semibold text-white transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200 disabled:opacity-40";
  return (
    <section className="mx-auto max-w-5xl overflow-hidden rounded-3xl border border-emerald-900/20 bg-[#102e32] text-white shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-7">
        <div>
          <p className="mb-1 flex items-center gap-2 text-xs font-semibold tracking-widest text-emerald-200 uppercase">
            <Waves className="size-4" />
            {t("eyebrow")}
          </p>
          <h2 className="font-display text-2xl">
            {locale === "vi" ? game.titleVi : game.titleEn}
          </h2>
        </div>
        <div className="flex gap-5 text-sm">
          <div>
            <span className="text-emerald-100/65">{t("score")}</span>
            <p className="flex items-center gap-2 text-2xl font-bold tabular-nums">
              <Fish className="size-5 text-amber-200" />
              {score}
            </p>
          </div>
          <div>
            <span className="text-emerald-100/65">{t("best")}</span>
            <p className="flex items-center gap-2 text-2xl font-bold tabular-nums">
              <Trophy className="size-5 text-amber-200" />
              {best}
            </p>
          </div>
        </div>
      </div>
      <div className="grid lg:grid-cols-[minmax(0,1fr)_260px]">
        <div
          ref={surface}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) pause();
          }}
          className="relative mx-auto w-full max-w-[min(620px,calc(72svh*720/820))]"
        >
          <canvas
            ref={canvas}
            tabIndex={0}
            aria-label={t("canvasLabel")}
            aria-describedby={`runner-controls-${game.id}`}
            className="block aspect-[720/820] w-full touch-none outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-200"
            onKeyDown={(event) => {
              if (
                event.altKey ||
                event.ctrlKey ||
                event.metaKey ||
                state.current.status !== "playing"
              )
                return;
              const input =
                event.key === "ArrowLeft"
                  ? "left"
                  : event.key === "ArrowRight"
                    ? "right"
                    : event.key === "ArrowUp"
                      ? "jump"
                      : null;
              if (input) {
                event.preventDefault();
                if (!event.repeat) action(input);
              }
              if (event.key === "Escape") pause();
            }}
            onPointerDown={(event) => {
              if (!event.isPrimary || state.current.status !== "playing")
                return;
              event.currentTarget.focus();
              event.currentTarget.setPointerCapture(event.pointerId);
              pointer.current = {
                id: event.pointerId,
                x: event.clientX,
                y: event.clientY,
              };
            }}
            onPointerUp={(event) => {
              const start = pointer.current;
              pointer.current = null;
              if (!start || start.id !== event.pointerId) return;
              const dx = event.clientX - start.x;
              const dy = event.clientY - start.y;
              if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
              if (Math.abs(dx) > Math.abs(dy))
                action(dx < 0 ? "left" : "right");
              else if (dy < 0) action("jump");
            }}
            onPointerCancel={() => {
              pointer.current = null;
            }}
          />
          {status === "playing" && (
            <button
              type="button"
              onClick={pause}
              aria-label={t("pause")}
              className="absolute top-3 right-3 flex size-11 items-center justify-center rounded-full bg-[#102e32]/80 text-white focus-visible:ring-2 focus-visible:ring-amber-200"
            >
              <Pause className="size-5" />
            </button>
          )}
          {status !== "playing" && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#08252d]/70 p-5">
              <div className="max-h-full w-full max-w-sm overflow-y-auto rounded-3xl border border-white/20 bg-[#12383b]/95 p-6 text-center shadow-2xl sm:p-8">
                <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-amber-100/10 text-amber-200">
                  {status === "over" ? (
                    <Trophy className="size-7" />
                  ) : (
                    <Waves className="size-7" />
                  )}
                </div>
                <h3 className="font-display text-2xl">
                  {t(
                    status === "ready"
                      ? "introTitle"
                      : status === "paused"
                        ? "paused"
                        : "gameOver",
                  )}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-emerald-50/80">
                  {status === "over"
                    ? t("result", { score, best })
                    : t(status === "ready" ? "intro" : "pauseHint")}
                </p>
                <button
                  type="button"
                  onClick={status === "paused" ? resume : start}
                  className="mt-6 min-h-12 w-full rounded-xl bg-amber-200 px-5 font-bold text-[#173b36] transition hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                  {t(
                    status === "paused"
                      ? "resume"
                      : status === "over"
                        ? "again"
                        : "start",
                  )}
                </button>
                <p className="mt-4 text-xs text-emerald-100/60">
                  {t("localBest")}
                </p>
              </div>
            </div>
          )}
          <div className="grid grid-cols-3 gap-3 border-t border-white/10 p-3">
            {(
              [
                ["left", ArrowLeft],
                ["jump", ArrowUp],
                ["right", ArrowRight],
              ] as const
            ).map(([value, Icon]) => (
              <button
                key={value}
                type="button"
                disabled={status !== "playing"}
                aria-label={t(value)}
                className={buttonClass}
                onClick={() => {
                  action(value);
                  canvas.current?.focus();
                }}
              >
                <Icon className="size-6" />
                <span className="sr-only lg:not-sr-only">{t(value)}</span>
              </button>
            ))}
          </div>
        </div>
        <aside className="border-t border-white/10 p-5 lg:border-t-0 lg:border-l lg:p-6">
          <h3 className="font-display text-xl">{t("howToPlay")}</h3>
          <p
            id={`runner-controls-${game.id}`}
            className="mt-3 text-sm leading-relaxed text-emerald-50/75"
          >
            {t("controls")}
          </p>
          <div className="mt-6 space-y-4 text-sm leading-relaxed text-emerald-50/80">
            <p className="rounded-xl bg-white/5 p-3">{t("fishRule")}</p>
            <p className="rounded-xl bg-white/5 p-3">{t("jumpRule")}</p>
            <p className="rounded-xl bg-white/5 p-3">{t("barrierRule")}</p>
          </div>
          <p className="mt-6 text-xs leading-relaxed text-emerald-100/55">
            {t("endRule")}
          </p>
        </aside>
      </div>
      <p className="sr-only" role="status">
        {status === "over"
          ? t("result", { score, best })
          : status === "paused"
            ? t("paused")
            : ""}
      </p>
    </section>
  );
}
