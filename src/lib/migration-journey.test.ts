import assert from "node:assert/strict";
import test from "node:test";

import { buildSarusMigrationGame } from "../data/sarus-migration-game";
import { parseMigrationJourneyConfig } from "./animal-games";
import {
  availableMoves,
  createJourney,
  flyTo,
  journeyReport,
  surveyStop,
} from "./migration-journey";

const config = () =>
  parseMigrationJourneyConfig(buildSarusMigrationGame().config);
const shortest = ["mekong-ricefields", "boeung-prek-lapouv", "phu-my"];

test("published sarus content validates and every fact is reachable in play", () => {
  const c = config();
  assert.equal(
    c.facts.every((f) => f.sourceUrl.startsWith("https://")),
    true,
  );
  const referenced = new Set([
    ...c.stops.map((s) => s.factId),
    ...c.threats.map((t) => t.factId),
  ]);
  for (const id of referenced)
    assert.ok(
      c.facts.some((f) => f.id === id),
      id,
    );
});

test("a careful flock reaches the goal and the journey is deterministic per seed", () => {
  const c = config();
  const play = (seed: number) => {
    let state = createJourney(c, seed);
    for (const stop of shortest) state = flyTo(c, state, stop, "vigilant");
    return state;
  };
  assert.deepEqual(play(42), play(42));
  const wins = Array.from({ length: 50 }, (_, i) => play(i + 1)).filter(
    (s) => s.status === "arrived",
  ).length;
  assert.ok(wins >= 40, `careful play won ${wins}/50`);
  const arrived = play(42);
  if (arrived.status === "arrived") {
    const report = journeyReport(c, arrived);
    assert.equal(report.survivors + report.lost, c.flockSize);
    assert.equal(arrived.log.at(-1)?.kind, "arrived");
  }
});

test("feeding at risky stops costs more birds than keeping watch", () => {
  const c = config();
  const average = (behavior: "feed" | "vigilant") => {
    let total = 0;
    for (let seed = 1; seed <= 200; seed++) {
      let state = createJourney(c, seed);
      for (const stop of shortest) state = flyTo(c, state, stop, behavior);
      total += state.flock;
    }
    return total / 200;
  };
  assert.ok(average("vigilant") > average("feed"));
});

test("surveying reveals a neighbour for one day; non-neighbours are ignored", () => {
  const c = config();
  const start = createJourney(c, 1);
  const surveyed = surveyStop(c, start, "tonle-sap");
  assert.ok(surveyed.surveyed.includes("tonle-sap"));
  assert.equal(surveyed.daysLeft, start.daysLeft - 1);
  assert.equal(surveyStop(c, surveyed, "tonle-sap"), surveyed);
  assert.equal(surveyStop(c, start, "phu-my"), start);
  assert.equal(flyTo(c, start, "phu-my", "feed"), start);
});

test("running out of season fails the journey and stops further moves", () => {
  const c = config();
  let state = createJourney(c, 3);
  // Shuttle back and forth until the season ends.
  for (let i = 0; i < 20 && state.status === "flying"; i++)
    state = flyTo(
      c,
      state,
      i % 2 ? "preah-vihear" : "ang-trapeang-thmor",
      "pass",
    );
  assert.equal(state.status, "failed");
  assert.deepEqual(availableMoves(c, state), []);
});

test("validator rejects unreachable goals, bad references and unsourced facts", () => {
  const base = buildSarusMigrationGame().config as Record<string, unknown>;
  const c = config();
  for (const change of [
    { days: 2 },
    { minSurvivors: 99 },
    { goalId: "missing" },
    { routes: c.routes.filter((r) => r.to !== "phu-my") },
    {
      threats: [{ ...c.threats[0], factId: "missing" }, ...c.threats.slice(1)],
    },
    { facts: [{ ...c.facts[0], sourceUrl: "http://example.com" }] },
    { questions: [] },
    { takeaways: [] },
  ])
    assert.throws(() => parseMigrationJourneyConfig({ ...base, ...change }));
});
