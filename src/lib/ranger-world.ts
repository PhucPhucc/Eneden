import { clamp } from "@/lib/math";
import type { Facing, TileKind, Vec, ZoneMap } from "@/types/ranger";

/**
 * Tile world of "Kiểm Lâm Mê Kông". Positions are in tiles: tile (tx, ty)
 * covers [tx, tx + 1) × [ty, ty + 1), and an actor's position is its feet.
 */

export const CHAR_TILES: Readonly<Record<string, TileKind>> = {
  ".": "grass",
  ",": "sedge",
  T: "tree",
  "~": "water",
  ":": "path",
  b: "bridge",
  S: "station",
  R: "meadow",
  P: "path",
};

const BLOCKING: ReadonlySet<TileKind> = new Set([
  "tree",
  "water",
  "station",
  "wall",
]);

/** `chars` maps each map character to a tile; "P" also marks the start. */
export function parseZoneMap(
  rows: readonly string[],
  chars: Readonly<Record<string, TileKind>> = CHAR_TILES,
): ZoneMap {
  const width = rows[0]?.length ?? 0;
  const tiles: TileKind[] = [];
  let start: Vec | null = null;
  rows.forEach((row, y) => {
    if (row.length !== width) throw new Error(`Map row ${y} has wrong width`);
    [...row].forEach((char, x) => {
      const tile = chars[char];
      if (!tile) throw new Error(`Unknown map tile "${char}" at ${x},${y}`);
      if (char === "P") start = { x, y };
      tiles.push(tile);
    });
  });
  if (!start) throw new Error("Map has no start tile");
  return { width, height: rows.length, tiles, start };
}

/** Outside the map counts as forest, so nobody walks off the edge. */
export function tileAt(map: ZoneMap, tx: number, ty: number): TileKind {
  if (tx < 0 || ty < 0 || tx >= map.width || ty >= map.height) return "tree";
  return map.tiles[ty * map.width + tx];
}

export function isWalkableTile(map: ZoneMap, tx: number, ty: number) {
  return !BLOCKING.has(tileAt(map, tx, ty));
}

/** Whether a square feet box of half-size `radius` at (x, y) hits a blocked tile. */
export function isBlockedAt(
  map: ZoneMap,
  x: number,
  y: number,
  radius: number,
) {
  const left = Math.floor(x - radius);
  const right = Math.floor(x + radius);
  const top = Math.floor(y - radius);
  const bottom = Math.floor(y + radius);
  for (let ty = top; ty <= bottom; ty += 1) {
    for (let tx = left; tx <= right; tx += 1) {
      if (!isWalkableTile(map, tx, ty)) return true;
    }
  }
  return false;
}

/**
 * Moves one axis at a time, so walking into a wall at an angle slides along
 * it instead of sticking.
 */
export function moveWithCollision(
  map: ZoneMap,
  from: Vec,
  dx: number,
  dy: number,
  radius: number,
): Vec {
  let { x, y } = from;
  if (dx && !isBlockedAt(map, x + dx, y, radius)) x += dx;
  if (dy && !isBlockedAt(map, x, y + dy, radius)) y += dy;
  return { x, y };
}

/** Clamps a stick or key vector to length 1, so diagonals are not faster. */
export function clampInput(x: number, y: number): Vec & { magnitude: number } {
  const length = Math.hypot(x, y);
  if (length <= 1e-6) return { x: 0, y: 0, magnitude: 0 };
  const magnitude = Math.min(1, length);
  return {
    x: (x / length) * magnitude,
    y: (y / length) * magnitude,
    magnitude,
  };
}

/** Nearest of the eight facings for a movement vector; keeps `previous` when still. */
export function facingFrom(dx: number, dy: number, previous: Facing): Facing {
  if (Math.hypot(dx, dy) < 1e-6) return previous;
  const sector = Math.round(Math.atan2(dy, dx) / (Math.PI / 4));
  return (((sector % 8) + 8) % 8) as Facing;
}

export function distance(a: Vec, b: Vec): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/** Centre of a tile. */
export const tileCenter = (tile: Vec): Vec => ({
  x: tile.x + 0.5,
  y: tile.y + 0.5,
});

/**
 * Top-left of the view in tiles, following `focus` but never showing past
 * the map edge (a map smaller than the view is centred).
 */
export function cameraOrigin(
  focus: Vec,
  viewWidth: number,
  viewHeight: number,
  map: ZoneMap,
): Vec {
  const axis = (center: number, view: number, size: number) =>
    view >= size ? (size - view) / 2 : clamp(center - view / 2, 0, size - view);
  return {
    x: axis(focus.x, viewWidth, map.width),
    y: axis(focus.y, viewHeight, map.height),
  };
}

/** Tile indexes reachable on foot from the start (4-way flood fill). */
export function reachableTiles(map: ZoneMap): Set<number> {
  const startIndex = map.start.y * map.width + map.start.x;
  const seen = new Set([startIndex]);
  const queue = [startIndex];
  while (queue.length) {
    const index = queue.pop()!;
    const x = index % map.width;
    const y = Math.floor(index / map.width);
    for (const [nx, ny] of [
      [x + 1, y],
      [x - 1, y],
      [x, y + 1],
      [x, y - 1],
    ]) {
      const next = ny * map.width + nx;
      if (isWalkableTile(map, nx, ny) && !seen.has(next)) {
        seen.add(next);
        queue.push(next);
      }
    }
  }
  return seen;
}
