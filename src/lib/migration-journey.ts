import { nextRandom } from "@/lib/seeded-random";
import type { MigrationJourneyConfig, MigrationStop } from "@/types/game";

/** feed: refuel fully but stay exposed; vigilant: spend a day on guard; pass: barely land. */
export type StopBehavior = "feed" | "vigilant" | "pass";
export const STOP_BEHAVIORS: StopBehavior[] = ["feed", "vigilant", "pass"];

export interface JourneyEvent {
  day: number;
  stopId: string;
  behavior: StopBehavior;
  kind: "threat" | "safe" | "exhausted" | "arrived";
  threatId?: string;
  lost: number;
  factId: string;
}

export interface JourneyState {
  stopId: string;
  flock: number;
  energy: number;
  daysLeft: number;
  seed: number;
  surveyed: string[];
  visited: string[];
  log: JourneyEvent[];
  status: "flying" | "arrived" | "failed";
  failure?: "flock" | "time";
}

export const MAX_ENERGY = 100;
const FLIGHT_COST_PER_DAY = 15;
const EXHAUSTION_LOSS = 2;
const behaviorRules: Record<
  StopBehavior,
  { food: number; water: number; risk: number; extraDays: number }
> = {
  feed: { food: 10, water: 5, risk: 1, extraDays: 0 },
  vigilant: { food: 5, water: 5, risk: 0.45, extraDays: 1 },
  pass: { food: 0, water: 0, risk: 0.3, extraDays: 0 },
};

export function createJourney(
  config: MigrationJourneyConfig,
  seed: number,
): JourneyState {
  return {
    stopId: config.startId,
    flock: config.flockSize,
    energy: MAX_ENERGY,
    daysLeft: config.days,
    seed,
    surveyed: [config.startId],
    visited: [config.startId],
    log: [],
    status: "flying",
  };
}

export function findStop(config: MigrationJourneyConfig, stopId: string) {
  return config.stops.find((stop) => stop.id === stopId)!;
}

/** Neighbouring stops and the days each flight takes. Routes are two-way. */
export function availableMoves(
  config: MigrationJourneyConfig,
  state: JourneyState,
): { stop: MigrationStop; days: number }[] {
  if (state.status !== "flying") return [];
  return config.routes.flatMap((route) => {
    const to =
      route.from === state.stopId
        ? route.to
        : route.to === state.stopId
          ? route.from
          : undefined;
    return to ? [{ stop: findStop(config, to), days: route.days }] : [];
  });
}

/** Scouting a neighbour reveals its threats at the cost of one day. */
export function surveyStop(
  config: MigrationJourneyConfig,
  state: JourneyState,
  stopId: string,
): JourneyState {
  if (
    state.surveyed.includes(stopId) ||
    !availableMoves(config, state).some((move) => move.stop.id === stopId)
  )
    return state;
  return settle(config, {
    ...state,
    daysLeft: state.daysLeft - 1,
    surveyed: [...state.surveyed, stopId],
  });
}

export function flyTo(
  config: MigrationJourneyConfig,
  state: JourneyState,
  stopId: string,
  behavior: StopBehavior,
): JourneyState {
  const move = availableMoves(config, state).find((m) => m.stop.id === stopId);
  if (!move) return state;
  const stop = move.stop;
  const day = config.days - state.daysLeft + move.days;
  let { seed, flock } = state;
  let energy = state.energy - move.days * FLIGHT_COST_PER_DAY;
  const events: JourneyEvent[] = [];
  if (energy < 0) {
    // Arriving exhausted costs the weakest birds, whatever the stop offers.
    energy = 0;
    flock = Math.max(0, flock - EXHAUSTION_LOSS);
    events.push({
      day,
      stopId,
      behavior,
      kind: "exhausted",
      lost: Math.min(state.flock, EXHAUSTION_LOSS),
      factId: stop.factId,
    });
  }
  const arrived = stopId === config.goalId;
  const rule = behaviorRules[behavior];
  if (!arrived) {
    for (const threatId of stop.threatIds) {
      const threat = config.threats.find((t) => t.id === threatId)!;
      let roll: number;
      [roll, seed] = nextRandom(seed);
      if (roll >= threat.risk * rule.risk || flock <= 0) continue;
      let size: number;
      [size, seed] = nextRandom(seed);
      const lost = Math.min(flock, 1 + Math.floor(size * threat.loss));
      flock -= lost;
      events.push({
        day,
        stopId,
        behavior,
        kind: "threat",
        threatId,
        lost,
        factId: threat.factId,
      });
    }
    energy = Math.min(
      MAX_ENERGY,
      energy + stop.food * rule.food + stop.water * rule.water,
    );
    if (!events.some((event) => event.kind === "threat"))
      events.push({
        day,
        stopId,
        behavior,
        kind: "safe",
        lost: 0,
        factId: stop.factId,
      });
  } else {
    events.push({
      day,
      stopId,
      behavior,
      kind: "arrived",
      lost: 0,
      factId: stop.factId,
    });
  }
  return settle(config, {
    ...state,
    stopId,
    flock,
    energy,
    seed,
    daysLeft: state.daysLeft - move.days - (arrived ? 0 : rule.extraDays),
    surveyed: state.surveyed.includes(stopId)
      ? state.surveyed
      : [...state.surveyed, stopId],
    visited: [...state.visited, stopId],
    log: [...state.log, ...events],
  });
}

function settle(
  config: MigrationJourneyConfig,
  state: JourneyState,
): JourneyState {
  if (state.flock < config.minSurvivors)
    return { ...state, status: "failed", failure: "flock" };
  if (state.stopId === config.goalId) return { ...state, status: "arrived" };
  if (state.daysLeft <= 0)
    return { ...state, daysLeft: 0, status: "failed", failure: "time" };
  return state;
}

export function journeyReport(
  config: MigrationJourneyConfig,
  state: JourneyState,
) {
  const threats = [
    ...new Set(state.log.flatMap((event) => event.threatId ?? [])),
  ];
  return {
    survivors: state.flock,
    lost: config.flockSize - state.flock,
    daysUsed: config.days - state.daysLeft,
    threats: threats.map((id) => config.threats.find((t) => t.id === id)!),
    factIds: [...new Set(state.log.map((event) => event.factId))],
  };
}
