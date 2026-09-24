import assert from "node:assert/strict";
import test from "node:test";

import { buildOtterGame } from "../../scripts/content/otter-game";
import { animalGamesProperty } from "../cms/collections/animal-games-property";
import { parseRiverRunnerConfig, validateGameConfig } from "./animal-games";
import {
  advanceRunner,
  createRunner,
  jumpHeight,
  readRunnerBest,
  runnerAction,
  runnerBestKey,
  saveRunnerBest,
  seededRandom,
  spawnRunnerRow,
} from "./river-runner";

const config = parseRiverRunnerConfig(buildOtterGame().config);
function playing() {
  const state = createRunner(config);
  state.status = "playing";
  state.spawnTime = 1000;
  return state;
}
test("runner config validates runtime and CMS fields", () => {
  validateGameConfig(buildOtterGame());
  for (const key of Object.keys(config))
    assert.ok(key in animalGamesProperty.of.properties.config.properties);
  for (const [key, value] of Object.entries(config)) {
    for (const invalid of [NaN, Infinity, -1, 0, "1", Number(value) * 100])
      assert.throws(() =>
        parseRiverRunnerConfig({ ...config, [key]: invalid }),
      );
  }
  assert.throws(() =>
    parseRiverRunnerConfig({ ...config, initialSpeed: 8, maximumSpeed: 32 }),
  );
  assert.throws(() => validateGameConfig({ ...buildOtterGame(), version: 2 }));
});
test("lane boundaries, movement during jumps, and no double jump", () => {
  const s = playing();
  runnerAction(s, "left");
  advanceRunner(s, config, 0.3, Math.random);
  runnerAction(s, "left");
  advanceRunner(s, config, 0.3, Math.random);
  assert.equal(s.x, -1);
  runnerAction(s, "jump");
  advanceRunner(s, config, 0.1, Math.random);
  const time = s.jumpTime;
  runnerAction(s, "jump");
  assert.equal(s.jumpTime, time);
  runnerAction(s, "right");
  advanceRunner(s, config, 0.3, Math.random);
  assert.equal(s.x, 0);
  assert.ok(jumpHeight(s, config) > 0.8);
  advanceRunner(s, config, 0.6, Math.random);
  assert.equal(s.jumpTime, -1);
});
test("fish collected only once at the correct height", () => {
  for (const high of [true, false])
    for (const jumping of [true, false]) {
      const s = playing();
      s.jumpTime = jumping ? config.jumpSeconds / 2 : -1;
      s.objects = [{ id: 1, lane: 0, z: 0.2, kind: "fish", high }];
      advanceRunner(s, config, 0.04, Math.random);
      assert.equal(s.score, high === jumping ? 1 : 0);
      advanceRunner(s, config, 0.04, Math.random);
      assert.equal(s.score, high === jumping ? 1 : 0);
    }
});
test("collision ends immediately; low obstacles can be jumped, barriers cannot", () => {
  for (const kind of ["log", "litter", "barrier"] as const)
    for (const jumping of [true, false]) {
      const s = playing();
      s.jumpTime = jumping ? config.jumpSeconds / 2 : -1;
      s.objects = [{ id: 1, lane: 0, z: 0.2, kind, high: false }];
      advanceRunner(s, config, 0.03, Math.random);
      assert.equal(
        s.status,
        jumping && kind !== "barrier" ? "playing" : "over",
      );
    }
});
test("large time steps cannot skip a collision and paused/ended worlds freeze", () => {
  const s = playing();
  s.objects = [{ id: 1, lane: 0, z: 8, kind: "barrier", high: false }];
  advanceRunner(s, config, 2, Math.random);
  assert.equal(s.status, "over");
  const snapshot = structuredClone(s);
  advanceRunner(s, config, 5, Math.random);
  assert.deepEqual(s, snapshot);
  const paused = playing();
  paused.status = "paused";
  const before = structuredClone(paused);
  runnerAction(paused, "left");
  advanceRunner(paused, config, 100, Math.random);
  assert.deepEqual(paused, before);
  assert.equal(createRunner(config).score, 0);
  assert.deepEqual(createRunner(config).objects, []);
});
test("seeded patterns always offer a safe lane with time for two changes at max speed", () => {
  assert.ok(1.4 > 2 * 0.3 + 0.5 + 1.7 / 16);
  for (let seed = 1; seed <= 100; seed++) {
    const rng = seededRandom(seed);
    const s = playing();
    for (let row = 0; row < 30; row++) {
      s.objects = [];
      spawnRunnerRow(s, rng);
      const blocked = new Set(
        s.objects.filter((o) => o.kind !== "fish").map((o) => o.lane),
      );
      assert.equal(blocked.size, 2);
      const safe = [-1, 0, 1].find((lane) => !blocked.has(lane));
      assert.notEqual(safe, undefined);
      // Execute the worst case crossing from the opposite outer lane in the
      // minimum supported gap, then traverse this row at maximum speed.
      s.status = "playing";
      s.x = s.lane = s.fromLane = safe === -1 ? 1 : -1;
      s.elapsed = 180;
      s.spawnTime = 1000;
      const fastest = {
        ...config,
        initialSpeed: 16,
        maximumSpeed: 32,
        laneChangeSeconds: 0.3,
      };
      // After a half-second reaction delay, only 0.9 seconds remain to
      // cross the river before the next row at the minimum spawn interval.
      for (const object of s.objects) object.z -= 100 - 32 * 0.9;
      for (let move = 0; move < 2; move++) {
        if (s.lane !== safe) runnerAction(s, s.lane < safe! ? "right" : "left");
        advanceRunner(s, fastest, 0.31, rng);
      }
      advanceRunner(s, fastest, 1.5, rng);
      assert.equal(s.status, "playing", `seed ${seed}, row ${row}`);
    }
  }
});
test("kỷ lục is local, versioned, corruption tolerant, and monotonically increasing", () => {
  const values = new Map<string, string>();
  const storage = {
    getItem: (k: string) => values.get(k) ?? null,
    setItem: (k: string, v: string) => {
      values.set(k, v);
    },
  };
  const key = runnerBestKey("rai-ca-long-mui", "otter-river-runner");
  assert.equal(readRunnerBest(storage, key), 0);
  assert.equal(saveRunnerBest(storage, key, 12), 12);
  assert.equal(saveRunnerBest(storage, key, 3), 12);
  assert.equal(readRunnerBest(storage, key), 12);
  for (const bad of ['{"score":9}', "null", "-1", "1.2", "broken"]) {
    values.set(key, bad);
    assert.equal(readRunnerBest(storage, key), 0);
  }
  const unavailable = {
    getItem: () => {
      throw Error();
    },
    setItem: () => {
      throw Error();
    },
  };
  assert.equal(saveRunnerBest(unavailable, key, 5), 5);
});

test("ten-minute run retains a bounded object pool and reuses its array", () => {
  const slowest = {
    ...config,
    initialSpeed: 8,
    maximumSpeed: 16,
    accelerationSeconds: 180,
    spawnIntervalSeconds: 1.4,
  };
  const state = createRunner(slowest);
  state.status = "playing";
  const pool = state.objects;
  let maximum = 0;
  // Constant random keeps the centre lane open so this is an uninterrupted run.
  for (let tick = 0; tick < 3000; tick++) {
    advanceRunner(state, slowest, 0.2, () => 0.5);
    maximum = Math.max(maximum, state.objects.length);
    assert.equal(state.objects, pool);
  }
  assert.equal(state.status, "playing");
  assert.ok(state.elapsed > 599);
  assert.ok(maximum <= 80, `Retained ${maximum} objects`);
  assert.ok(state.score > 0);
});
