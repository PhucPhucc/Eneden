import type { RiverRunnerConfig } from "@/types/game";

export type RunnerAction = "left" | "right" | "jump";
export type RunnerStatus = "ready" | "playing" | "paused" | "over";
export type RunnerKind = "fish" | "log" | "litter" | "barrier";
export interface RunnerObject {
  id: number;
  lane: number;
  z: number;
  kind: RunnerKind;
  high: boolean;
}
export interface RunnerState {
  status: RunnerStatus;
  elapsed: number;
  distance: number;
  speed: number;
  score: number;
  x: number;
  fromLane: number;
  lane: number;
  laneTime: number;
  jumpTime: number;
  spawnTime: number;
  nextId: number;
  objects: RunnerObject[];
}
export function createRunner(config: RiverRunnerConfig): RunnerState {
  return {
    status: "ready",
    elapsed: 0,
    distance: 0,
    speed: config.initialSpeed,
    score: 0,
    x: 0,
    fromLane: 0,
    lane: 0,
    laneTime: 0,
    jumpTime: -1,
    spawnTime: 0.6,
    nextId: 1,
    objects: [],
  };
}
export function seededRandom(seed: number) {
  let value = seed >>> 0;
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}
export function jumpHeight(state: RunnerState, config: RiverRunnerConfig) {
  return state.jumpTime < 0
    ? 0
    : Math.sin((Math.PI * state.jumpTime) / config.jumpSeconds);
}
export function runnerAction(state: RunnerState, action: RunnerAction) {
  if (state.status !== "playing") return;
  if (action === "jump") {
    if (state.jumpTime < 0) state.jumpTime = 0;
    return;
  }
  // A new lane move starts only after the previous move has completed.
  if (state.x !== state.lane) return;
  state.fromLane = state.lane;
  state.lane = Math.max(
    -1,
    Math.min(1, state.lane + (action === "left" ? -1 : 1)),
  );
  state.laneTime = 0;
}
/** Every row has one completely clear lane. Minimum spacing allows two lane moves
 * and a reaction margin, even at maximum speed; jumping is always optional. */
export function spawnRunnerRow(state: RunnerState, random: () => number) {
  const safe = Math.floor(random() * 3) - 1;
  const add = (lane: number, z: number, kind: RunnerKind, high = false) => {
    state.objects.push({ id: state.nextId++, lane, z, kind, high });
  };
  for (let lane = -1; lane <= 1; lane++) {
    if (lane === safe) {
      for (const z of [100, 104, 108]) add(lane, z, "fish");
    } else {
      const choice = random();
      const kind = choice < 0.35 ? "barrier" : choice < 0.7 ? "log" : "litter";
      add(lane, 100, kind);
      if (kind !== "barrier") add(lane, 100, "fish", true);
    }
  }
  // Sort only when spawning, not on every rendered frame.
  state.objects.sort((a, b) => b.z - a.z);
}
/** Fixed substeps avoid tunnelling through pickups and obstacles at low FPS. */
export function advanceRunner(
  state: RunnerState,
  config: RiverRunnerConfig,
  seconds: number,
  random: () => number,
) {
  if (!Number.isFinite(seconds) || seconds <= 0) return;
  let remaining = seconds;
  while (remaining > 0 && state.status === "playing") {
    const dt = Math.min(remaining, 1 / 120);
    remaining -= dt;
    state.elapsed += dt;
    state.speed =
      config.initialSpeed +
      (config.maximumSpeed - config.initialSpeed) *
        Math.min(1, state.elapsed / config.accelerationSeconds);
    state.distance += state.speed * dt;
    state.laneTime += dt;
    const t = Math.min(1, state.laneTime / config.laneChangeSeconds);
    state.x =
      t === 1
        ? state.lane
        : state.fromLane +
          (state.lane - state.fromLane) * (t * t * (3 - 2 * t));
    if (state.jumpTime >= 0) {
      state.jumpTime += dt;
      if (state.jumpTime >= config.jumpSeconds) state.jumpTime = -1;
    }
    state.spawnTime -= dt;
    if (state.spawnTime <= 0) {
      spawnRunnerRow(state, random);
      state.spawnTime += config.spawnIntervalSeconds;
    }
    const height = jumpHeight(state, config);
    for (const object of state.objects) {
      object.z -= state.speed * dt;
      if (Math.abs(object.z) > 0.85 || Math.abs(object.lane - state.x) > 0.38)
        continue;
      if (object.kind === "fish") {
        if (object.high ? height >= 0.5 : height <= 0.3) {
          state.score++;
          object.z = -10;
        }
      } else if (object.kind === "barrier" || height < 0.45) {
        state.status = "over";
        break;
      }
    }
    // Compact in place: a long run must not retain passed objects or create
    // a fresh array on every 120 Hz simulation step.
    let retained = 0;
    for (const object of state.objects) {
      if (object.z > -4) state.objects[retained++] = object;
    }
    state.objects.length = retained;
  }
}
export function runnerBestKey(slug: string, gameId: string) {
  return `eneden-river-runner-v1:${slug}:${gameId}`;
}
export interface RunnerStorage {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}
export function readRunnerBest(storage: RunnerStorage, key: string) {
  try {
    const value: unknown = JSON.parse(storage.getItem(key) ?? "0");
    return typeof value === "number" &&
      Number.isSafeInteger(value) &&
      value >= 0
      ? value
      : 0;
  } catch {
    return 0;
  }
}
export function saveRunnerBest(
  storage: RunnerStorage,
  key: string,
  score: number,
) {
  const best = Math.max(readRunnerBest(storage, key), score);
  try {
    storage.setItem(key, JSON.stringify(best));
  } catch {
    /* Storage is optional. */
  }
  return best;
}
