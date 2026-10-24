import { CRITTERS, FOLLOWERS, PHOTO, PLAYER } from "@/data/ranger";
import { distance, moveWithCollision } from "@/lib/ranger-world";
import type { Critter, Follower, Player, Vec, ZoneMap } from "@/types/ranger";

const CRITTER_RADIUS = 0.3;
const WANDER_RANGE = 3;
const FLEE_SECONDS = 2.2;

export function isQuiet(player: Pick<Player, "pace">): boolean {
  return player.pace <= PLAYER.quietPace;
}

/**
 * Animals bolt from a running ranger or one that steps too close, and settle
 * when a ranger moves quietly nearby: the game's lesson in not disturbing
 * wildlife. Mutates and returns the critter.
 */
export function stepCritter(
  critter: Critter,
  player: Player,
  map: ZoneMap,
  dt: number,
  roll: () => number,
): Critter {
  const gap = distance(critter, player);
  const scared =
    gap < CRITTERS.personalSpace ||
    (!isQuiet(player) && gap < CRITTERS.fleeRadius);

  critter.timer -= dt;
  if (scared) {
    const away = Math.max(gap, 0.01);
    critter.mood = "flee";
    critter.timer = FLEE_SECONDS;
    critter.target = {
      x: critter.x + ((critter.x - player.x) / away) * 4,
      y: critter.y + ((critter.y - player.y) / away) * 4,
    };
  } else if (critter.mood === "flee" && critter.timer > 0) {
    // Keep running until the scare wears off.
  } else if (gap < CRITTERS.calmRadius && isQuiet(player)) {
    critter.mood = "calm";
  } else if (critter.mood !== "wander" || critter.timer <= 0) {
    critter.mood = "wander";
    critter.timer = 2 + roll() * 3;
    critter.target = {
      x: critter.x + (roll() * 2 - 1) * WANDER_RANGE,
      y: critter.y + (roll() * 2 - 1) * WANDER_RANGE,
    };
  }

  critter.fade = critter.leaving
    ? Math.max(0, critter.fade - dt / CRITTERS.fadeSeconds)
    : Math.min(1, critter.fade + dt / CRITTERS.fadeSeconds);

  const speed =
    critter.mood === "flee"
      ? CRITTERS.fleeSpeed
      : critter.mood === "wander"
        ? CRITTERS.wanderSpeed
        : 0;
  const dx = critter.target.x - critter.x;
  const dy = critter.target.y - critter.y;
  const left = Math.hypot(dx, dy);
  if (speed > 0 && left > 0.05) {
    const step = Math.min(left, speed * dt);
    const next = moveWithCollision(
      map,
      critter,
      (dx / left) * step,
      (dy / left) * step,
      CRITTER_RADIUS,
    );
    // Blocked by trees or water: pick another way next frame.
    if (next.x === critter.x && next.y === critter.y) critter.timer = 0;
    critter.x = next.x;
    critter.y = next.y;
  }
  return critter;
}

/** A clear photo needs a calm animal in range and a ranger moving quietly. */
export function canPhotograph(critter: Critter, player: Player): boolean {
  return (
    critter.mood !== "flee" &&
    critter.fade >= 1 &&
    !critter.leaving &&
    isQuiet(player) &&
    distance(critter, player) <= PHOTO.range
  );
}

/** Point `along` tiles back down the trail (newest point first). */
export function pointAlongTrail(trail: readonly Vec[], along: number): Vec {
  let left = along;
  for (let i = 1; i < trail.length; i += 1) {
    const segment = distance(trail[i - 1], trail[i]);
    if (segment >= left && segment > 0) {
      const t = left / segment;
      return {
        x: trail[i - 1].x + (trail[i].x - trail[i - 1].x) * t,
        y: trail[i - 1].y + (trail[i].y - trail[i - 1].y) * t,
      };
    }
    left -= segment;
  }
  return trail.at(-1) ?? { x: 0, y: 0 };
}

/** Rescued animals walk the ranger's own path, one behind the other. */
export function placeFollowers(
  followers: Follower[],
  trail: readonly Vec[],
): void {
  followers.forEach((follower, index) => {
    const spot = pointAlongTrail(trail, (index + 1) * FOLLOWERS.spacing);
    follower.x = spot.x;
    follower.y = spot.y;
  });
}
