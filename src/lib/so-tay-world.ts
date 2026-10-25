import { CRITTERS, PLAYER } from "@/data/ranger";
import { USE_REACH, WALK_SPEED } from "@/data/so-tay/world";
import { canPhotograph, isQuiet, pointAlongTrail } from "@/lib/ranger-ai";
import { distance, facingFrom, moveWithCollision } from "@/lib/ranger-world";
import type { Critter, Facing, Player, Vec, ZoneMap } from "@/types/ranger";
import type { AreaExit, FlockConfig, Rect, WorldThing } from "@/types/so-tay";

/**
 * One area of "Sổ Tay Của Ngoại" in play: Út walking, Edi trailing behind
 * and, in cô Ba's fields, the cò ốc flock. Reuses the M1 tile world
 * (collision, facing, quiet walking); the state is mutated in place by the
 * frame loop, like an M1 expedition.
 */
export interface WorldState {
  player: Player;
  /** Recent positions, newest first, for Edi to walk. */
  trail: Vec[];
  /** Edi floats on its own, easing after Út so it never steps or snaps. */
  edi: Vec & { facing: Facing };
  flocks: FlockState[];
  /** A rescued bird walking behind Edi (the swamphen), if any. */
  escort: Escort | null;
}

export interface Escort extends Vec {
  slug: string;
  /** Walking left: the sprite is flipped. */
  flip: boolean;
  /** Tiles walked, for the stepping pose. */
  stride: number;
}

export interface FlockState {
  config: FlockConfig;
  birds: Critter[];
  /** Index into `config.patches` where the flock is now. */
  patch: number;
  /** Seconds since it last landed or was startled, for flying home. */
  calm: number;
  /** Kept in its start patch until called out (the jacana before the wait). */
  held: boolean;
}

const TRAIL_STEP = 0.12;
const TRAIL_LENGTH = 30;
/** How far behind Út Edi floats, along Út's path. */
const EDI_GAP = 1.1;
/** How quickly Edi closes in on its spot (per second, exponential). */
const EDI_FOLLOW = 7;
/** Edi turns only when drifting faster than this (tiles per second). */
const EDI_TURN_SPEED = 0.8;
/** How far behind Út an escorted bird walks, behind Edi. */
const ESCORT_GAP = 2;
/** A bird walks: it closes in more slowly than Edi floats. */
const ESCORT_FOLLOW = 4;
const BIRD_RADIUS = 0.3;

export interface MoveInput {
  x: number;
  y: number;
  /** 0–1: 1 runs, at or below `PLAYER.quietPace` sneaks. */
  pace: number;
}

export const inRect = (point: Vec, rect: Rect) =>
  point.x >= rect.x &&
  point.x < rect.x + rect.width &&
  point.y >= rect.y &&
  point.y < rect.y + rect.height;

const pointIn = (rect: Rect, roll: () => number): Vec => ({
  x: rect.x + roll() * rect.width,
  y: rect.y + roll() * rect.height,
});

const rectCenter = (rect: Rect): Vec => ({
  x: rect.x + rect.width / 2,
  y: rect.y + rect.height / 2,
});

function createFlock(
  config: FlockConfig,
  roll: () => number,
  held: boolean,
): FlockState {
  const patch = held ? (config.startPatch ?? 0) : 0;
  return {
    config,
    patch,
    calm: 0,
    held,
    birds: Array.from({ length: config.size }, (_, index) => {
      const spot = pointIn(config.patches[patch], roll);
      return {
        id: `${config.id}-${index}`,
        slug: config.slug,
        ...spot,
        mood: "wander",
        target: spot,
        timer: roll() * 2,
        fade: 1,
        leaving: false,
      };
    }),
  };
}

/**
 * `held` says which flocks wait in their start patch until called (the
 * jacana in the reeds before the player has waited by the pond).
 */
export function createWorldState(
  at: Vec,
  flocks: readonly FlockConfig[],
  roll: () => number,
  held: (config: FlockConfig) => boolean = () => false,
): WorldState {
  return {
    player: { ...at, facing: 2, pace: 0, stride: 0 },
    trail: [{ ...at }],
    edi: { x: at.x - 0.6, y: at.y + 0.5, facing: 2 },
    flocks: flocks.map((config) => createFlock(config, roll, held(config))),
    escort: null,
  };
}

/** A freed bird starts walking behind Út; null ends the escort. */
export function setEscort(state: WorldState, slug: string | null): void {
  if (!slug) {
    state.escort = null;
    return;
  }
  if (state.escort?.slug === slug) return;
  const { player } = state;
  state.escort = {
    x: player.x - 0.4,
    y: player.y + 0.8,
    slug,
    flip: false,
    stride: 0,
  };
}

/** The escorted bird walks to a spot further back along Út's path. */
export function stepEscort(state: WorldState, dt: number): void {
  const { escort, player } = state;
  if (!escort || dt <= 0) return;
  const target = pointAlongTrail([player, ...state.trail], ESCORT_GAP);
  // Just arrived, with a short path: wait rather than walk onto Út.
  if (distance(target, player) < ESCORT_GAP - 0.05) return;
  const k = 1 - Math.exp(-ESCORT_FOLLOW * dt);
  const dx = (target.x - escort.x) * k;
  const dy = (target.y - escort.y) * k;
  escort.x += dx;
  escort.y += dy;
  escort.stride += Math.hypot(dx, dy);
  if (Math.abs(dx) / dt > EDI_TURN_SPEED) escort.flip = dx < 0;
}

/** Adds flocks the story has just let in (the jacana once the pond is planted). */
export function addFlocks(
  state: WorldState,
  flocks: readonly FlockConfig[],
  roll: () => number,
  held: (config: FlockConfig) => boolean = () => false,
): void {
  for (const config of flocks) {
    if (state.flocks.some((flock) => flock.config.id === config.id)) continue;
    state.flocks.push(createFlock(config, roll, held(config)));
  }
}

/** Anything Út walks around: a person, a pot, a woodshed. */
export interface Obstacle {
  at: Vec;
  /** Nobody comes closer than this (tiles); absent: walk over it. */
  solid?: number;
}

/**
 * Whether stepping from `from` to `to` walks into a solid thing. Moving
 * away is always allowed, so nobody gets stuck inside one.
 */
function hitsThing(things: readonly Obstacle[], from: Vec, to: Vec) {
  return things.some(
    ({ solid, at }) =>
      solid !== undefined &&
      distance(to, at) < solid &&
      distance(to, at) < distance(from, at),
  );
}

/** Moves Út one axis at a time, sliding along walls and around people. */
export function stepWalker(
  state: WorldState,
  map: ZoneMap,
  things: readonly Obstacle[],
  input: MoveInput,
  dt: number,
): void {
  const { player } = state;
  const length = Math.hypot(input.x, input.y);
  player.pace = length > 0 ? input.pace : 0;
  if (!length) return;
  const step = WALK_SPEED * input.pace * dt;
  const dx = (input.x / length) * step;
  const dy = (input.y / length) * step;
  let next = moveWithCollision(map, player, dx, 0, PLAYER.radius);
  if (hitsThing(things, player, next)) next = { x: player.x, y: player.y };
  let after = moveWithCollision(map, next, 0, dy, PLAYER.radius);
  if (hitsThing(things, next, after)) after = next;
  player.stride += distance(player, after);
  player.facing = facingFrom(input.x, input.y, player.facing);
  player.x = after.x;
  player.y = after.y;

  if (distance(player, state.trail[0]) >= TRAIL_STEP) {
    state.trail.unshift({ x: player.x, y: player.y });
    state.trail.length = Math.min(state.trail.length, TRAIL_LENGTH);
  }
}

/**
 * Moves Edi towards a spot a little way back along Út's path. The path
 * starts at Út (not at the last trail point), so the spot slides
 * smoothly, and Edi eases after it. Just after arriving, when the path is
 * still shorter than the gap, Edi waits instead of floating onto Út.
 */
export function stepEdi(state: WorldState, dt: number): void {
  const { edi, player } = state;
  const target = pointAlongTrail([player, ...state.trail], EDI_GAP);
  const settling =
    distance(target, player) < EDI_GAP - 0.05 &&
    distance(edi, player) <= EDI_GAP + 0.3;
  if (settling || dt <= 0) return;
  const k = 1 - Math.exp(-EDI_FOLLOW * dt);
  const dx = (target.x - edi.x) * k;
  const dy = (target.y - edi.y) * k;
  edi.x += dx;
  edi.y += dy;
  if (Math.hypot(dx, dy) / dt > EDI_TURN_SPEED) {
    edi.facing = facingFrom(dx, dy, edi.facing);
  }
}

/** The exit Út is standing in, if any. */
export const exitAt = (exits: readonly AreaExit[], at: Vec) =>
  exits.find((exit) => inRect(at, exit.rect)) ?? null;

export type WorldTarget =
  | { kind: "thing"; thing: WorldThing }
  | { kind: "photo"; bird: Critter; flock: FlockConfig; patch: number };

/** A bird worth a photo: calm (feeding) and in range of a quiet Út. */
const photographable = (bird: Critter, player: Player) =>
  bird.mood === "calm" && canPhotograph(bird, player);

/**
 * What the action button does now: the nearest thing in reach that is
 * worth using (`usable`), else a photo of a calm bird whose photo the
 * story is waiting for (`photoOpen`).
 */
export function worldTarget(
  state: WorldState,
  things: readonly WorldThing[],
  usable: (thing: WorldThing) => boolean,
  /** Whether a photo of this flock, in this patch, would play a beat. */
  photoOpen: (flock: FlockConfig, patch: number) => boolean,
): WorldTarget | null {
  const { player } = state;
  const thing = things
    .filter(
      (item) =>
        usable(item) &&
        distance(item.at, player) <= (item.solid ?? 0) + USE_REACH,
    )
    .sort((a, b) => distance(a.at, player) - distance(b.at, player))[0];
  if (thing) return { kind: "thing", thing };
  if (!isQuiet(player)) return null;
  const found = state.flocks
    .filter((flock) => photoOpen(flock.config, flock.patch))
    .flatMap((flock) =>
      flock.birds
        .filter((bird) => photographable(bird, player))
        .map((bird) => ({ bird, flock: flock.config, patch: flock.patch })),
    )
    .sort((a, b) => distance(a.bird, player) - distance(b.bird, player))[0];
  return found ? { kind: "photo", ...found } : null;
}

/** Sends a flock to one of its patches, moving at its flee speed. */
function sendFlock(flock: FlockState, patch: number, roll: () => number) {
  flock.patch = patch;
  flock.calm = 0;
  for (const bird of flock.birds) {
    bird.mood = "flee";
    bird.target = pointIn(flock.config.patches[patch], roll);
  }
}

/** The flock's patch farthest from `from`. */
const farthestPatch = (config: FlockConfig, from: Vec) =>
  config.patches
    .map((rect, index) => ({ index, gap: distance(rectCenter(rect), from) }))
    .sort((a, b) => b.gap - a.gap)[0].index;

/**
 * Scares a flock off to its patch farthest from Út, whatever the pace:
 * nesting birds leaving their trees when Út crosses the limit ring.
 */
export function scareFlock(
  flock: FlockState,
  from: Vec,
  roll: () => number,
): void {
  sendFlock(flock, farthestPatch(flock.config, from), roll);
}

/** Calls a held flock out to its first patch (the jacana onto the pads). */
export function callFlockHome(flock: FlockState, roll: () => number): void {
  flock.held = false;
  if (flock.patch !== 0) sendFlock(flock, 0, roll);
}

/**
 * One flock: a bird that feels the player too close, or hears them
 * running, takes the whole flock to the patch farthest from the player.
 * Near a quiet player birds stay calm; otherwise they wander inside their
 * patch, and after `homeAfter` calm seconds an away flock returns. A held
 * flock only ever runs back to its start patch. Returns whether the flock
 * was startled this step.
 */
export function stepFlock(
  state: WorldState,
  flock: FlockState,
  map: ZoneMap,
  dt: number,
  roll: () => number,
): boolean {
  const { player } = state;
  const { birds, config } = flock;
  if (!birds.length) return false;
  const quiet = isQuiet(player);
  const flying = birds.some(({ mood }) => mood === "flee");
  const startled =
    !flying &&
    birds.some((bird) => {
      const gap = distance(bird, player);
      return (
        gap < CRITTERS.personalSpace || (!quiet && gap < CRITTERS.fleeRadius)
      );
    });

  if (startled) {
    sendFlock(
      flock,
      flock.held ? (config.startPatch ?? 0) : farthestPatch(config, player),
      roll,
    );
  } else if (!flying) {
    flock.calm += dt;
    if (
      !flock.held &&
      flock.patch !== 0 &&
      config.homeAfter !== undefined &&
      flock.calm >= config.homeAfter
    ) {
      sendFlock(flock, 0, roll);
    } else if (
      !flock.held &&
      flock.patch === 0 &&
      config.roamAfter !== undefined &&
      flock.calm >= config.roamAfter
    ) {
      // Off on its own, not scared: pelicans fly out to fish on the lake.
      sendFlock(flock, 1, roll);
    }
  }

  const patch = config.patches[flock.patch];
  for (const bird of birds) {
    bird.timer -= dt;
    if (bird.mood === "flee") {
      // Straight over dikes and water: flying, or a jacana's dash.
      const dx = bird.target.x - bird.x;
      const dy = bird.target.y - bird.y;
      const left = Math.hypot(dx, dy);
      const step = Math.min(left, config.fleeSpeed * dt);
      if (left > 0.05) {
        bird.x += (dx / left) * step;
        bird.y += (dy / left) * step;
      } else {
        bird.mood = "wander";
        bird.timer = 1 + roll() * 2;
      }
      continue;
    }
    if (quiet && distance(bird, player) < CRITTERS.calmRadius) {
      bird.mood = "calm";
      continue;
    }
    if (bird.mood !== "wander" || bird.timer <= 0) {
      bird.mood = "wander";
      bird.timer = 2 + roll() * 3;
      bird.target = pointIn(patch, roll);
    }
    const dx = bird.target.x - bird.x;
    const dy = bird.target.y - bird.y;
    const left = Math.hypot(dx, dy);
    if (left > 0.05) {
      const step = Math.min(left, config.walkSpeed * dt);
      const sx = (dx / left) * step;
      const sy = (dy / left) * step;
      const next = config.onWater
        ? { x: bird.x + sx, y: bird.y + sy }
        : moveWithCollision(map, bird, sx, sy, BIRD_RADIUS);
      bird.x = next.x;
      bird.y = next.y;
    }
  }
  return startled;
}

/**
 * Progress (0–1) of a "stand still and wait" beat: it fills while Út
 * stands still within `radius` of the spot and drains fast on moving off.
 */
export function stepWait(
  progress: number,
  player: Player,
  trigger: { at: Vec; radius: number; seconds: number },
  dt: number,
): number {
  const waiting =
    player.pace === 0 && distance(player, trigger.at) <= trigger.radius;
  const change = (dt / trigger.seconds) * (waiting ? 1 : -3);
  return Math.min(1, Math.max(0, progress + change));
}
