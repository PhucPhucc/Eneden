import type { Locale } from "@/i18n/config";
import type { Animal } from "@/types/animal";

export type GameType =
  | "quiz"
  | "matching"
  | "puzzle"
  | "sort"
  | "ecosystem-arcade"
  | "migration-journey"
  | "forest-guardian";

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

export type EcosystemSpeciesRole = "prey" | "observe" | "rival" | "hazard";

export interface EcosystemSpecies {
  id: string;
  nameVi: string;
  nameEn: string;
  scientificName: string;
  role: EcosystemSpeciesRole;
  spriteIndex: number;
  minimumStage: 1 | 2 | 3;
  energy: number;
  points: number;
  balanceImpact: number;
  factVi: string;
  factEn: string;
  sourceUrl: string;
}

export interface EcosystemArcadeConfig {
  durationSeconds: number;
  worldWidth: number;
  worldHeight: number;
  arenaImageUrl: string;
  atlasImageUrl: string;
  atlasColumns: number;
  atlasRows: number;
  playerSpriteIndices: [number, number, number];
  stageThresholds: [number, number];
  adultPreyTarget: number;
  targetDiscoveries: number;
  minimumBalance: number;
  species: EcosystemSpecies[];
}

/**
 * A short field-notebook card: one sentence shown the moment its trigger
 * happens in play, collected for the end-of-game notebook with its source.
 */
export interface GameCard {
  id: string;
  /** Gameplay moment that unlocks the card; stage cards use `cardId` instead. */
  trigger?: string;
  titleVi: string;
  titleEn: string;
  textVi: string;
  textEn: string;
  sourceUrl: string;
}
export interface Takeaway {
  id: string;
  textVi: string;
  textEn: string;
}

export const CRANE_TRIGGERS = [
  "intro",
  "sedge",
  "power-line",
  "poison",
  "dry-wetland",
  "arrival",
] as const;
export type CraneTrigger = (typeof CRANE_TRIGGERS)[number];
export type CraneScenery = "forest" | "floodplain" | "river" | "grassland";
export interface CraneStage {
  id: string;
  nameVi: string;
  nameEn: string;
  scenery: CraneScenery;
  /** Stage length in seconds of flight. */
  seconds: number;
  /** Relative frequency (0–1) of each obstacle type along the stage. */
  powerLines: number;
  poisonFields: number;
  dryWetlands: number;
  sedgeFields: number;
  cardId?: string;
}
/** Side-scrolling flight: the player leads a crane flock between stopovers. */
export interface MigrationJourneyConfig {
  flockSize: number;
  minSurvivors: number;
  stages: CraneStage[];
  cards: GameCard[];
  takeaways: Takeaway[];
}

export const OTTER_TRIGGERS = [
  "intro",
  "fish",
  "trap",
  "poacher",
  "fire",
  "camera",
  "den",
] as const;
export type OtterTrigger = (typeof OTTER_TRIGGERS)[number];
export interface OtterStage {
  id: string;
  nameVi: string;
  nameEn: string;
  season: "wet" | "dry";
  seconds: number;
  fishGoal: number;
  /** Relative frequency (0–1) of hazards along the stage. */
  traps: number;
  poachers: number;
  smoke: number;
  cardId?: string;
}
/** Side-view swim through U Minh canals: feed the cubs, dodge human threats. */
export interface ForestGuardianConfig {
  hearts: number;
  stages: OtterStage[];
  cards: GameCard[];
  takeaways: Takeaway[];
}
