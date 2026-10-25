import assert from "node:assert/strict";
import { test } from "node:test";

import { CRITTERS, PLAYER } from "@/data/ranger";
import {
  AREA_TILES,
  AREAS,
  CHAPTER_1_BEATS,
  FLOCKS,
  THINGS,
  WALK_SPEED,
} from "@/data/so-tay/world";
import { distance, isBlockedAt, parseZoneMap } from "@/lib/ranger-world";
import { seededRoller } from "@/lib/seeded-random";
import {
  callFlockHome,
  createWorldState,
  exitAt,
  type FlockState,
  inRect,
  scareFlock,
  setEscort,
  stepEdi,
  stepEscort,
  stepFlock,
  stepWait,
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
  // Walking flocks need dry land in every patch (the jacana walks on pads).
  for (const flock of FLOCKS.filter(({ onWater }) => !onWater)) {
    const map = maps[flock.area];
    for (const rect of flock.patches) {
      for (let y = rect.y; y < rect.y + rect.height; y += 0.5) {
        for (let x = rect.x; x < rect.x + rect.width; x += 0.5) {
          assert.ok(!isBlockedAt(map, x, y, 0.3), `${flock.id} ${x},${y}`);
        }
      }
    }
  }
});

const ongNgoai = THINGS.find(({ id }) => id === "ongNgoai") as WorldThing;

test("Út walks around solid people but can always step away", () => {
  const map = maps["nha-ngoai"];
  const state = createWorldState(
    { x: ongNgoai.at.x - 2, y: ongNgoai.at.y },
    [],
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
  const state = createWorldState({ x: 7.5, y: 12.5 }, [], roller());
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
  assert.ok(biggest < WALK_SPEED / 60 + 0.03, `jumped ${biggest}`);
  assert.ok(state.edi.y > state.player.y + 0.8, "Edi is behind");
  assert.ok(Math.abs(state.edi.x - state.player.x) < 0.05);
  assert.equal(state.edi.facing, 6, "faces the way it drifts (north)");
});

test("the action button prefers a usable thing in reach", () => {
  const state = createWorldState(
    { x: ongNgoai.at.x - 1.5, y: ongNgoai.at.y },
    [],
    roller(),
  );
  const here = THINGS.filter(({ area }) => area === ongNgoai.area);
  const target = worldTarget(
    state,
    here,
    () => true,
    () => false,
  );
  assert.equal(target?.kind === "thing" && target.thing.id, "ongNgoai");
  assert.equal(
    worldTarget(
      state,
      THINGS,
      () => false,
      () => false,
    ),
    null,
  );
});

const COOC = FLOCKS.find(({ id }) => id === "co-oc")!;
const JACANA = FLOCKS.find(({ id }) => id === "ga-loi-nuoc")!;

function flockWorld(seed = 3): WorldState {
  const patch = COOC.patches[0];
  return createWorldState(
    { x: patch.x + patch.width / 2, y: patch.y + patch.height + 3 },
    [COOC],
    roller(seed),
  );
}

const run = (
  state: WorldState,
  pace: number,
  seconds: number,
  move = { x: 0, y: 0 },
  area = COOC.area,
) => {
  const roll = roller(11);
  const map = maps[area];
  for (let t = 0; t < seconds; t += 1 / 30) {
    stepWalker(state, map, [], { ...move, pace }, 1 / 30);
    for (const flock of state.flocks)
      stepFlock(state, flock, map, 1 / 30, roll);
  }
};

const always = () => true;

test("a quiet player finds the flock calm enough to photograph", () => {
  const state = flockWorld();
  const [flock] = state.flocks;
  assert.equal(flock.birds.length, COOC.size);
  assert.ok(flock.birds.every((bird) => inRect(bird, COOC.patches[0])));
  run(state, 0.5, 1.2, { x: 0, y: -1 });
  run(state, 0, 0.5);
  assert.equal(flock.patch, 0);
  assert.ok(flock.birds.some(({ mood }) => mood === "calm"));
  const target = worldTarget(state, [], always, always);
  assert.equal(target?.kind === "photo" && target.flock.id, "co-oc");
  // No photo before the quest asks for one.
  assert.equal(
    worldTarget(state, [], always, () => false),
    null,
  );
});

test("running at the flock sends it away, and calm brings it back", () => {
  const state = flockWorld();
  const [flock] = state.flocks;
  run(state, 1, 1, { x: 0, y: -1 });
  assert.equal(flock.patch, 1);
  assert.ok(flock.birds.every(({ mood }) => mood === "flee"));
  assert.equal(worldTarget(state, [], always, always), null);
  run(state, 0, 4);
  assert.ok(flock.birds.every((bird) => inRect(bird, COOC.patches[1])));
  // Út stays put, far from both paddies' birds: after a calm spell they return.
  run(state, 0, (COOC.homeAfter ?? 0) + 3);
  assert.equal(flock.patch, 0);
});

function jacanaWorld(held: boolean) {
  // On the bank, south of the pond, out of reach of the reeds.
  return createWorldState({ x: 17.5, y: 8 }, [JACANA], roller(5), () => held);
}

test("the jacana waits in the reeds until called onto the lily pads", () => {
  const state = jacanaWorld(true);
  const flock = state.flocks[0] as FlockState;
  assert.equal(flock.patch, 1);
  run(state, 0, JACANA.homeAfter! + 3, undefined, JACANA.area);
  assert.equal(flock.patch, 1, "held: no going home by itself");

  callFlockHome(flock, roller(2));
  run(state, 0, 6, undefined, JACANA.area);
  assert.equal(flock.patch, 0);
  const [bird] = flock.birds;
  assert.ok(inRect(bird, JACANA.patches[0]), "walked out over the water");
});

test("the jacana is only photographed out on the pads", () => {
  const state = jacanaWorld(false);
  const flock = state.flocks[0];
  assert.equal(flock.patch, 0, "freed: it starts on the pads");
  const [bird] = flock.birds;
  state.player.x = bird.x;
  state.player.y = bird.y + CRITTERS.personalSpace + 0.6;
  run(state, 0, 0.3, undefined, JACANA.area);
  assert.equal(bird.mood, "calm");
  // The story wants it on the pads (patch 0), as q2-snap's trigger says.
  const onPads = (_flock: unknown, patch: number) => patch === 0;
  assert.equal(worldTarget(state, [], always, onPads)?.kind, "photo");

  // Hiding in the reeds, calm or not, is not the photo the notebook wants.
  flock.patch = 1;
  assert.equal(worldTarget(state, [], always, onPads), null);
});

test("waiting fills only while standing still near the spot", () => {
  const trigger = CHAPTER_1_BEATS.find(({ id }) => id === "q2-jacana")!
    .trigger as {
    kind: "wait";
    at: { x: number; y: number };
    radius: number;
    seconds: number;
  };
  const still = {
    x: trigger.at.x,
    y: trigger.at.y + 3,
    facing: 2,
    pace: 0,
    stride: 0,
  } as const;
  let progress = 0;
  for (let t = 0; t < trigger.seconds / 2; t += 0.1) {
    progress = stepWait(progress, still, trigger, 0.1);
  }
  assert.ok(Math.abs(progress - 0.5) < 0.05);
  progress = stepWait(progress, { ...still, pace: 1 }, trigger, 0.5);
  assert.ok(progress < 0.35, "moving drains it fast");
  const far = { ...still, y: trigger.at.y + trigger.radius + 1 };
  assert.equal(stepWait(0, far, trigger, 10), 0);
  for (let t = 0; t < trigger.seconds + 1; t += 0.1) {
    progress = stepWait(progress, still, trigger, 0.1);
  }
  assert.equal(progress, 1);
});

test("the freed swamphen walks behind Út without stepping onto Út", () => {
  const map = maps["dong-nang"];
  const state = createWorldState({ x: 3, y: 9.5 }, [], roller());
  setEscort(state, "trich-co");
  for (let t = 0; t < 3; t += 1 / 30) {
    stepWalker(state, map, [], { x: 1, y: 0, pace: 1 }, 1 / 30);
    stepEscort(state, 1 / 30);
    assert.ok(distance(state.escort!, state.player) > 0.8);
  }
  assert.ok(state.escort!.x < state.player.x, "it follows from behind");
  assert.equal(state.escort!.flip, false, "facing the way it walks");
  setEscort(state, null);
  assert.equal(state.escort, null);
});

test("crossing the nest ring sends the pelicans from their trees to the lake", () => {
  const pelicans = FLOCKS.find(({ nesting }) => nesting)!;
  const nest = AREAS["dong-nang"].nest!;
  const state = createWorldState(
    { x: nest.at.x - nest.ring + 0.5, y: nest.at.y + 1 },
    [pelicans],
    roller(),
  );
  const [flock] = state.flocks;
  assert.equal(flock.patch, pelicans.perch?.patch);
  scareFlock(flock, state.player, roller());
  assert.equal(flock.patch, 1);
  assert.ok(flock.birds.every(({ mood }) => mood === "flee"));
});

test("pelicans fly out to fish on the lake by themselves, then come home", () => {
  const pelicans = FLOCKS.find(({ id }) => id === "bo-nong")!;
  const state = createWorldState({ x: 3, y: 9.5 }, [pelicans], roller());
  const [flock] = state.flocks;
  run(state, 0, pelicans.roamAfter! + 1, undefined, pelicans.area);
  assert.equal(flock.patch, 1, "out on the lake, not scared off");
  run(state, 0, pelicans.homeAfter! + 4, undefined, pelicans.area);
  assert.equal(flock.patch, 0, "back in the trees");
});
