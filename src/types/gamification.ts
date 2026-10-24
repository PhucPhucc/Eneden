import type { PledgeId } from "@/data/gamification";
import type { JournalTaskId } from "@/lib/animal-journal";

/** Per-species passport slots, in display order. */
export type StampSlot = "discover" | "explore" | "journal" | "game" | "share";

export type VisaKind = "park" | "region";

/** Everything that can surface an unlock toast as a stamp. */
export type StampKind = StampSlot | VisaKind;

export type AchievementCategory =
  "learning" | "exploration" | "conservation" | "community";

export type AchievementRarity = "common" | "rare" | "epic";

export interface LocalizedName {
  vi: string;
  en: string;
}

/**
 * Passport progress is one set of event strings (see `progressKeys` in
 * `src/lib/gamification.ts`). Sorted, unique and validated.
 */
export interface UserProgress {
  events: string[];
}

/** Metrics computable from events alone, so they can unlock anywhere. */
export type CountMetric =
  | "discoveredAnimals"
  | "exploredAnimals"
  | "completedJournals"
  | "playedGames"
  | "sharedAnimals"
  | "visitedParks"
  | "visitedRegions"
  | "pledges"
  | "rescuedAnimals"
  | "synced";

/** Metrics that need the Firestore catalog; claimed on the passport page. */
export type CatalogMetric =
  | "completeSpeciesPages"
  | "visitedAllRegions"
  | "visitedAllParks"
  | "completionPercent";

export type AchievementRule =
  | { kind: "count"; metric: CountMetric; target: number }
  | { kind: "catalog"; metric: CatalogMetric; target: number };

export interface AchievementDefinition {
  id: string;
  category: AchievementCategory;
  rarity: AchievementRarity;
  emoji: string;
  featured?: boolean;
  rule: AchievementRule;
}

export interface AchievementProgress {
  definition: AchievementDefinition;
  current: number;
  target: number;
  unlocked: boolean;
}

export type ProgressEvent =
  | { kind: "discover"; animal: string; region: string }
  | { kind: "explore"; animal: string }
  | { kind: "journal-task"; animal: string; task: JournalTaskId }
  | { kind: "journal"; animal: string }
  | { kind: "game"; animal: string; gameId: string }
  | { kind: "share"; animal: string }
  | { kind: "park"; park: string }
  | { kind: "region"; region: string }
  | { kind: "pledge"; pledge: PledgeId }
  | { kind: "rescue"; animal: string }
  | { kind: "synced" }
  | { kind: "milestone"; achievementId: string };

export type UnlockNotification =
  | {
      id: string;
      type: "stamp";
      kind: StampKind;
      name?: LocalizedName;
    }
  | {
      id: string;
      type: "achievement";
      achievementId: string;
      rarity: AchievementRarity;
    };
