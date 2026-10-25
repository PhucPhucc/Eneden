import assert from "node:assert/strict";
import test from "node:test";

import {
  hashNoise,
  nextRandom,
  seededRoller,
  stringSeededRandom,
} from "@/lib/seeded-random";

test("seededRoller replays nextRandom and exposes where it stopped", () => {
  const roller = seededRoller(42);
  const [first, afterFirst] = nextRandom(42);
  const [second, afterSecond] = nextRandom(afterFirst);
  assert.equal(roller.roll(), first);
  assert.equal(roller.roll(), second);
  assert.equal(roller.seed, afterSecond);
});

test("stringSeededRandom is stable per seed", () => {
  const a = stringSeededRandom("sarus");
  const b = stringSeededRandom("sarus");
  assert.equal(a(), b());
  assert.notEqual(stringSeededRandom("otter")(), stringSeededRandom("sarus")());
});

test("hashNoise stays in [0, 1) and is deterministic", () => {
  for (let i = 0; i < 50; i++) {
    const value = hashNoise(i, 3);
    assert.ok(value >= 0 && value < 1);
    assert.equal(value, hashNoise(i, 3));
  }
});
