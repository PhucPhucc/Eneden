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

/** Educational content shared by the strategy games; every fact cites a source. */
export interface GameFact {
  id: string;
  textVi: string;
  textEn: string;
  sourceUrl: string;
}
export interface KnowledgeOption {
  textVi: string;
  textEn: string;
  correct: boolean;
}
/** Same shape as quiz questions so CMS editors reuse one form. */
export interface KnowledgeQuestion {
  questionVi: string;
  questionEn: string;
  factRevealVi: string;
  factRevealEn: string;
  options: KnowledgeOption[];
}
export interface Takeaway {
  id: string;
  textVi: string;
  textEn: string;
}

export interface MigrationThreat {
  id: string;
  nameVi: string;
  nameEn: string;
  /** Chance (0–1) the threat strikes while the flock feeds at a stop. */
  risk: number;
  /** Maximum birds lost when it strikes. */
  loss: number;
  factId: string;
}
export interface MigrationStop {
  id: string;
  nameVi: string;
  nameEn: string;
  /** Position in a 0–100 map viewBox. */
  x: number;
  y: number;
  /** Habitat quality, 0–3. */
  food: number;
  water: number;
  threatIds: string[];
  factId: string;
}
export interface MigrationRoute {
  from: string;
  to: string;
  days: number;
}
export interface MigrationJourneyConfig {
  startId: string;
  goalId: string;
  flockSize: number;
  minSurvivors: number;
  days: number;
  stops: MigrationStop[];
  routes: MigrationRoute[];
  threats: MigrationThreat[];
  facts: GameFact[];
  questions: KnowledgeQuestion[];
  takeaways: Takeaway[];
}

export type GuardianActionId =
  "patrol" | "water" | "outreach" | "camera" | "restore";
export interface GuardianZone {
  id: string;
  nameVi: string;
  nameEn: string;
  /** Position in a 0–100 map viewBox. */
  x: number;
  y: number;
  /** Starting values, 0–100. */
  habitat: number;
  fireRisk: number;
  pressure: number;
  snares: number;
  otters: number;
  factId: string;
}
export interface GuardianAction {
  id: GuardianActionId;
  cost: number;
  factId: string;
}
export interface ForestGuardianConfig {
  turns: number;
  actionPoints: number;
  /** Seasons cycle through this list, one per turn. */
  seasons: ("dry" | "wet")[];
  targetOtters: number;
  targetHabitat: number;
  zones: GuardianZone[];
  actions: GuardianAction[];
  facts: GameFact[];
  questions: KnowledgeQuestion[];
  takeaways: Takeaway[];
}
