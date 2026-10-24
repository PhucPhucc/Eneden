import type { AnimalThreatKind } from "@/types/animal";
import type { TrapKind } from "@/types/ranger";
import type { RedListStatus } from "@/types/region";

/**
 * Tuning for "Kiểm Lâm Mê Kông" (docs/ranger-game.md). Distances are in
 * tiles, times in seconds unless the name says otherwise.
 */

export const RANGER_PROGRESS_VERSION = 1;

export const PLAYER = {
  speed: 4.2,
  /** Pace at or below this counts as walking quietly. */
  quietPace: 0.6,
  /** Half-size of the feet hitbox. */
  radius: 0.28,
} as const;

/** One expedition runs from 05:30 to 23:00 game time. */
export const DAY = {
  seconds: 420,
  startHour: 5.5,
  endHour: 23,
} as const;

/** Game hours each activity pattern is out and about. */
export const ACTIVE_HOURS = {
  diurnal: [6, 19],
  nocturnal: [19, 24],
  crepuscular: [5, 8, 17, 21],
} as const;

export const TRAPS = {
  perExpedition: 8,
  /** Share of traps that hold an animal. */
  caughtShare: 0.5,
  revealRadius: 2.6,
  reach: 1.4,
  clearSeconds: 1.2,
  /** Keep traps away from the station so the walk out matters. */
  minStationDistance: 8,
} as const;

/** Each threat kind shows up as this kind of trap. */
export const TRAP_FOR_THREAT: Partial<Record<AnimalThreatKind, TrapKind>> = {
  hunting: "snare",
  trade: "cage",
  other: "net",
  pollution: "poison",
};

/** Threats that leave an animal stuck in the trap. */
export const CATCHING_THREATS: readonly AnimalThreatKind[] = [
  "hunting",
  "trade",
  "other",
];

/** Encounter choices at a caught animal, the right one first. */
export const RESCUE_CHOICES = ["station", "release-now", "keep-pet"] as const;

export const CRITTERS = {
  /** Wild animals out at once. */
  population: 6,
  spawnMinDistance: 7,
  wanderSpeed: 0.9,
  fleeSpeed: 4.6,
  /** A running ranger this close scares animals off. */
  fleeRadius: 3.4,
  /** Even a quiet ranger this close is too close. */
  personalSpace: 1.1,
  /** Quiet rangers within this range calm animals down. */
  calmRadius: 4.5,
  fadeSeconds: 0.8,
  respawnCheckSeconds: 3,
} as const;

export const PHOTO = {
  range: 4,
  holdSeconds: 1,
} as const;

export const FOLLOWERS = {
  max: 2,
  /** Trail spacing between the ranger and each follower. */
  spacing: 0.9,
} as const;

/** Habitat health (0–100) each action adds to the zone. */
export const HEALTH_GAIN = {
  trap: 3,
  rescue: 4,
  newPhoto: 2,
} as const;

/** Health a zone needs before these Red List statuses show up. */
export const STATUS_UNLOCK: Partial<Record<RedListStatus, number>> = {
  VU: 30,
  EN: 60,
  CR: 85,
};

export const STATION_REACH = 1.6;

/** ENV's free wildlife-crime hotline. */
export const WILDLIFE_HOTLINE = "1800 1522";
