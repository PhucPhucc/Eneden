import { CRITTERS, PLAYER } from "@/data/ranger";
import { FLOCK, USE_REACH } from "@/data/so-tay/world";
import { canPhotograph, isQuiet, pointAlongTrail } from "@/lib/ranger-ai";
import { distance, facingFrom, moveWithCollision } from "@/lib/ranger-world";
import type { Critter, Facing, Player, Vec, ZoneMap } from "@/types/ranger";
import type { AreaExit, Rect, WorldThing } from "@/types/so-tay";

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
  birds: Critter[];
  /** Index into `FLOCK.patches` where the flock is feeding. */
  patch: number;
}

const TRAIL_STEP = 0.12;
const TRAIL_LENGTH = 30;
/** How far behind Út Edi floats, along her path. */
const EDI_GAP = 1.1;
/** How quickly Edi closes in on its spot (per second, exponential). */
const EDI_FOLLOW = 7;
/** Edi turns only when drifting faster than this (tiles per second). */
const EDI_TURN_SPEED = 0.8;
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

export function createWorldState(
  at: Vec,
  withFlock: boolean,
  roll: () => number,
): WorldState {
  const birds: Critter[] = withFlock
    ? Array.from({ length: FLOCK.size }, (_, index) => {
        const spot = pointIn(FLOCK.patches[0], roll);
        return {
          id: `bird-${index}`,
          slug: FLOCK.slug,
          ...spot,
          mood: "wander",
          target: spot,
          timer: roll() * 2,
          fade: 1,
          leaving: false,
        };
      })
    : [];
  return {
    player: { ...at, facing: 2, pace: 0, stride: 0 },
    trail: [{ ...at }],
    edi: { x: at.x - 0.6, y: at.y + 0.5, facing: 2 },
    birds,
    patch: 0,
  };
}

/**
 * Whether stepping from `from` to `to` walks into a solid thing. Moving
 * away is always allowed, so nobody gets stuck inside one.
 */
function hitsThing(things: readonly WorldThing[], from: Vec, to: Vec) {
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
  things: readonly WorldThing[],
  input: MoveInput,
  dt: number,
): void {
  const { player } = state;
  const length = Math.hypot(input.x, input.y);
  player.pace = length > 0 ? input.pace : 0;
  if (!length) return;
  const step = PLAYER.speed * input.pace * dt;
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
 * starts at Út herself (not the last trail point), so the spot slides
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
  { kind: "thing"; thing: WorldThing } | { kind: "photo"; bird: Critter };

/**
 * What the action button does now: the nearest thing in reach that is
 * worth using (`usable`), else a photo of a calm, feeding bird.
 */
export function worldTarget(
  state: WorldState,
  things: readonly WorldThing[],
  usable: (thing: WorldThing) => boolean,
  photoOpen: boolean,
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
  if (!photoOpen || !isQuiet(player)) return null;
  const bird = state.birds
    .filter((item) => item.mood === "calm" && canPhotograph(item, player))
    .sort((a, b) => distance(a, player) - distance(b, player))[0];
  return bird ? { kind: "photo", bird } : null;
}

/**
 * The flock: a bird that feels the player too close, or hears them running,
 * takes the whole flock to the other paddy. Near a quiet player birds stay
 * calm and feed; otherwise they wander inside their paddy.
 */
export function stepFlock(
  state: WorldState,
  map: ZoneMap,
  dt: number,
  roll: () => number,
): void {
  const { player, birds } = state;
  if (!birds.length) return;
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
    // The paddy farthest from the player.
    state.patch = FLOCK.patches
      .map((rect, index) => ({
        index,
        gap: distance(rectCenter(rect), player),
      }))
      .sort((a, b) => b.gap - a.gap)[0].index;
    for (const bird of birds) {
      bird.mood = "flee";
      bird.target = pointIn(FLOCK.patches[state.patch], roll);
    }
  }

  const patch = FLOCK.patches[state.patch];
  for (const bird of birds) {
    bird.timer -= dt;
    if (bird.mood === "flee") {
      // Flying: straight over dikes and water.
      const dx = bird.target.x - bird.x;
      const dy = bird.target.y - bird.y;
      const left = Math.hypot(dx, dy);
      const step = Math.min(left, FLOCK.flySpeed * dt);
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
      const step = Math.min(left, FLOCK.walkSpeed * dt);
      const next = moveWithCollision(
        map,
        bird,
        (dx / left) * step,
        (dy / left) * step,
        BIRD_RADIUS,
      );
      bird.x = next.x;
      bird.y = next.y;
    }
  }
}
