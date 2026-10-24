import assert from "node:assert/strict";
import { test } from "node:test";

import { PLAYER } from "@/data/ranger";
import { AREA_TILES, AREAS, FLOCK, THINGS } from "@/data/so-tay/world";
import { distance, isBlockedAt, parseZoneMap } from "@/lib/ranger-world";
import { seededRoller } from "@/lib/seeded-random";
import {
  createWorldState,
  exitAt,
  inRect,
  stepEdi,
  stepFlock,
  stepWalker,
  type WorldState,
  worldTarget,
} from "@/lib/so-tay-world";
import type { WorldThing } from "@/types/so-tay";

const maps = Object.fromEntries(
  Object.values(AREAS).map((area) => [
    area.id,
    parseZoneMap(area.rows, AREA_TILES),
  ]),
);

const roller = (seed = 7) => {
  const inner = seededRoller(seed);
  return () => inner.roll();
};

test("every area parses and its people, exits and paddies are walkable", () => {
  for (const area of Object.values(AREAS)) {
    const map = maps[area.id];
    const free = (x: number, y: number) =>
      !isBlockedAt(map, x, y, PLAYER.radius);
    assert.ok(free(map.start.x + 0.5, map.start.y + 0.5), `${area.id} start`);
    for (const exit of area.exits) {
      const { x, y } = exit.rect;
      assert.ok(free(x + 0.5, y + 0.5), `${area.id} exit tile`);
      const into = maps[exit.to];
      assert.ok(
        !isBlockedAt(into, exit.arrive.x, exit.arrive.y, PLAYER.radius),
        `${area.id} → ${exit.to} arrival`,
      );
      // Arriving must not land in the way back.
      assert.equal(exitAt(AREAS[exit.to].exits, exit.arrive), null);
    }
    for (const thing of THINGS.filter((item) => item.area === area.id)) {
      assert.ok(
        !isBlockedAt(map, thing.at.x, thing.at.y, 0.2),
        `${thing.id} stands on a blocked tile`,
      );
      if (!thing.leadsTo) continue;
      // Climbing lands on free floor, clear of anyone solid.
      const { area: to, arrive } = thing.leadsTo;
      assert.ok(!isBlockedAt(maps[to], arrive.x, arrive.y, PLAYER.radius));
      for (const other of THINGS.filter((item) => item.area === to)) {
        assert.ok(
          distance(arrive, other.at) >= (other.solid ?? 0),
          `${thing.id} lands inside ${other.id}`,
        );
      }
    }
  }
  for (const rect of FLOCK.patches) {
    const map = maps[FLOCK.area];
    for (let y = rect.y; y < rect.y + rect.height; y += 0.5) {
      for (let x = rect.x; x < rect.x + rect.width; x += 0.5) {
        assert.ok(!isBlockedAt(map, x, y, 0.3), `paddy ${x},${y}`);
      }
    }
  }
});

const ongNgoai = THINGS.find(({ id }) => id === "ongNgoai") as WorldThing;

test("Út walks around solid people but can always step away", () => {
  const map = maps["nha-ngoai"];
  const state = createWorldState(
    { x: ongNgoai.at.x - 2, y: ongNgoai.at.y },
    false,
    roller(),
  );
  for (let i = 0; i < 120; i += 1) {
    stepWalker(state, map, THINGS, { x: 1, y: 0, pace: 1 }, 1 / 60);
  }
  assert.ok(distance(state.player, ongNgoai.at) >= ongNgoai.solid! - 1e-9);

  // Dropped inside the hammock's circle (an old save): leaving still works.
  state.player.x = ongNgoai.at.x - 0.3;
  state.player.y = ongNgoai.at.y + 0.3;
  const before = distance(state.player, ongNgoai.at);
  stepWalker(state, map, THINGS, { x: -1, y: 1, pace: 1 }, 0.1);
  assert.ok(distance(state.player, ongNgoai.at) > before);
});

test("Edi glides after Út without jumps and waits instead of overlapping", () => {
  const state = createWorldState({ x: 7.5, y: 12.5 }, false, roller());
  const start = { ...state.edi };
  // Standing still just after arriving: Edi stays put beside Út.
  for (let i = 0; i < 30; i += 1) stepEdi(state, 1 / 60);
  assert.deepEqual(
    { x: state.edi.x, y: state.edi.y },
    { x: start.x, y: start.y },
  );

  let biggest = 0;
  for (let i = 0; i < 90; i += 1) {
    const before = { ...state.edi };
    stepWalker(state, maps["nha-ngoai"], [], { x: 0, y: -1, pace: 1 }, 1 / 60);
    stepEdi(state, 1 / 60);
    biggest = Math.max(biggest, distance(before, state.edi));
  }
  // Út covers 0.07 tiles a frame; Edi never moves much more than that.
  assert.ok(biggest < PLAYER.speed / 60 + 0.03, `jumped ${biggest}`);
  assert.ok(state.edi.y > state.player.y + 0.8, "Edi is behind");
  assert.ok(Math.abs(state.edi.x - state.player.x) < 0.05);
  assert.equal(state.edi.facing, 6, "faces the way it drifts (north)");
});

test("the action button prefers a usable thing in reach", () => {
  const state = createWorldState(
    { x: ongNgoai.at.x - 1.5, y: ongNgoai.at.y },
    false,
    roller(),
  );
  const target = worldTarget(state, THINGS, () => true, false);
  assert.equal(target?.kind === "thing" && target.thing.id, "ongNgoai");
  assert.equal(
    worldTarget(state, THINGS, () => false, false),
    null,
  );
});

function flockWorld(seed = 3): WorldState {
  const patch = FLOCK.patches[0];
  return createWorldState(
    { x: patch.x + patch.width / 2, y: patch.y + patch.height + 3 },
    true,
    roller(seed),
  );
}

const run = (
  state: WorldState,
  pace: number,
  seconds: number,
  move = { x: 0, y: 0 },
) => {
  const roll = roller(11);
  const map = maps[FLOCK.area];
  for (let t = 0; t < seconds; t += 1 / 30) {
    stepWalker(state, map, [], { ...move, pace }, 1 / 30);
    stepFlock(state, map, 1 / 30, roll);
  }
};

test("a quiet player finds the flock calm enough to photograph", () => {
  const state = flockWorld();
  assert.equal(state.birds.length, FLOCK.size);
  assert.ok(state.birds.every((bird) => inRect(bird, FLOCK.patches[0])));
  run(state, 0.5, 1.2, { x: 0, y: -1 });
  run(state, 0, 0.5);
  assert.equal(state.patch, 0);
  assert.ok(state.birds.some(({ mood }) => mood === "calm"));
  const target = worldTarget(state, [], () => true, true);
  assert.equal(target?.kind, "photo");
  // No photo before the quest asks for one.
  assert.equal(
    worldTarget(state, [], () => true, false),
    null,
  );
});

test("running at the flock sends it to the other paddy", () => {
  const state = flockWorld();
  run(state, 1, 1, { x: 0, y: -1 });
  assert.equal(state.patch, 1);
  assert.ok(state.birds.every(({ mood }) => mood === "flee"));
  assert.equal(
    worldTarget(state, [], () => true, true),
    null,
  );
  run(state, 0, 6);
  assert.ok(state.birds.every((bird) => inRect(bird, FLOCK.patches[1])));
});
