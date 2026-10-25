import { distance, isWalkableTile } from "@/lib/ranger-world";
import type { Vec, ZoneMap } from "@/types/ranger";
import type { AreaId } from "@/types/so-tay";

/**
 * The guide trail of "Sổ Tay Của Ngoại": which way to the goal across areas,
 * and a walkable path to it inside one area.
 */

/**
 * The area to head for next on the way from `from` to `to`, through the
 * open doors (`links`, by area). Null when `to` cannot be reached.
 */
export function nextArea(
  from: AreaId,
  to: AreaId,
  links: Readonly<Partial<Record<AreaId, readonly AreaId[]>>>,
): AreaId | null {
  if (from === to) return to;
  const firstStep = new Map<AreaId, AreaId>();
  const queue: AreaId[] = [];
  for (const next of links[from] ?? []) {
    if (!firstStep.has(next)) {
      firstStep.set(next, next);
      queue.push(next);
    }
  }
  while (queue.length) {
    const area = queue.shift()!;
    if (area === to) return firstStep.get(area)!;
    for (const next of links[area] ?? []) {
      if (next !== from && !firstStep.has(next)) {
        firstStep.set(next, firstStep.get(area)!);
        queue.push(next);
      }
    }
  }
  return null;
}

/** Something nobody walks closer than `solid` tiles to. */
export interface GuideObstacle {
  at: Vec;
  solid?: number;
}

const STEPS = [
  [1, 0, 1],
  [-1, 0, 1],
  [0, 1, 1],
  [0, -1, 1],
  [1, 1, Math.SQRT2],
  [1, -1, Math.SQRT2],
  [-1, 1, Math.SQRT2],
  [-1, -1, Math.SQRT2],
] as const;

/**
 * A walkable path of tile centres from `from` to within `reach` tiles of
 * `to`, found with A* over the map (diagonals only where both sides are
 * open, and never through a solid obstacle's tile). `reach` lets the path
 * stop beside a person, at the edge of a pond or inside a ring. Excludes
 * `from`'s own tile: empty once there, null when there is no way.
 */
export function findPath(
  map: ZoneMap,
  from: Vec,
  to: Vec,
  reach: number,
  obstacles: readonly GuideObstacle[] = [],
): Vec[] | null {
  const { width, height } = map;
  const index = (x: number, y: number) => y * width + x;
  const centre = (i: number) => ({
    x: (i % width) + 0.5,
    y: Math.floor(i / width) + 0.5,
  });
  const left = (i: number) => Math.max(0, distance(centre(i), to) - reach);

  const blocked = new Uint8Array(width * height);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (!isWalkableTile(map, x, y)) blocked[index(x, y)] = 1;
    }
  }
  for (const { at, solid } of obstacles) {
    const x = Math.floor(at.x);
    const y = Math.floor(at.y);
    const inside = x >= 0 && y >= 0 && x < width && y < height;
    if (inside && solid !== undefined && solid >= 0.45) {
      blocked[index(x, y)] = 1;
    }
  }
  const open = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < width && y < height && !blocked[index(x, y)];

  const sx = Math.floor(from.x);
  const sy = Math.floor(from.y);
  if (sx < 0 || sy < 0 || sx >= width || sy >= height) return null;
  const start = index(sx, sy);
  const cost = new Float64Array(width * height).fill(Infinity);
  const came = new Int32Array(width * height).fill(-1);
  const closed = new Uint8Array(width * height);
  cost[start] = 0;
  // The maps are a few hundred tiles: a plain list is quick enough.
  const frontier = [start];
  let goal = -1;
  while (frontier.length) {
    let best = 0;
    for (let i = 1; i < frontier.length; i += 1) {
      const a = frontier[i];
      const b = frontier[best];
      if (cost[a] + left(a) < cost[b] + left(b)) best = i;
    }
    const current = frontier[best];
    frontier.splice(best, 1);
    if (closed[current]) continue;
    if (left(current) === 0) {
      goal = current;
      break;
    }
    closed[current] = 1;
    const x = current % width;
    const y = Math.floor(current / width);
    for (const [dx, dy, step] of STEPS) {
      const nx = x + dx;
      const ny = y + dy;
      if (!open(nx, ny)) continue;
      if (dx && dy && (!open(x + dx, y) || !open(x, y + dy))) continue;
      const next = index(nx, ny);
      const through = cost[current] + step;
      if (through < cost[next]) {
        cost[next] = through;
        came[next] = current;
        frontier.push(next);
      }
    }
  }
  if (goal === -1) return null;

  const path: Vec[] = [];
  for (let at = goal; at !== start; at = came[at]) path.push(centre(at));
  return path.reverse();
}

/**
 * Evenly spaced points along `path` from `from`, every `step` tiles, up to
 * `reach` tiles along it, stopping `short` tiles before its end.
 */
export function trailDots(
  from: Vec,
  path: readonly Vec[],
  step: number,
  reach: number,
  short: number,
): Vec[] {
  const points = [from, ...path];
  let total = 0;
  for (let i = 1; i < points.length; i += 1) {
    total += distance(points[i - 1], points[i]);
  }
  const end = Math.min(reach, total - short);
  const dots: Vec[] = [];
  let walked = 0;
  let next = step;
  for (let i = 1; i < points.length && next <= end; i += 1) {
    const a = points[i - 1];
    const b = points[i];
    const length = distance(a, b);
    while (next <= end && next <= walked + length) {
      const k = length ? (next - walked) / length : 0;
      dots.push({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
      next += step;
    }
    walked += length;
  }
  return dots;
}
