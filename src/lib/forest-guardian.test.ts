import assert from "node:assert/strict";
import test from "node:test";

import { buildOtterGuardianGame } from "../data/otter-guardian-game";
import type { GuardianActionId } from "../types/game";
import { parseForestGuardianConfig } from "./animal-games";
import {
  applyAction,
  canApply,
  createForest,
  endTurn,
  forestReport,
  type ForestState,
  totalOtters,
} from "./forest-guardian";

const config = () => parseForestGuardianConfig(buildOtterGuardianGame().config);

test("actions spend points, change the chosen zone and log their fact", () => {
  const c = config();
  const start = createForest(c, 1);
  const zone = start.zones.find((z) => z.id === "east-buffer")!;
  const patrolled = applyAction(c, start, zone.id, "patrol");
  const after = patrolled.zones.find((z) => z.id === zone.id)!;
  assert.equal(after.snares, Math.max(0, zone.snares - 2));
  assert.equal(patrolled.pointsLeft, c.actionPoints - 1);
  assert.equal(patrolled.log[0].factId, "otter-trapping-fur");
  const watered = applyAction(c, patrolled, zone.id, "water");
  assert.equal(
    watered.zones.find((z) => z.id === zone.id)!.fireRisk,
    zone.fireRisk - 30,
  );
});

test("points run out and camera traps cannot be repeated", () => {
  const c = config();
  let state = createForest(c, 1);
  state = applyAction(c, state, "core-forest", "camera");
  assert.equal(canApply(c, state, "core-forest", "camera"), false);
  state = applyAction(c, state, "core-forest", "outreach");
  state = applyAction(c, state, "core-forest", "patrol");
  assert.equal(state.pointsLeft, 0);
  assert.equal(applyAction(c, state, "core-forest", "patrol"), state);
  const next = endTurn(c, state);
  assert.equal(next.turn, 1);
  assert.equal(next.pointsLeft, c.actionPoints);
});

test("dry seasons raise fire risk and wet seasons lower it", () => {
  const c = config();
  const calm: ForestState = {
    ...createForest(c, 5),
    zones: createForest(c, 5).zones.map((z) => ({ ...z, fireRisk: 0 })),
  };
  const dry = endTurn(c, calm);
  assert.ok(dry.zones.every((z) => z.fireRisk === 12));
  const wet = endTurn(c, dry);
  assert.ok(wet.zones.every((z) => z.fireRisk === 0));
});

test("neglect loses the otters while active guarding usually secures them", () => {
  const c = config();
  const idle = (seed: number) => {
    let state = createForest(c, seed);
    while (state.status === "playing") state = endTurn(c, state);
    return state;
  };
  assert.ok(
    Array.from({ length: 30 }, (_, i) => idle(i + 1)).every(
      (s) => s.status === "failed",
    ),
  );
  // Greedy ranger: each point goes to the action with the most otters at stake.
  const guard = (seed: number) => {
    let state = createForest(c, seed);
    while (state.status === "playing") {
      const dry = c.seasons[state.turn % c.seasons.length] === "dry";
      for (;;) {
        let best: { score: number; zone: string; action: GuardianActionId } = {
          score: 0,
          zone: "",
          action: "patrol",
        };
        for (const z of state.zones) {
          const stake = Math.max(1, z.otters);
          const options: [number, GuardianActionId][] = [
            [z.snares * 10 * stake, "patrol"],
            [((dry ? 1 : 0.6) * z.fireRisk * stake) / 3, "water"],
            [(z.pressure / 6) * stake, "outreach"],
            [((60 - z.habitat) * stake) / 2, "restore"],
          ];
          for (const [score, action] of options)
            if (score > best.score && canApply(c, state, z.id, action))
              best = { score, zone: z.id, action };
        }
        if (!best.zone) break;
        state = applyAction(c, state, best.zone, best.action);
      }
      state = endTurn(c, state);
    }
    return state;
  };
  const results = Array.from({ length: 60 }, (_, i) => guard(i + 1));
  const otters = results.reduce((sum, s) => sum + totalOtters(s), 0) / 60;
  const idleOtters =
    Array.from({ length: 60 }, (_, i) => totalOtters(idle(i + 1))).reduce(
      (a, b) => a + b,
    ) / 60;
  assert.ok(otters > idleOtters + 4, `${otters} vs ${idleOtters}`);
  assert.ok(results.some((s) => s.status === "secured"));
  const report = forestReport(c, results[0]);
  assert.equal(report.startOtters, 12);
});

test("validator requires every action once, sourced facts and reachable targets", () => {
  const base = buildOtterGuardianGame().config as Record<string, unknown>;
  const c = config();
  for (const change of [
    { actions: c.actions.slice(1) },
    { seasons: ["monsoon"] },
    { targetOtters: 100 },
    { zones: [{ ...c.zones[0], factId: "missing" }, ...c.zones.slice(1)] },
    { facts: [{ ...c.facts[0], sourceUrl: "ftp://example.com" }] },
    {
      questions: [
        {
          ...c.questions[0],
          options: c.questions[0].options.map((o) => ({ ...o, correct: true })),
        },
      ],
    },
  ])
    assert.throws(() => parseForestGuardianConfig({ ...base, ...change }));
});
