import { ENDINGS } from "@/data/so-tay/endings";
import { isRecord } from "@/lib/guards";
import { clamp } from "@/lib/math";
import { isDone } from "@/lib/so-tay-quest";
import type { ChapterProgress } from "@/types/so-tay";

/**
 * Player settings and the endings collection of "Sổ Tay Của Ngoại". Both
 * outlive a new game, so they are saved apart from chapter progress.
 */

export type TextSpeed = "slow" | "normal" | "fast" | "instant";

export const TEXT_SPEEDS: readonly TextSpeed[] = [
  "slow",
  "normal",
  "fast",
  "instant",
];

/** Typewriter speed for each setting; `instant` shows lines whole. */
export const CHARS_PER_SECOND: Record<TextSpeed, number> = {
  slow: 30,
  normal: 55,
  fast: 100,
  instant: Infinity,
};

export interface GameSettings {
  /** 0–1. Background music is still to come; the level is kept for it. */
  musicVolume: number;
  textSpeed: TextSpeed;
  /** Ink dots on the ground leading to the next goal. */
  guide: boolean;
}

export const DEFAULT_SETTINGS: GameSettings = {
  musicVolume: 0.7,
  textSpeed: "normal",
  guide: true,
};

export function parseSettings(value: unknown): GameSettings {
  if (!isRecord(value)) return DEFAULT_SETTINGS;
  const volume = value.musicVolume;
  return {
    musicVolume:
      typeof volume === "number" && Number.isFinite(volume)
        ? clamp(volume, 0, 1)
        : DEFAULT_SETTINGS.musicVolume,
    textSpeed: TEXT_SPEEDS.includes(value.textSpeed as TextSpeed)
      ? (value.textSpeed as TextSpeed)
      : DEFAULT_SETTINGS.textSpeed,
    guide:
      typeof value.guide === "boolean" ? value.guide : DEFAULT_SETTINGS.guide,
  };
}

/** Endings this progress has reached. */
export const reachedEndings = (progress: ChapterProgress) =>
  ENDINGS.filter(
    ({ after, flag, without }) =>
      isDone(progress, after) &&
      (!flag || progress.flags.includes(flag)) &&
      (!without || !progress.flags.includes(without)),
  ).map(({ id }) => id);

/** Saved endings, keeping only ones this build knows. */
export function parseEndings(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const known = new Set(ENDINGS.map(({ id }) => id));
  return [
    ...new Set(
      value.filter(
        (id): id is string => typeof id === "string" && known.has(id),
      ),
    ),
  ];
}
