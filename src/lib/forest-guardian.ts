import { nextRandom } from "@/lib/seeded-random";
import type {
  ForestGuardianConfig,
  GuardianActionId,
  GuardianZone,
} from "@/types/game";

export interface ZoneState {
  id: string;
  habitat: number;
  fireRisk: number;
  pressure: number;
  snares: number;
  otters: number;
  /** A camera trap has confirmed how many otters use the zone. */
  surveyed: boolean;
}

export type ForestEventKind = "action" | "fire" | "snare" | "trade" | "birth";
export interface ForestEvent {
  turn: number;
  zoneId: string;
  kind: ForestEventKind;
  action?: GuardianActionId;
  count: number;
  factId: string;
}

export interface ForestState {
  turn: number;
  pointsLeft: number;
  zones: ZoneState[];
  seed: number;
  log: ForestEvent[];
  status: "playing" | "secured" | "failed";
}

const clamp = (value: number) => Math.max(0, Math.min(100, value));
const MAX_SNARES = 5;
/** Which action's fact explains each kind of seasonal event. */
const eventFact: Record<
  Exclude<ForestEventKind, "action">,
  GuardianActionId
> = {
  fire: "water",
  snare: "patrol",
  trade: "outreach",
  birth: "restore",
};

export function createForest(
  config: ForestGuardianConfig,
  seed: number,
): ForestState {
  return {
    turn: 0,
    pointsLeft: config.actionPoints,
    zones: config.zones.map((zone: GuardianZone) => ({
      id: zone.id,
      habitat: zone.habitat,
      fireRisk: zone.fireRisk,
      pressure: zone.pressure,
      snares: zone.snares,
      otters: zone.otters,
      surveyed: false,
    })),
    seed,
    log: [],
    status: "playing",
  };
}

export function seasonOf(config: ForestGuardianConfig, turn: number) {
  return config.seasons[turn % config.seasons.length];
}

export function actionCost(
  config: ForestGuardianConfig,
  action: GuardianActionId,
) {
  return config.actions.find((a) => a.id === action)!.cost;
}

export function canApply(
  config: ForestGuardianConfig,
  state: ForestState,
  zoneId: string,
  action: GuardianActionId,
) {
  const zone = state.zones.find((z) => z.id === zoneId);
  return (
    state.status === "playing" &&
    !!zone &&
    actionCost(config, action) <= state.pointsLeft &&
    !(action === "camera" && zone.surveyed)
  );
}

export function applyAction(
  config: ForestGuardianConfig,
  state: ForestState,
  zoneId: string,
  action: GuardianActionId,
): ForestState {
  if (!canApply(config, state, zoneId, action)) return state;
  const zones = state.zones.map((zone) => {
    if (zone.id !== zoneId) return zone;
    switch (action) {
      case "patrol":
        return {
          ...zone,
          snares: Math.max(0, zone.snares - 2),
          pressure: clamp(zone.pressure - 5),
        };
      case "water":
        return { ...zone, fireRisk: clamp(zone.fireRisk - 30) };
      case "outreach":
        return { ...zone, pressure: clamp(zone.pressure - 20) };
      case "camera":
        return { ...zone, surveyed: true };
      case "restore":
        return { ...zone, habitat: clamp(zone.habitat + 15) };
    }
  });
  const factId = config.actions.find((a) => a.id === action)!.factId;
  return {
    ...state,
    zones,
    pointsLeft: state.pointsLeft - actionCost(config, action),
    log: [
      ...state.log,
      { turn: state.turn, zoneId, kind: "action", action, count: 1, factId },
    ],
  };
}

/** Resolve the season: fire, new snares, trapping, trade and breeding. */
export function endTurn(
  config: ForestGuardianConfig,
  state: ForestState,
): ForestState {
  if (state.status !== "playing") return state;
  const dry = seasonOf(config, state.turn) === "dry";
  let seed = state.seed;
  const roll = () => {
    let value: number;
    [value, seed] = nextRandom(seed);
    return value;
  };
  const events: ForestEvent[] = [];
  const record = (
    zoneId: string,
    kind: Exclude<ForestEventKind, "action">,
    count: number,
  ) => {
    if (!count) return;
    const factId = config.actions.find((a) => a.id === eventFact[kind])!.factId;
    events.push({ turn: state.turn, zoneId, kind, count, factId });
  };
  const zones = state.zones.map((current) => {
    const zone = { ...current };
    if (dry && roll() < (zone.fireRisk / 100) * 0.6) {
      // Peat fires burn underground; most fuel is spent afterwards.
      const lost = Math.ceil(zone.otters / 2);
      zone.otters -= lost;
      zone.habitat = clamp(zone.habitat - 35);
      zone.fireRisk = 10;
      record(zone.id, "fire", Math.max(lost, 1));
    }
    zone.fireRisk = clamp(zone.fireRisk + (dry ? 12 : -15));
    if (roll() < zone.pressure / 100)
      zone.snares = Math.min(MAX_SNARES, zone.snares + 1);
    let trapped = 0;
    for (let i = 0; i < zone.snares; i++)
      if (zone.otters > trapped && roll() < 0.1) trapped++;
    zone.otters -= trapped;
    record(zone.id, "snare", trapped);
    if (zone.otters > 0 && roll() < zone.pressure / 300) {
      zone.otters -= 1;
      record(zone.id, "trade", 1);
    }
    if (
      zone.habitat >= 55 &&
      zone.snares === 0 &&
      zone.otters >= 2 &&
      zone.otters < Math.floor(zone.habitat / 12) &&
      roll() < 0.6
    ) {
      zone.otters += 1;
      record(zone.id, "birth", 1);
    }
    if (!dry) zone.habitat = clamp(zone.habitat + 3);
    zone.pressure = clamp(zone.pressure + 4);
    return zone;
  });
  const turn = state.turn + 1;
  const next: ForestState = {
    ...state,
    turn,
    pointsLeft: config.actionPoints,
    zones,
    seed,
    log: [...state.log, ...events],
  };
  if (totalOtters(next) === 0) return { ...next, status: "failed" };
  if (turn >= config.turns)
    return {
      ...next,
      status: isForestSecured(config, next) ? "secured" : "failed",
    };
  return next;
}

export function totalOtters(state: ForestState) {
  return state.zones.reduce((sum, zone) => sum + zone.otters, 0);
}

export function averageHabitat(state: ForestState) {
  return (
    state.zones.reduce((sum, zone) => sum + zone.habitat, 0) /
    state.zones.length
  );
}

export function isForestSecured(
  config: ForestGuardianConfig,
  state: ForestState,
) {
  return (
    totalOtters(state) >= config.targetOtters &&
    averageHabitat(state) >= config.targetHabitat
  );
}

export function forestReport(config: ForestGuardianConfig, state: ForestState) {
  const count = (kind: ForestEventKind) =>
    state.log
      .filter((event) => event.kind === kind)
      .reduce((sum, event) => sum + event.count, 0);
  return {
    otters: totalOtters(state),
    startOtters: config.zones.reduce((sum, zone) => sum + zone.otters, 0),
    habitat: Math.round(averageHabitat(state)),
    fires: state.log.filter((event) => event.kind === "fire").length,
    trapped: count("snare"),
    traded: count("trade"),
    births: count("birth"),
    factIds: [...new Set(state.log.map((event) => event.factId))],
  };
}
