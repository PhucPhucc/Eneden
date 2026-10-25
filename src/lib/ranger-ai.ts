import { PHOTO, PLAYER } from "@/data/ranger";
import { distance } from "@/lib/ranger-world";
import type { Critter, Player, Vec } from "@/types/ranger";

export function isQuiet(player: Pick<Player, "pace">): boolean {
  return player.pace <= PLAYER.quietPace;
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
