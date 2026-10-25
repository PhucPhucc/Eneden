import assert from "node:assert/strict";
import test from "node:test";

import { buildSarusMigrationGame } from "@/data/sarus-migration-game";
import { parseMigrationJourneyConfig } from "@/lib/animal-games";
import {
  type CraneObstacle,
  type CraneState,
  createFlight,
  generateStage,
  GROUND_Y,
  nextStage,
  stepFlight,
} from "@/lib/crane-flight";

const config = () =>
  parseMigrationJourneyConfig(buildSarusMigrationGame().config);
const obstacle = (patch: Partial<CraneObstacle>): CraneObstacle => ({
  id: 1,
  kind: "sedge",
  x: 10,
  width: 20,
  top: GROUND_Y,
  bottom: GROUND_Y,
  used: false,
  ...patch,
});
const flyOver = (
  state: CraneState,
  targetY: number,
  seconds: number,
): CraneState => {
  const c = config();
  let s = state;
  const events: CraneState["events"] = [];
  for (let t = 0; t < seconds * 20; t++) {
    s = stepFlight(c, s, targetY, 1 / 20);
    events.push(...s.events);
  }
  return { ...s, events };
};

/** A pilot that looks ahead like an attentive player. */
function pilot(s: CraneState): number {
  const line = s.obstacles.find(
    (o) => o.kind === "power-line" && o.x + o.width > s.x && o.x < s.x + 30,
  );
  if (line) return line.top > 30 ? line.top - 10 : line.bottom + 8;
  const under = s.obstacles.find(
    (o) => o.kind !== "power-line" && s.x >= o.x - 3 && s.x <= o.x + o.width,
  );
  if (under?.kind === "sedge" && !under.used && s.energy < 75) return GROUND_Y;
  return 45;
}

function play(seed: number, steer: (s: CraneState) => number) {
  const c = config();
  let s = createFlight(c, seed);
  for (let t = 0; t < 5000; t++) {
    if (s.status === "arrived" || s.status === "failed") break;
    if (s.status === "stage-clear") s = nextStage(c, s);
    s = stepFlight(c, s, steer(s), 1 / 20);
  }
  return s;
}

test("published content validates with short sourced cards for every trigger", () => {
  const c = config();
  assert.ok(c.cards.every((card) => card.textVi.length <= 200));
  for (const trigger of ["intro", "sedge", "power-line", "poison", "arrival"])
    assert.ok(
      c.cards.some((card) => card.trigger === trigger),
      trigger,
    );
});

test("stage layouts are deterministic and always offer feeding grounds", () => {
  const c = config();
  assert.deepEqual(generateStage(c, 2, 9), generateStage(c, 2, 9));
  for (let seed = 1; seed <= 40; seed++)
    for (let stage = 0; stage < c.stages.length; stage++) {
      const sedges = generateStage(c, stage, seed).obstacles.filter(
        (o) => o.kind === "sedge",
      );
      assert.ok(sedges.length >= 1);
      for (let i = 1; i < sedges.length; i++)
        assert.ok(sedges[i].x - sedges[i - 1].x < 320);
    }
});

test("flying into wires costs one crane, then a short grace period", () => {
  const start = {
    ...createFlight(config(), 1),
    obstacles: [obstacle({ kind: "power-line", top: 40, bottom: 52 })],
    y: 45,
  };
  const after = flyOver(start, 45, 2);
  assert.equal(after.flock, start.flock - 1);
  assert.ok(after.events.some((e) => e.kind === "hit"));
  const above = flyOver({ ...start, y: 20 }, 20, 2);
  assert.equal(above.flock, start.flock);
});

test("landing on sedge restores energy; sprayed fields poison the flock", () => {
  const base = { ...createFlight(config(), 1), y: GROUND_Y, energy: 30 };
  const fed = flyOver({ ...base, obstacles: [obstacle({})] }, GROUND_Y, 3);
  assert.ok(fed.events.some((e) => e.kind === "feed"));
  assert.ok(fed.energy > 50);
  const poisoned = flyOver(
    { ...base, obstacles: [obstacle({ kind: "poison-field" })] },
    GROUND_Y,
    3,
  );
  assert.equal(poisoned.flock, base.flock - 1);
  const dry = flyOver(
    { ...base, obstacles: [obstacle({ kind: "dry-wetland" })] },
    GROUND_Y,
    3,
  );
  assert.ok(dry.events.some((e) => e.kind === "dry"));
  assert.ok(dry.energy < base.energy);
});

test("an attentive pilot completes the migration; a passive one does not", () => {
  const wins = Array.from({ length: 30 }, (_, i) => play(i + 1, pilot)).filter(
    (s) => s.status === "arrived",
  ).length;
  assert.ok(wins >= 27, `pilot won ${wins}/30`);
  const passive = Array.from({ length: 30 }, (_, i) => play(i + 1, () => 45));
  assert.ok(passive.every((s) => s.status === "failed"));
});

test("validator keeps cards short, sourced and tied to known triggers", () => {
  const base = buildSarusMigrationGame().config as Record<string, unknown>;
  const c = config();
  for (const change of [
    { minSurvivors: 99 },
    { stages: [] },
    { stages: [{ ...c.stages[0], scenery: "desert" }] },
    { stages: [{ ...c.stages[0], cardId: "missing" }] },
    { cards: [{ ...c.cards[0], textVi: "x".repeat(201) }] },
    { cards: [{ ...c.cards[0], trigger: "volcano" }] },
    { cards: [{ ...c.cards[0], sourceUrl: "http://example.com" }] },
    { cards: [c.cards[0], { ...c.cards[1], trigger: c.cards[0].trigger }] },
    { takeaways: [] },
  ])
    assert.throws(() => parseMigrationJourneyConfig({ ...base, ...change }));
});
