import type { AchievementDefinition, StampSlot } from "@/types/gamification";

/** Per-species passport slots, in display order. */
export const STAMP_SLOTS: readonly StampSlot[] = [
  "discover",
  "explore",
  "journal",
  "game",
  "share",
];

/**
 * Small everyday actions a visitor can promise at the end of the landing
 * story. Copy lives in `landing.pledges.<id>` messages.
 */
export const PLEDGE_IDS = [
  "no-wildlife-products",
  "report-wildlife-crime",
  "responsible-travel",
] as const;

export type PledgeId = (typeof PLEDGE_IDS)[number];

/** Rank thresholds by completion percent; `legend` needs every slot earned. */
export const PASSPORT_RANKS = [
  { id: "seedling", minPercent: 0 },
  { id: "apprentice", minPercent: 10 },
  { id: "ranger", minPercent: 25 },
  { id: "guardian", minPercent: 50 },
  { id: "ambassador", minPercent: 75 },
  { id: "legend", minPercent: 100 },
] as const;

export type PassportRankId = (typeof PASSPORT_RANKS)[number]["id"];

// Titles and descriptions live in `gamification.achievements.<id>` messages.
export const ACHIEVEMENTS: readonly AchievementDefinition[] = [
  {
    id: "first-discovery",
    category: "exploration",
    rarity: "common",
    emoji: "🔍",
    rule: { kind: "count", metric: "discoveredAnimals", target: 1 },
  },
  {
    id: "field-spotter",
    category: "exploration",
    rarity: "rare",
    emoji: "🔭",
    rule: { kind: "count", metric: "discoveredAnimals", target: 5 },
  },
  {
    id: "deep-observer",
    category: "exploration",
    rarity: "common",
    emoji: "👀",
    rule: { kind: "count", metric: "exploredAnimals", target: 1 },
  },
  {
    id: "wetland-pathfinder",
    category: "exploration",
    rarity: "rare",
    emoji: "🧭",
    rule: { kind: "count", metric: "exploredAnimals", target: 5 },
  },
  {
    id: "province-hopper",
    category: "exploration",
    rarity: "rare",
    emoji: "🗺️",
    rule: { kind: "count", metric: "visitedRegions", target: 3 },
  },
  {
    id: "park-visitor",
    category: "exploration",
    rarity: "common",
    emoji: "🏞️",
    rule: { kind: "count", metric: "visitedParks", target: 1 },
  },
  {
    id: "first-journal",
    category: "learning",
    rarity: "common",
    emoji: "📓",
    rule: { kind: "count", metric: "completedJournals", target: 1 },
  },
  {
    id: "field-scholar",
    category: "learning",
    rarity: "rare",
    emoji: "📚",
    rule: { kind: "count", metric: "completedJournals", target: 3 },
  },
  {
    id: "first-game",
    category: "learning",
    rarity: "common",
    emoji: "🎮",
    rule: { kind: "count", metric: "playedGames", target: 1 },
  },
  {
    id: "game-ranger",
    category: "learning",
    rarity: "rare",
    emoji: "🕹️",
    rule: { kind: "count", metric: "playedGames", target: 5 },
  },
  {
    id: "first-signal",
    category: "conservation",
    rarity: "common",
    emoji: "📣",
    rule: { kind: "count", metric: "sharedAnimals", target: 1 },
  },
  {
    id: "community-signal",
    category: "conservation",
    rarity: "rare",
    emoji: "📡",
    rule: { kind: "count", metric: "sharedAnimals", target: 3 },
  },
  {
    id: "first-pledge",
    category: "conservation",
    rarity: "common",
    emoji: "🤝",
    rule: { kind: "count", metric: "pledges", target: 1 },
  },
  {
    id: "delta-promise",
    category: "conservation",
    rarity: "rare",
    emoji: "🌾",
    rule: { kind: "count", metric: "pledges", target: PLEDGE_IDS.length },
  },
  {
    id: "first-rescue",
    category: "conservation",
    rarity: "common",
    emoji: "🩹",
    rule: { kind: "count", metric: "rescuedAnimals", target: 1 },
  },
  {
    id: "rescue-team",
    category: "conservation",
    rarity: "rare",
    emoji: "🚑",
    rule: { kind: "count", metric: "rescuedAnimals", target: 5 },
  },
  {
    id: "passport-synced",
    category: "community",
    rarity: "common",
    emoji: "🔗",
    rule: { kind: "count", metric: "synced", target: 1 },
  },
  {
    id: "complete-species-page",
    category: "exploration",
    rarity: "rare",
    emoji: "🏅",
    featured: true,
    rule: { kind: "catalog", metric: "completeSpeciesPages", target: 1 },
  },
  {
    id: "delta-atlas",
    category: "exploration",
    rarity: "epic",
    emoji: "🌏",
    featured: true,
    rule: { kind: "catalog", metric: "visitedAllRegions", target: 1 },
  },
  {
    id: "park-passport",
    category: "exploration",
    rarity: "epic",
    emoji: "🏕️",
    rule: { kind: "catalog", metric: "visitedAllParks", target: 1 },
  },
  {
    id: "half-passport",
    category: "community",
    rarity: "rare",
    emoji: "🌗",
    rule: { kind: "catalog", metric: "completionPercent", target: 50 },
  },
  {
    id: "master-naturalist",
    category: "community",
    rarity: "epic",
    emoji: "👑",
    featured: true,
    rule: { kind: "catalog", metric: "completionPercent", target: 100 },
  },
];

export const getAchievementDefinition = (
  id: string,
): AchievementDefinition | undefined =>
  ACHIEVEMENTS.find((achievement) => achievement.id === id);
