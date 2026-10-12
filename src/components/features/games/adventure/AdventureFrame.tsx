"use client";

import { PauseIcon, PlayIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import type { AdventurePhase } from "./use-adventure";

/** Card shell, header (stage, title, HUD, pause) and the 16:9 play area. */
export function AdventureFrame({
  stageLabel,
  title,
  hud,
  phase,
  onTogglePause,
  progress,
  progressLabel,
  fill = false,
  children,
}: {
  stageLabel: string;
  title: string;
  hud: ReactNode;
  phase: AdventurePhase;
  onTogglePause: () => void;
  progress: number;
  progressLabel: string;
  /** Fill the parent's height (portrait games) instead of a fixed 16:9 area. */
  fill?: boolean;
  children: ReactNode;
}) {
  const t = useTranslations("game.adventure");
  return (
    <section
      className={cn(
        "w-full overflow-hidden rounded-3xl border border-emerald-950/15 bg-[#dff6e5] text-emerald-950 shadow-[0_24px_70px_rgba(21,78,66,0.18)] dark:border-emerald-100/15 dark:bg-[#102d2a] dark:text-emerald-50",
        fill && "flex h-full flex-col",
      )}
    >
      <header className="flex flex-wrap items-center gap-3 border-b border-emerald-950/10 px-4 py-3 sm:px-5 dark:border-emerald-100/10">
        <div className="min-w-0 basis-full sm:flex-1 sm:basis-auto">
          <p className="text-xs font-semibold text-emerald-700 dark:text-amber-300">
            {stageLabel}
          </p>
          <h2 className="truncate font-display text-lg font-bold">{title}</h2>
        </div>
        <div className="flex flex-1 items-center justify-between gap-3 text-sm font-semibold sm:flex-none sm:justify-end">
          {hud}
          {(phase === "play" || phase === "paused") && (
            <Button
              size="icon"
              variant="outline"
              aria-label={phase === "play" ? t("pause") : t("resume")}
              onClick={onTogglePause}
            >
              {phase === "play" ? <PauseIcon /> : <PlayIcon />}
            </Button>
          )}
        </div>
        <progress
          max={1}
          value={progress}
          aria-label={progressLabel}
          className="h-1 w-full overflow-hidden rounded-full [&::-moz-progress-bar]:bg-emerald-600 [&::-webkit-progress-bar]:bg-emerald-950/10 [&::-webkit-progress-value]:bg-emerald-600"
        />
      </header>
      <div
        className={
          fill
            ? "relative min-h-0 w-full flex-1"
            : "relative h-[62svh] max-h-[640px] min-h-[380px] w-full sm:h-auto sm:min-h-0 sm:aspect-[16/9]"
        }
      >
        {children}
      </div>
    </section>
  );
}

/** Stage name card shown while the next stage loads in. */
export function StageBanner({
  label,
  name,
  children,
}: {
  label: string;
  name: string;
  children?: ReactNode;
}) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center px-4">
      <div className="rounded-2xl bg-emerald-950/80 px-6 py-3 text-center text-white shadow-xl backdrop-blur">
        <p className="text-xs font-semibold text-amber-200">{label}</p>
        <p className="font-display text-2xl font-bold">{name}</p>
        {children}
      </div>
    </div>
  );
}

/** Dimmed overlay with a centred panel for the intro, pause and end screens. */
export function AdventureOverlay({ children }: { children: ReactNode }) {
  return (
    <div className="absolute inset-0 z-20 grid place-items-center overflow-y-auto bg-emerald-950/55 p-4 backdrop-blur-[2px]">
      <div className="my-auto w-full max-w-xl rounded-3xl border border-white/20 bg-[#f4fff4] p-5 text-emerald-950 shadow-2xl sm:p-7 dark:bg-[#173b35] dark:text-emerald-50">
        {children}
      </div>
    </div>
  );
}

export function AdventureIntro({
  title,
  intro,
  rules,
  note,
  onStart,
}: {
  title: string;
  intro: string;
  rules: { icon: ReactNode; text: string }[];
  note?: string;
  onStart: () => void;
}) {
  const t = useTranslations("game.adventure");
  return (
    <div className="grid gap-4">
      <h3 className="font-display text-2xl font-bold">{title}</h3>
      <p>{intro}</p>
      <ul className="grid gap-2 text-sm">
        {rules.map((rule) => (
          <li key={rule.text} className="flex items-center gap-2">
            {rule.icon}
            {rule.text}
          </li>
        ))}
      </ul>
      {note && <p className="text-xs opacity-75">{note}</p>}
      <Button className="min-h-12 text-base" onClick={onStart}>
        {t("start")}
      </Button>
    </div>
  );
}

export function AdventurePaused({ onResume }: { onResume: () => void }) {
  const t = useTranslations("game.adventure");
  return (
    <div className="grid gap-4 text-center">
      <h3 className="font-display text-2xl font-bold">{t("paused")}</h3>
      <Button className="min-h-12" onClick={onResume}>
        {t("resume")}
      </Button>
    </div>
  );
}

export const ADVENTURE_CANVAS_CLASS =
  "size-full touch-none outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-amber-300";
