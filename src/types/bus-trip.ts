/**
 * "Chuyến xe Eneden": a one-off event game. Everything it stores lives under
 * `busTrip/{eventCode}` so the whole event can be deleted afterwards
 * (see docs/chuyen-xe-eneden.md).
 */

/** `busTrip/{eventCode}`. Times are epoch milliseconds once parsed. */
export interface BusTripEvent {
  eventCode: string;
  nameVi: string;
  nameEn: string;
  opensAt: number;
  closesAt: number;
}

export const BUS_TRIP_ITEM_KINDS = [
  "food",
  "wrong-food",
  "trash",
  "obstacle",
] as const;
export type BusTripItemKind = (typeof BUS_TRIP_ITEM_KINDS)[number];

/** Something on the road in stage 3. Without `imageUrl` a placeholder is drawn. */
export interface BusTripItem {
  id: string;
  nameVi: string;
  nameEn: string;
  kind: BusTripItemKind;
  imageUrl?: string;
}

export const BUS_TRIP_SPRITE_KEYS = [
  "standing",
  "inBus",
  "busSide",
  "busTop",
  "station",
  "road",
  "garden",
  "wrongWay",
  /** Round portrait wherever the event shows the animal small. */
  "avatar",
] as const;
export type BusTripSpriteKey = (typeof BUS_TRIP_SPRITE_KEYS)[number];

/**
 * One question the player can tap in the stage 1 chat, answered by the
 * animal in the first person from the species' sourced fields.
 */
export interface BusTripChatEntry {
  id: string;
  questionVi: string;
  questionEn: string;
  answerVi: string;
  answerEn: string;
}

/** `busTrip/{eventCode}/species/{animalSlug}`. Identity, regions and diet stay on `animals/{slug}`. */
export interface BusTripSpecies {
  animalSlug: string;
  enabled: boolean;
  version: number;
  /** The animal's first chat message. */
  greetingVi: string;
  greetingEn: string;
  /** Asked in any order; stage 2 opens once every question is answered. */
  chat: BusTripChatEntry[];
  sprites: Partial<Record<BusTripSpriteKey, string>>;
  items: BusTripItem[];
}

/** One event as the page and the API read it. */
export interface BusTripData {
  event: BusTripEvent;
  species: BusTripSpecies[];
}

export interface BusRoute {
  regionSlug: string;
  /** Shared with the paper tables at the event. */
  busNo: string;
  correct: boolean;
}

export interface BusTripRoadConfig {
  durationSeconds: number;
  /** World units per second at the start and the end of the run. */
  startSpeed: number;
  endSpeed: number;
  /** Seconds between rows of items at the start and the end. */
  startGap: number;
  endGap: number;
  /** Chance that a row holds two items instead of one. */
  doubleRowChance: number;
  /** Relative weights for which kind a spawned item is. */
  weights: Record<BusTripItemKind, number>;
  points: Record<BusTripItemKind, number>;
  /** Extra points per food already in the streak, capped at `maxStreakBonus` steps. */
  streakBonus: number;
  maxStreakBonus: number;
  /** After an obstacle the bus crawls at `stunFactor` speed for `stunSeconds`. */
  stunSeconds: number;
  stunFactor: number;
}

export type BusTripStage = "ticket" | "stop" | "road" | "arrival";
/**
 * How a completion was earned. The game is online only now, so new tickets
 * are always "game"; "field" (the paper tables) stays readable on the TV for
 * tickets numbered before it was dropped.
 */
export type BusTripVia = "game" | "field";

/** A promise the player writes at the safe garden, signed with their name. */
export interface BusTripPledge {
  text: string;
  /** Typed signature. */
  name: string;
}

/** What one device remembers about its ticket for one event. */
export interface BusTripProgress {
  eventCode: string;
  ticketId: string;
  animalSlug: string;
  stage: BusTripStage;
  seed: number;
  /**
   * False until the draw screen has shown which animal was drawn. Tickets
   * saved before the draw screen existed have none and skip it.
   */
  revealed?: boolean;
  /** Chat questions already answered, in the order they were asked. */
  asked?: string[];
  /** Typed before the draw; signs the pledge at stage 4. */
  playerName?: string;
  /** Stage 1 hunt: the animal's "?" pin was opened on the map. */
  found?: true;
  /** Stage 1 hunt: other "?" pins opened while looking; drives the hint. */
  misses?: number;
  /** Stage 1 hunt: the player agreed, at the end of the animal's page, to take it home. */
  rescued?: true;
  via?: "game";
  score?: number;
  /** Set once the completion API has accepted this ticket. */
  ticketNo?: number;
  /** Signed at the safe garden; only for `via: "game"`. */
  pledge?: BusTripPledge;
  /** The completion API has stored `pledge`. */
  pledgeSent?: boolean;
}
