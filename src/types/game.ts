import type { Locale } from "@/i18n/config";
import type { Animal } from "@/types/animal";

export type GameType = "quiz" | "matching" | "puzzle" | "sort" | "photo-safari";

export interface AnimalGame {
  id: string;
  type: GameType;
  version: number;
  enabled: boolean;
  titleVi: string;
  titleEn: string;
  descriptionVi: string;
  descriptionEn: string;
  config: Record<string, unknown>;
  /** Only the adapter may set this: preserves pre-registry Passport IDs. */
  legacy?: boolean;
}

export interface GameModuleProps {
  animal: Animal;
  game: AnimalGame;
  locale: Locale;
  onComplete: () => void;
}

export interface Point {
  x: number;
  y: number;
}
export interface Rect extends Point {
  width: number;
  height: number;
}
export interface SafariZone extends Rect {
  id: string;
  nameVi: string;
  nameEn: string;
}
export interface SafariFact {
  id: string;
  textVi: string;
  textEn: string;
  sourceUrl: string;
}
export interface SafariBird {
  id: string;
  zoneId: string;
  factId: string;
  path: Point[];
}
export interface PhotoSafariConfig {
  width: number;
  height: number;
  backgroundUrl: string;
  spriteUrl: string;
  /** Atlas rectangles, in source image pixels: idle, walk, feed, alert. */
  frames: Rect[];
  birdWidth: number;
  birdHeight: number;
  zones: SafariZone[];
  birds: SafariBird[];
  facts: SafariFact[];
  minRatio: number;
  maxRatio: number;
  scareDelay: number;
  calmDelay: number;
  walkSpeed: number;
  fleeSpeed: number;
}
