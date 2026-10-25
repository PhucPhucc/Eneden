import assert from "node:assert/strict";
import test from "node:test";

import { buildOtterGuardianGame } from "@/data/otter-guardian-game";
import { parseForestGuardianConfig } from "@/lib/animal-games";
import {
  createRiver,
  fishY,
  nextRiverStage,
  type OtterState,
  stepRiver,
  surfaceY,
} from "@/lib/otter-river";

const config = () => parseForestGuardianConfig(buildOtterGuardianGame().config);
const empty = (state: OtterState): OtterState => ({
  ...state,
  fishes: [],
  traps: [],
  boats: [],
  smokeZones: [],
  camera: null,
});
function swim(
  state: OtterState,
  target: { x: number; y: number },
  seconds: number,
) {
  const c = config();
  let s = state;
  const events: OtterState["events"] = [];
  for (let t = 0; t < seconds * 20; t++) {
    s = stepRiver(c, s, target, 1 / 20);
    events.push(...s.events);
  }
  return { ...s, events };
}

/** A swimmer that chases fish, breathes in time and avoids hazards. */
function swimmer(s: OtterState) {
  const c = config();
  const surf = surfaceY(c.stages[s.stage].season);
  const wx = s.scroll + s.ox;
  const trap = s.traps.find((t) => t.x > wx - 3 && t.x < wx + 12);
  if (s.breath < 35 && !trap) return { x: s.ox, y: surf };
  const fish = s.fishes
    .filter((f) => !f.caught && f.x > wx - 2 && f.x < s.scroll + 72)
    .sort((a, b) => a.x - b.x)[0];
  let target = fish
    ? { x: fish.x - s.scroll, y: fishY(fish, s.scroll) }
    : { x: 30, y: surf + 25 };
  if (s.boats.some((b) => Math.abs(b.x - wx) < 14))
    target = { ...target, y: Math.max(target.y, surf + 30) };
  if (trap)
    target = {
      ...target,
      y:
        s.oy < trap.y - 1 && s.oy < surf + 3
          ? surf
          : Math.max(target.y, trap.y + 9),
    };
  return target;
}

function play(seed: number) {
  const c = config();
  let s = createRiver(c, seed);
  for (let t = 0; t < 20000; t++) {
    if (s.status === "won" || s.status === "failed") break;
    if (s.status === "stage-clear") s = nextRiverStage(c, s);
    s = stepRiver(c, s, swimmer(s), 1 / 20);
  }
  return s;
}

test("catching fish counts toward the cubs' meal", () => {
  const start = createRiver(config(), 1);
  const fish = { id: 1, x: 40, y: 60, phase: 0, caught: false };
  const s = empty({ ...start, ox: 40, oy: 60 });
  const after = swim(
    { ...s, fishes: [fish] },
    { x: 40, y: fishY(fish, 0) },
    0.2,
  );
  assert.equal(after.fish, 1);
  assert.ok(after.events.some((e) => e.kind === "fish"));
});

test("staying under too long costs a heart; surfacing refills breath", () => {
  const start = empty(createRiver(config(), 1));
  const drowned = swim({ ...start, oy: 80 }, { x: 20, y: 80 }, 16);
  assert.ok(drowned.events.some((e) => e.kind === "breath"));
  assert.ok(drowned.hearts < start.hearts);
  const surf = surfaceY("wet");
  const refilled = swim(
    { ...start, breath: 20, oy: surf },
    { x: 20, y: surf },
    2,
  );
  assert.equal(refilled.breath, 100);
});

test("traps, poachers' lights and peat smoke each cost a heart", () => {
  const c = config();
  const surf = surfaceY("wet");
  const start = empty(createRiver(c, 1));
  const trapped = swim(
    { ...start, ox: 20, oy: surf + 6, traps: [{ id: 1, x: 22, y: surf + 6 }] },
    { x: 20, y: surf + 6 },
    0.5,
  );
  assert.ok(
    trapped.events.some((e) => e.kind === "hit" && e.trigger === "trap"),
  );
  const lit = swim(
    { ...start, oy: surf + 5, boats: [{ id: 1, x: 30 }] },
    { x: 20, y: surf + 5 },
    1.5,
  );
  assert.ok(
    lit.events.some((e) => e.kind === "hit" && e.trigger === "poacher"),
  );
  const deep = swim(
    { ...start, oy: surf + 40, boats: [{ id: 1, x: 30 }] },
    { x: 20, y: surf + 40 },
    1.5,
  );
  assert.equal(deep.hearts, start.hearts);
  const dry = empty(createRiver(c, 1, 2));
  const drySurface = surfaceY("dry");
  const smoked = swim(
    { ...dry, oy: drySurface, smokeZones: [{ id: 1, x: 0, width: 200 }] },
    { x: 20, y: drySurface },
    2,
  );
  assert.ok(
    smoked.events.some((e) => e.kind === "hit" && e.trigger === "fire"),
  );
});

test("reaching the den hungry repeats the canal with one heart fewer", () => {
  const c = config();
  const start = empty(createRiver(c, 1));
  const end = swim(
    { ...start, scroll: start.length - 1 },
    { x: 20, y: 40 },
    0.2,
  );
  assert.ok(end.events.some((e) => e.kind === "hungry"));
  assert.equal(end.stage, 0);
  assert.equal(end.hearts, start.hearts - 1);
  assert.equal(end.fish, 0);
});

test("a careful swimmer usually finishes; drifting never does", () => {
  const results = Array.from({ length: 30 }, (_, i) => play(i + 1));
  const wins = results.filter((s) => s.status === "won").length;
  assert.ok(wins >= 12, `swimmer won ${wins}/30`);
  const c = config();
  let idle = createRiver(c, 3);
  for (let t = 0; t < 20000 && idle.status === "swimming"; t++)
    idle = stepRiver(c, idle, { x: 20, y: 40 }, 1 / 20);
  assert.equal(idle.status, "failed");
});

test("validator rejects bad seasons, goals and unsourced cards", () => {
  const base = buildOtterGuardianGame().config as Record<string, unknown>;
  const c = config();
  for (const change of [
    { hearts: 0 },
    { stages: [{ ...c.stages[0], season: "monsoon" }] },
    { stages: [{ ...c.stages[0], fishGoal: 0 }] },
    { cards: [{ ...c.cards[0], sourceUrl: "ftp://x" }] },
  ])
    assert.throws(() => parseForestGuardianConfig({ ...base, ...change }));
});
