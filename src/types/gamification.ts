export type StampCategory =
  | "learning"
  | "exploration"
  | "conservation"
  | "community";

export type StampSourceType =
  | "quiz"
  | "matching"
  | "explore"
  | "share"
  | "sponsor"
  | "personality_quiz";

export type AchievementCategory =
  | "learning"
  | "exploration"
  | "conservation"
  | "community";

export type AchievementRarity = "common" | "rare" | "epic";

export type AchievementMetric =
  | "completed_games"
  | "completed_personality_quiz"
  | "explored_animals"
  | "explored_regions"
  | "shared_animals"
  | "sponsored_animals"
  | "stamps_collected"
  | "synced_passport"
  | "visited_partner_parks";

export interface StampDefinition {
  id: string;
  category: StampCategory;
  sourceType: StampSourceType;
  titleVi: string;
  titleEn: string;
  descriptionVi: string;
  descriptionEn: string;
  featured?: boolean;
  animalSlug?: string;
}

export interface StampTemplate {
  category: StampCategory;
  sourceType: Exclude<StampSourceType, "personality_quiz">;
  titleVi: string;
  titleEn: string;
  descriptionVi: string;
  descriptionEn: string;
}

export interface AchievementDefinition {
  id: string;
  category: AchievementCategory;
  rarity: AchievementRarity;
  metric: AchievementMetric;
  target: number;
  titleVi: string;
  titleEn: string;
  descriptionVi: string;
  descriptionEn: string;
  featured?: boolean;
}

export interface TrackedActions {
  completedGameIds: string[];
  exploredAnimalSlugs: string[];
  exploredRegionSlugs: string[];
  visitedParkSlugs: string[];
  sharedAnimalSlugs: string[];
  sponsoredAnimalSlugs: string[];
  completedPersonalityQuiz: boolean;
  syncedPassport: boolean;
}

export interface UserGamificationProgress {
  stamps: string[];
  achievements: string[];
  discountCodes: string[];
  trackedActions: TrackedActions;
}

export interface AchievementProgress {
  definition: AchievementDefinition;
  current: number;
  target: number;
  unlocked: boolean;
}

export type UnlockNotificationType = "stamp" | "achievement";

export interface UnlockNotification {
  type: UnlockNotificationType;
  id: string;
  rarity?: AchievementRarity;
  titleVi: string;
  titleEn: string;
  descriptionVi: string;
  descriptionEn: string;
}
