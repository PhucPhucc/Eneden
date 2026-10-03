import { nextRandom } from "@/lib/seeded-random";
import type { CraneTrigger, MigrationJourneyConfig } from "@/types/game";

/** World units: the view is 100 units tall; x grows along the route. */
export const SKY_TOP = 8;
export const GROUND_Y = 84;
export const FLIGHT_SPEED = 20;
const CLIMB_SPEED = 60;
const ENERGY_DRAIN = 3.2;
const FEED_SECONDS = 1.6;
const FEED_GAIN = 45;
const TAKEOFF_SECONDS = 0.7;
const INVULNERABLE_SECONDS = 1.4;
const EXHAUSTED_ENERGY = 35;
/** Distance kept clear at the start of a stage so players can get their bearings. */
const LEAD_IN = 50;

export type CraneObstacleKind =
  "power-line" | "sedge" | "poison-field" | "dry-wetland";

export interface CraneObstacle {
  id: number;
  kind: CraneObstacleKind;
  x: number;
  width: number;
  /** Wire band for power lines, in world y. */
  top: number;
  bottom: number;
  used: boolean;
}

export type CraneEvent =
  | { kind: "hit"; trigger: CraneTrigger }
  | { kind: "feed"; trigger: CraneTrigger }
  | { kind: "poison"; trigger: CraneTrigger }
  | { kind: "dry"; trigger: CraneTrigger }
  | { kind: "exhausted" }
  | { kind: "stage-clear" }
  | { kind: "arrived"; trigger: CraneTrigger }
  | { kind: "failed" };

export interface CraneState {
  stage: number;
  /** Distance flown in the current stage; the crane sits at this x. */
  x: number;
  length: number;
  y: number;
  energy: number;
  flock: number;
  status:
    "flying" | "feeding" | "takeoff" | "stage-clear" | "arrived" | "failed";
  timer: number;
  invulnerable: number;
  obstacles: CraneObstacle[];
  seed: number;
  /** Emitted this step; the UI consumes them for effects and cards. */
  events: CraneEvent[];
}

export function stageLength(config: MigrationJourneyConfig, stage: number) {
  return config.stages[stage].seconds * FLIGHT_SPEED;
}

/** Deterministic obstacle layout for one stage. */
export function generateStage(
  config: MigrationJourneyConfig,
  stage: number,
  seed: number,
): { obstacles: CraneObstacle[]; seed: number } {
  const spec = config.stages[stage];
  const length = stageLength(config, stage);
  const obstacles: CraneObstacle[] = [];
  let next = seed;
  const roll = () => {
    let value: number;
    [value, next] = nextRandom(next);
    return value;
  };
  const weights: [CraneObstacleKind, number][] = [
    ["power-line", spec.powerLines],
    ["poison-field", spec.poisonFields],
    ["dry-wetland", spec.dryWetlands],
    ["sedge", spec.sedgeFields],
  ];
  const total = weights.reduce((sum, [, w]) => sum + w, 0);
  let x = LEAD_IN;
  let sinceSedge = 0;
  while (x < length - 40) {
    let kind: CraneObstacleKind = "sedge";
    // Guarantee a feeding ground at least every ~140 units of flight.
    if (sinceSedge < 140) {
      let pick = roll() * total;
      for (const [k, w] of weights) {
        pick -= w;
        if (pick <= 0) {
          kind = k;
          break;
        }
      }
    }
    const width = kind === "power-line" ? 26 + roll() * 10 : 22 + roll() * 16;
    const height = 12 + roll() * 8;
    const top = 22 + roll() * (60 - height - 22);
    obstacles.push({
      id: obstacles.length + 1,
      kind,
      x,
      width,
      top: kind === "power-line" ? top : GROUND_Y,
      bottom: kind === "power-line" ? top + height : GROUND_Y,
      used: false,
    });
    const gap = 22 + roll() * 26;
    sinceSedge = kind === "sedge" ? 0 : sinceSedge + width + gap;
    x += width + gap;
  }
  return { obstacles, seed: next };
}

export function createFlight(
  config: MigrationJourneyConfig,
  seed: number,
  stage = 0,
  carry?: Pick<CraneState, "flock" | "energy">,
): CraneState {
  const layout = generateStage(config, stage, seed);
  return {
    stage,
    x: 0,
    length: stageLength(config, stage),
    y: 45,
    energy: carry?.energy ?? 100,
    flock: carry?.flock ?? config.flockSize,
    status: "flying",
    timer: 0,
    invulnerable: 0,
    obstacles: layout.obstacles,
    seed: layout.seed,
    events: [],
  };
}

/** Start the next stage, carrying the flock and topping up energy a little. */
export function nextStage(config: MigrationJourneyConfig, state: CraneState) {
  return createFlight(config, state.seed, state.stage + 1, {
    flock: state.flock,
    energy: Math.min(100, state.energy + 20),
  });
}

export function obstacleUnder(state: CraneState) {
  return state.obstacles.find(
    (o) =>
      o.kind !== "power-line" && state.x >= o.x && state.x <= o.x + o.width,
  );
}

/** Advance the simulation. `targetY` is where the player wants the leader. */
export function stepFlight(
  config: MigrationJourneyConfig,
  state: CraneState,
  targetY: number,
  dt: number,
): CraneState {
  const s: CraneState = { ...state, events: [] };
  if (
    s.status === "stage-clear" ||
    s.status === "arrived" ||
    s.status === "failed"
  )
    return s;
  s.invulnerable = Math.max(0, s.invulnerable - dt);
  if (s.status === "feeding") {
    s.timer -= dt;
    if (s.timer <= 0) {
      s.energy = Math.min(100, s.energy + FEED_GAIN);
      s.status = "takeoff";
      s.timer = TAKEOFF_SECONDS;
    }
    return s;
  }
  if (s.status === "takeoff") {
    s.timer -= dt;
    s.y = Math.max(GROUND_Y - 22, s.y - CLIMB_SPEED * 0.6 * dt);
    if (s.timer <= 0) s.status = "flying";
  } else {
    const goal = Math.max(SKY_TOP, Math.min(GROUND_Y, targetY));
    const delta = goal - s.y;
    s.y += Math.sign(delta) * Math.min(Math.abs(delta), CLIMB_SPEED * dt);
  }
  s.x += FLIGHT_SPEED * dt;
  s.energy -= ENERGY_DRAIN * dt;

  const obstacles = s.obstacles.map((o) => ({ ...o }));
  s.obstacles = obstacles;
  const lose = () => {
    s.flock -= 1;
    s.invulnerable = INVULNERABLE_SECONDS;
  };
  for (const o of obstacles) {
    if (s.x < o.x || s.x > o.x + o.width) continue;
    if (o.kind === "power-line") {
      if (s.invulnerable <= 0 && s.y >= o.top - 2 && s.y <= o.bottom + 2) {
        lose();
        s.events.push({ kind: "hit", trigger: "power-line" });
      }
      continue;
    }
    if (o.used || s.status !== "flying" || s.y < GROUND_Y - 1) continue;
    o.used = true;
    if (o.kind === "sedge") {
      s.status = "feeding";
      s.timer = FEED_SECONDS;
      s.y = GROUND_Y;
      s.events.push({ kind: "feed", trigger: "sedge" });
    } else if (o.kind === "poison-field") {
      lose();
      s.events.push({ kind: "poison", trigger: "poison" });
    } else {
      s.events.push({ kind: "dry", trigger: "dry-wetland" });
    }
  }
  if (s.energy <= 0) {
    lose();
    s.energy = EXHAUSTED_ENERGY;
    s.events.push({ kind: "exhausted" });
  }
  if (s.flock < config.minSurvivors) {
    s.status = "failed";
    s.events.push({ kind: "failed" });
  } else if (s.x >= s.length && s.status !== "feeding") {
    const last = s.stage === config.stages.length - 1;
    s.status = last ? "arrived" : "stage-clear";
    s.events.push(
      last ? { kind: "arrived", trigger: "arrival" } : { kind: "stage-clear" },
    );
  }
  return s;
}
