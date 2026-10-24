import {
  CRITTERS,
  DAY,
  FOLLOWERS,
  HEALTH_GAIN,
  PLAYER,
  STATION_REACH,
  TRAPS,
} from "@/data/ranger";
import { clamp, smoothstep } from "@/lib/math";
import {
  canPhotograph,
  isQuiet,
  placeFollowers,
  stepCritter,
} from "@/lib/ranger-ai";
import {
  activeSpecies,
  placeTraps,
  spawnCritter,
  unlockedSpecies,
  type ZoneSpecies,
} from "@/lib/ranger-spawn";
import {
  distance,
  facingFrom,
  moveWithCollision,
  tileCenter,
} from "@/lib/ranger-world";
import { seededRoller } from "@/lib/seeded-random";
import type {
  Critter,
  Follower,
  Player,
  Trap,
  Vec,
  ZoneMap,
} from "@/types/ranger";

/**
 * One expedition: a game day from dawn to night on one zone. The canvas
 * loop calls `stepExpedition` every frame; actions come from the UI. All
 * randomness runs off `rng`, so a seed replays the same day.
 */

export interface ExpeditionWorld {
  map: ZoneMap;
  reachable: ReadonlySet<number>;
  species: readonly ZoneSpecies[];
  /** Zone habitat health (0–100) when the expedition started. */
  health: number;
}

export interface ExpeditionStats {
  trapsCleared: number;
  /** Slugs brought to the station, plus those a teammate carried. */
  rescued: string[];
  /** Species photographed this expedition (each once). */
  photos: string[];
  newPhotos: string[];
  rightChoices: number;
  choices: number;
}

export interface Expedition {
  seed: number;
  rng: number;
  elapsed: number;
  player: Player;
  /** Recent ranger positions, newest first, for followers to walk. */
  trail: Vec[];
  traps: Trap[];
  critters: Critter[];
  followers: Follower[];
  stats: ExpeditionStats;
  spawnTimer: number;
  nextId: number;
}

const TRAIL_STEP = 0.12;
const TRAIL_LENGTH = 40;

export function gameHour(elapsed: number): number {
  const t = clamp(elapsed / DAY.seconds, 0, 1);
  return DAY.startHour + (DAY.endHour - DAY.startHour) * t;
}

export function isNight(hour: number): boolean {
  return hour >= 19 || hour < 6;
}

/** How dark the scene is: 0 at midday, about 0.78 at night. */
export function darkness(hour: number): number {
  const dawn = 1 - smoothstep(5, 7, hour);
  const dusk = smoothstep(17.5, 19.5, hour);
  return 0.78 * Math.max(dawn * 0.45, dusk);
}

/** A seeded roller that writes its state back into the expedition. */
function roller(expedition: Expedition) {
  const inner = seededRoller(expedition.rng);
  return () => {
    const value = inner.roll();
    expedition.rng = inner.seed;
    return value;
  };
}

export function createExpedition(
  world: ExpeditionWorld,
  seed: number,
): Expedition {
  const start = tileCenter(world.map.start);
  const expedition: Expedition = {
    seed,
    rng: seed >>> 0,
    elapsed: 0,
    player: { ...start, facing: 2, pace: 0, stride: 0 },
    trail: [start],
    traps: [],
    critters: [],
    followers: [],
    stats: {
      trapsCleared: 0,
      rescued: [],
      photos: [],
      newPhotos: [],
      rightChoices: 0,
      choices: 0,
    },
    spawnTimer: 0,
    nextId: 0,
  };
  expedition.traps = placeTraps(
    world.map,
    world.reachable,
    unlockedSpecies(world.species, world.health),
    roller(expedition),
  );
  return expedition;
}

export interface MoveInput {
  /** Direction, length at most 1 (see `clampInput`). */
  x: number;
  y: number;
  /** 0–1: 1 runs, at or below `PLAYER.quietPace` sneaks. */
  pace: number;
}

function stepPlayer(
  expedition: Expedition,
  map: ZoneMap,
  input: MoveInput,
  dt: number,
) {
  const { player } = expedition;
  const length = Math.hypot(input.x, input.y);
  player.pace = length > 0 ? input.pace : 0;
  if (!length) return;
  const step = PLAYER.speed * input.pace * dt;
  const next = moveWithCollision(
    map,
    player,
    (input.x / length) * step,
    (input.y / length) * step,
    PLAYER.radius,
  );
  player.stride += distance(player, next);
  player.facing = facingFrom(input.x, input.y, player.facing);
  player.x = next.x;
  player.y = next.y;

  if (distance(player, expedition.trail[0]) >= TRAIL_STEP) {
    expedition.trail.unshift({ x: player.x, y: player.y });
    expedition.trail.length = Math.min(expedition.trail.length, TRAIL_LENGTH);
  }
}

function stepCritters(
  expedition: Expedition,
  world: ExpeditionWorld,
  dt: number,
) {
  const roll = roller(expedition);
  const hour = gameHour(expedition.elapsed);
  const out = activeSpecies(world.species, world.health, hour);
  const outSlugs = new Set(out.map(({ animal }) => animal.slug));

  for (const critter of expedition.critters) {
    // Its active hours are over: it slips away.
    if (!outSlugs.has(critter.slug)) critter.leaving = true;
    stepCritter(critter, expedition.player, world.map, dt, roll);
  }
  expedition.critters = expedition.critters.filter(
    (critter) => !(critter.leaving && critter.fade <= 0),
  );

  expedition.spawnTimer -= dt;
  if (expedition.spawnTimer > 0) return;
  expedition.spawnTimer = CRITTERS.respawnCheckSeconds;
  const staying = expedition.critters.filter(({ leaving }) => !leaving);
  if (staying.length >= CRITTERS.population) return;
  const critter = spawnCritter(
    world.map,
    world.reachable,
    out,
    expedition.player,
    roll,
    `critter-${expedition.nextId}`,
  );
  if (critter) {
    expedition.nextId += 1;
    expedition.critters.push(critter);
  }
}

/** Advances the day, the ranger, the animals and trap discovery. */
export function stepExpedition(
  expedition: Expedition,
  world: ExpeditionWorld,
  input: MoveInput,
  dt: number,
): void {
  expedition.elapsed = Math.min(DAY.seconds, expedition.elapsed + dt);
  stepPlayer(expedition, world.map, input, dt);
  placeFollowers(expedition.followers, expedition.trail);
  stepCritters(expedition, world, dt);
  for (const trap of expedition.traps) {
    if (
      !trap.revealed &&
      distance(trap, expedition.player) <= TRAPS.revealRadius
    ) {
      trap.revealed = true;
    }
  }
}

export function isExpeditionOver(expedition: Expedition): boolean {
  return expedition.elapsed >= DAY.seconds;
}

export type ActionTarget =
  | { kind: "trap"; trap: Trap }
  | { kind: "station" }
  | { kind: "photo"; critter: Critter };

/**
 * What the action button does right now: a trap within reach first, then
 * handing rescued animals in at the station, then a photo.
 */
export function actionTarget(
  expedition: Expedition,
  map: ZoneMap,
): ActionTarget | null {
  const { player } = expedition;
  const trap = expedition.traps
    .filter(
      (item) =>
        item.revealed && !item.cleared && distance(item, player) <= TRAPS.reach,
    )
    .sort((a, b) => distance(a, player) - distance(b, player))[0];
  if (trap) return { kind: "trap", trap };

  if (
    expedition.followers.length &&
    distance(player, tileCenter(map.start)) <= STATION_REACH
  ) {
    return { kind: "station" };
  }

  if (!isQuiet(player)) return null;
  const critter = expedition.critters
    .filter((item) => canPhotograph(item, player))
    .sort((a, b) => distance(a, player) - distance(b, player))[0];
  return critter ? { kind: "photo", critter } : null;
}

/** Marks a trap cleared; returns the animal caught in it, if any. */
export function clearTrap(
  expedition: Expedition,
  trapId: string,
): string | null {
  const trap = expedition.traps.find(({ id }) => id === trapId);
  if (!trap || trap.cleared) return null;
  trap.cleared = true;
  expedition.stats.trapsCleared += 1;
  return trap.caughtSlug;
}

/**
 * After the rescue question: the animal follows the ranger, or a teammate
 * carries it when the ranger's hands are full. Either way it is rescued.
 */
export function takeRescue(
  expedition: Expedition,
  slug: string,
  rightChoice: boolean,
): "follows" | "teammate" {
  expedition.stats.choices += 1;
  if (rightChoice) expedition.stats.rightChoices += 1;
  if (expedition.followers.length < FOLLOWERS.max) {
    const { player } = expedition;
    expedition.followers.push({ slug, rightChoice, x: player.x, y: player.y });
    return "follows";
  }
  expedition.stats.rescued.push(slug);
  return "teammate";
}

/** Hands every follower in at the station. */
export function deliverFollowers(expedition: Expedition): Follower[] {
  const delivered = expedition.followers;
  expedition.followers = [];
  expedition.stats.rescued.push(...delivered.map(({ slug }) => slug));
  return delivered;
}

/** Records a photo; `isNew` when the album has never had this species. */
export function takePhoto(
  expedition: Expedition,
  critter: Critter,
  albumHas: (slug: string) => boolean,
): { isNew: boolean } {
  const { stats } = expedition;
  const isNew =
    !albumHas(critter.slug) && !stats.newPhotos.includes(critter.slug);
  if (!stats.photos.includes(critter.slug)) stats.photos.push(critter.slug);
  if (isNew) stats.newPhotos.push(critter.slug);
  // A photographed animal wanders on, so the same one can't be snapped again.
  critter.mood = "wander";
  critter.timer = 0;
  critter.leaving = true;
  return { isNew };
}

export interface ExpeditionSummary {
  trapsCleared: number;
  trapsTotal: number;
  rescued: string[];
  photos: string[];
  newPhotos: string[];
  rightChoices: number;
  choices: number;
  /** Habitat health this expedition adds to the zone. */
  healthGain: number;
}

export function summarizeExpedition(expedition: Expedition): ExpeditionSummary {
  const { stats } = expedition;
  // Followers left on the trail at nightfall still reach the station.
  const rescued = [
    ...stats.rescued,
    ...expedition.followers.map(({ slug }) => slug),
  ];
  return {
    trapsCleared: stats.trapsCleared,
    trapsTotal: expedition.traps.length,
    rescued,
    photos: [...stats.photos],
    newPhotos: [...stats.newPhotos],
    rightChoices: stats.rightChoices,
    choices: stats.choices,
    healthGain:
      stats.trapsCleared * HEALTH_GAIN.trap +
      rescued.length * HEALTH_GAIN.rescue +
      stats.newPhotos.length * HEALTH_GAIN.newPhoto,
  };
}
