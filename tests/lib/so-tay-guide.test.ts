import assert from "node:assert/strict";
import { test } from "node:test";

import { AREA_TILES, AREAS, THINGS } from "@/data/so-tay/world";
import { distance, isWalkableTile, parseZoneMap } from "@/lib/ranger-world";
import { findPath, nextArea, trailDots } from "@/lib/so-tay-guide";
import type { Vec } from "@/types/ranger";

/** Test maps: "#" a tree, "~" water, "@" the start. */
const map = (rows: string[]) =>
  parseZoneMap(rows.map((row) => row.replaceAll("#", "T").replace("@", "P")));

const walkable = (zone: ReturnType<typeof map>, path: readonly Vec[]) =>
  path.every(({ x, y }) => isWalkableTile(zone, Math.floor(x), Math.floor(y)));

test("the next area is the first hop on the shortest way", () => {
  const links = {
    "gac-xep": ["nha-ngoai"],
    "nha-ngoai": ["gac-xep", "ruong-co-ba"],
    "ruong-co-ba": ["nha-ngoai", "dong-nang"],
    "dong-nang": ["ruong-co-ba"],
  } as const;
  assert.equal(nextArea("gac-xep", "dong-nang", links), "nha-ngoai");
  assert.equal(nextArea("dong-nang", "nha-ngoai", links), "ruong-co-ba");
  assert.equal(nextArea("nha-ngoai", "nha-ngoai", links), "nha-ngoai");
  // A closed exit: no way through.
  assert.equal(
    nextArea("nha-ngoai", "dong-nang", { "nha-ngoai": ["ruong-co-ba"] }),
    null,
  );
});

test("the path goes round walls and stops within reach", () => {
  const zone = map(["#######", "#@.#..#", "#..#..#", "#.....#", "#######"]);
  const path = findPath(zone, { x: 1.5, y: 1.5 }, { x: 5.5, y: 1.5 }, 0.5);
  assert.ok(path);
  assert.ok(walkable(zone, path));
  assert.ok(distance(path.at(-1)!, { x: 5.5, y: 1.5 }) <= 0.5);
  // Round the wall's foot, not through it.
  assert.ok(path.some(({ y }) => y === 3.5));

  // Already there: nothing to walk.
  assert.deepEqual(findPath(zone, { x: 1.5, y: 1.5 }, { x: 2, y: 1.5 }, 1), []);
});

test("no corner cutting, solid things in the way and no way at all", () => {
  const zone = map(["#####", "#@#.#", "#.#.#", "#...#", "#####"]);
  const path = findPath(zone, { x: 1.5, y: 1.5 }, { x: 3.5, y: 1.5 }, 0.5);
  assert.ok(path);
  for (let i = 1; i < path.length; i += 1) {
    const a = path[i - 1];
    const b = path[i];
    if (a.x !== b.x && a.y !== b.y) {
      assert.ok(isWalkableTile(zone, Math.floor(b.x), Math.floor(a.y)));
      assert.ok(isWalkableTile(zone, Math.floor(a.x), Math.floor(b.y)));
    }
  }
  // A person standing in the only gap closes it.
  assert.equal(
    findPath(zone, { x: 1.5, y: 1.5 }, { x: 3.5, y: 1.5 }, 0.5, [
      { at: { x: 2.5, y: 3.5 }, solid: 0.6 },
    ]),
    null,
  );
  // Something to walk over does not.
  assert.ok(
    findPath(zone, { x: 1.5, y: 1.5 }, { x: 3.5, y: 1.5 }, 0.5, [
      { at: { x: 2.5, y: 3.5 } },
    ]),
  );
  const pond = map(["#####", "#@~.#", "#####"]);
  assert.equal(
    findPath(pond, { x: 1.5, y: 1.5 }, { x: 3.5, y: 1.5 }, 0.5),
    null,
  );
});

test("trail dots are evenly spaced, capped and stop short of the goal", () => {
  const from = { x: 0, y: 0 };
  const path = [
    { x: 2, y: 0 },
    { x: 2, y: 2 },
  ];
  const dots = trailDots(from, path, 0.5, 10, 0.5);
  assert.equal(dots.length, 7);
  assert.deepEqual(dots[3], { x: 2, y: 0 });
  assert.deepEqual(dots.at(-1), { x: 2, y: 1.5 });
  assert.equal(trailDots(from, path, 0.5, 1, 0).length, 2);
  assert.deepEqual(trailDots(from, [], 0.5, 10, 0), []);
});

test("every thing and exit of chapter 1 can be reached from its area's start", () => {
  for (const area of Object.values(AREAS)) {
    const zone = parseZoneMap(area.rows, AREA_TILES);
    const start = { x: zone.start.x + 0.5, y: zone.start.y + 0.5 };
    const obstacles = [
      ...THINGS.filter((thing) => thing.area === area.id),
      ...(area.props ?? []),
    ];
    const goals = [
      ...THINGS.filter((thing) => thing.area === area.id).map(({ id, at }) => ({
        id,
        at,
        reach: 1.4,
      })),
      ...area.exits.map(({ to, rect }) => ({
        id: `exit to ${to}`,
        at: { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 },
        reach: 0.6,
      })),
    ];
    for (const { id, at, reach } of goals) {
      const path = findPath(zone, start, at, reach, obstacles);
      assert.ok(path, `${area.id}: no way to ${id}`);
      assert.ok(walkable(zone, path), `${area.id}: ${id}`);
    }
  }
});
