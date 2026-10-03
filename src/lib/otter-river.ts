import { nextRandom } from "@/lib/seeded-random";
import type { ForestGuardianConfig, OtterTrigger } from "@/types/game";

/** World units: the view is 100 units tall; the river scrolls along x. */
export const RIVER_BOTTOM = 94;
export const SCROLL_SPEED = 14;
/** The otter moves inside this horizontal band of the view. */
export const OTTER_MIN_X = 8;
export const OTTER_MAX_X = 72;
const SWIM_SPEED = 48;
const BREATH_DRAIN = 7;
const BREATH_REFILL = 45;
const INVULNERABLE_SECONDS = 1.5;
const CATCH_RADIUS = 7;
const SPOTLIGHT_DEPTH = 24;
const SPOTLIGHT_HALF_WIDTH = 7;
const SPOTLIGHT_SECONDS = 0.7;
const SMOKE_SECONDS = 1.4;

export function surfaceY(season: "wet" | "dry") {
  // Dry seasons and drained canals leave the water lower.
  return season === "wet" ? 32 : 44;
}

export interface Fish {
  id: number;
  x: number;
  y: number;
  phase: number;
  caught: boolean;
}
export interface Trap {
  id: number;
  x: number;
  y: number;
}
export interface Boat {
  id: number;
  x: number;
}
export interface Zone {
  id: number;
  x: number;
  width: number;
}

export type OtterEvent =
  | { kind: "fish"; trigger: OtterTrigger }
  | { kind: "hit"; trigger: OtterTrigger }
  | { kind: "breath" }
  | { kind: "camera"; trigger: OtterTrigger }
  | { kind: "hungry" }
  | { kind: "stage-clear"; trigger: OtterTrigger }
  | { kind: "won"; trigger: OtterTrigger }
  | { kind: "failed" };

export interface OtterState {
  stage: number;
  /** World x of the view's left edge. */
  scroll: number;
  length: number;
  /** Otter position: x inside the view, y in world units. */
  ox: number;
  oy: number;
  breath: number;
  hearts: number;
  fish: number;
  status: "swimming" | "stage-clear" | "won" | "failed";
  invulnerable: number;
  spotlight: number;
  smoke: number;
  fishes: Fish[];
  traps: Trap[];
  boats: Boat[];
  smokeZones: Zone[];
  camera: { x: number; seen: boolean } | null;
  seed: number;
  events: OtterEvent[];
}

/** Fish drift up and down; the renderer and collisions share this path. */
export function fishY(fish: Fish, scroll: number) {
  return fish.y + Math.sin(scroll * 0.08 + fish.phase) * 3;
}

export function otterStageLength(config: ForestGuardianConfig, stage: number) {
  return config.stages[stage].seconds * SCROLL_SPEED;
}

export function createRiver(
  config: ForestGuardianConfig,
  seed: number,
  stage = 0,
  hearts = config.hearts,
): OtterState {
  const spec = config.stages[stage];
  const surface = surfaceY(spec.season);
  const length = otterStageLength(config, stage);
  let next = seed;
  const roll = () => {
    let value: number;
    [value, next] = nextRandom(next);
    return value;
  };
  let id = 0;
  // Enough fish that a careful swimmer can meet the goal with room to spare.
  const fishes: Fish[] = [];
  const schools = Math.ceil((spec.fishGoal * 2.6) / 2);
  for (let i = 0; i < schools; i++) {
    const x = 50 + ((length - 60) * (i + roll() * 0.6)) / schools;
    const y = surface + 10 + roll() * (RIVER_BOTTOM - surface - 18);
    for (let j = 0; j < 2; j++)
      fishes.push({
        id: ++id,
        x: x + j * 5,
        y: y + (j ? 4 : 0),
        phase: roll() * Math.PI * 2,
        caught: false,
      });
  }
  const spaced = (densityValue: number, gap: number) => {
    const xs: number[] = [];
    for (let x = 70; x < length - 30; x += gap * (0.7 + roll() * 0.6))
      if (roll() < densityValue) xs.push(x);
    return xs;
  };
  // Leg-hold traps sit in the shallows along the bank.
  const traps = spaced(spec.traps, 40).map((x) => ({
    id: ++id,
    x,
    y: surface + 5 + roll() * 7,
  }));
  const boats = spaced(spec.poachers, 90).map((x) => ({ id: ++id, x }));
  const smokeZones = spaced(spec.smoke, 70).map((x) => ({
    id: ++id,
    x,
    width: 18 + roll() * 14,
  }));
  return {
    stage,
    scroll: 0,
    length,
    ox: 20,
    oy: surface,
    breath: 100,
    hearts,
    fish: 0,
    status: "swimming",
    invulnerable: 0,
    spotlight: 0,
    smoke: 0,
    fishes,
    traps,
    boats,
    smokeZones,
    camera: { x: length * (0.35 + roll() * 0.3), seen: false },
    seed: next,
    events: [],
  };
}

export function nextRiverStage(
  config: ForestGuardianConfig,
  state: OtterState,
) {
  return createRiver(config, state.seed, state.stage + 1, state.hearts);
}

export function stepRiver(
  config: ForestGuardianConfig,
  state: OtterState,
  target: { x: number; y: number },
  dt: number,
): OtterState {
  const s: OtterState = { ...state, events: [] };
  if (s.status !== "swimming") return s;
  const spec = config.stages[s.stage];
  const surface = surfaceY(spec.season);
  s.invulnerable = Math.max(0, s.invulnerable - dt);
  s.scroll += SCROLL_SPEED * dt;
  const move = (from: number, to: number) => {
    const delta = to - from;
    return from + Math.sign(delta) * Math.min(Math.abs(delta), SWIM_SPEED * dt);
  };
  s.ox = Math.max(OTTER_MIN_X, Math.min(OTTER_MAX_X, move(s.ox, target.x)));
  s.oy = Math.max(
    surface - 1,
    Math.min(RIVER_BOTTOM - 3, move(s.oy, target.y)),
  );
  const wx = s.scroll + s.ox;
  const atSurface = s.oy <= surface + 2;
  const hit = (trigger: OtterTrigger) => {
    if (s.invulnerable > 0) return;
    s.hearts -= 1;
    s.invulnerable = INVULNERABLE_SECONDS;
    s.events.push({ kind: "hit", trigger });
  };

  const inSmoke = s.smokeZones.some((z) => wx >= z.x && wx <= z.x + z.width);
  if (!atSurface) {
    s.breath -= BREATH_DRAIN * dt;
    s.smoke = 0;
  } else if (inSmoke) {
    // Smoke from burning peat: no fresh air, and lingering hurts.
    s.smoke += dt;
    if (s.smoke >= SMOKE_SECONDS) {
      s.smoke = 0;
      hit("fire");
    }
  } else {
    s.smoke = 0;
    s.breath = Math.min(100, s.breath + BREATH_REFILL * dt);
  }
  if (s.breath <= 0) {
    s.breath = 60;
    s.oy = surface;
    if (s.invulnerable <= 0) {
      s.hearts -= 1;
      s.invulnerable = INVULNERABLE_SECONDS;
    }
    s.events.push({ kind: "breath" });
  }

  s.fishes = s.fishes.map((f) => {
    if (f.caught) return f;
    const fy = fishY(f, s.scroll);
    if (Math.hypot(f.x - wx, fy - s.oy) < CATCH_RADIUS) {
      s.fish += 1;
      s.events.push({ kind: "fish", trigger: "fish" });
      return { ...f, caught: true };
    }
    return f;
  });
  for (const trap of s.traps)
    if (Math.abs(trap.x - wx) < 3 && Math.abs(trap.y - s.oy) < 3) hit("trap");

  s.boats = s.boats.map((b) => ({ ...b, x: b.x - 5 * dt }));
  const lit = s.boats.some(
    (b) =>
      Math.abs(b.x - wx) < SPOTLIGHT_HALF_WIDTH &&
      s.oy < surface + SPOTLIGHT_DEPTH,
  );
  s.spotlight = lit ? s.spotlight + dt : Math.max(0, s.spotlight - dt * 2);
  if (s.spotlight >= SPOTLIGHT_SECONDS) {
    s.spotlight = 0;
    hit("poacher");
  }

  if (s.camera && !s.camera.seen && wx >= s.camera.x && s.oy < surface + 14) {
    s.camera = { ...s.camera, seen: true };
    s.events.push({ kind: "camera", trigger: "camera" });
  }

  if (s.hearts <= 0) {
    s.status = "failed";
    s.events.push({ kind: "failed" });
  } else if (s.scroll >= s.length) {
    if (s.fish >= spec.fishGoal) {
      const last = s.stage === config.stages.length - 1;
      s.status = last ? "won" : "stage-clear";
      s.events.push({ kind: last ? "won" : "stage-clear", trigger: "den" });
    } else {
      // The cubs are still hungry: lose a heart and swim the canal again.
      const retry = createRiver(config, s.seed, s.stage, s.hearts - 1);
      if (retry.hearts <= 0) {
        s.hearts = 0;
        s.status = "failed";
        s.events.push({ kind: "failed" });
      } else return { ...retry, events: [{ kind: "hungry" }] };
    }
  }
  return s;
}
