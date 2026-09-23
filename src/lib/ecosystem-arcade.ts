import type { EcosystemArcadeConfig, EcosystemSpecies } from "@/types/game";

export interface EcosystemScore {
  energy: number;
  balance: number;
  survival: number;
  knowledge: number;
  conservation: number;
  adultPreyCaught: number;
  discoveries: string[];
  encounters: Record<string, number>;
}

export type EcosystemInteraction =
  "caught" | "observed" | "too-large" | "danger";

export interface EcosystemInteractionResult {
  state: EcosystemScore;
  outcome: EcosystemInteraction;
  firstDiscovery: boolean;
}

export function shouldRelocateAfterInteraction(
  outcome: EcosystemInteraction,
): boolean {
  return outcome === "caught";
}

const clamp = (value: number, minimum: number, maximum: number) =>
  Math.min(maximum, Math.max(minimum, value));

export function fitEcosystemWorld(
  canvasWidth: number,
  canvasHeight: number,
  worldWidth: number,
  worldHeight: number,
) {
  const scale = Math.min(canvasWidth / worldWidth, canvasHeight / worldHeight);
  return {
    scale,
    offsetX: (canvasWidth - worldWidth * scale) / 2,
    offsetY: (canvasHeight - worldHeight * scale) / 2,
  };
}

export function stageForEnergy(
  energy: number,
  thresholds: [number, number],
): 1 | 2 | 3 {
  if (energy >= thresholds[1]) return 3;
  if (energy >= thresholds[0]) return 2;
  return 1;
}

export function createEcosystemScore(): EcosystemScore {
  return {
    energy: 25,
    balance: 100,
    survival: 0,
    knowledge: 0,
    conservation: 0,
    adultPreyCaught: 0,
    discoveries: [],
    encounters: {},
  };
}

export function applyEcosystemInteraction(
  current: EcosystemScore,
  species: EcosystemSpecies,
  stage: 1 | 2 | 3,
): EcosystemInteractionResult {
  const encounters = current.encounters[species.id] ?? 0;
  const firstDiscovery = encounters === 0;
  const next: EcosystemScore = {
    ...current,
    discoveries: firstDiscovery
      ? [...current.discoveries, species.id]
      : current.discoveries,
    encounters: {
      ...current.encounters,
      [species.id]: encounters + 1,
    },
  };

  if (species.role === "observe") {
    return {
      outcome: "observed",
      firstDiscovery,
      state: {
        ...next,
        knowledge: next.knowledge + (firstDiscovery ? 20 : 2),
        conservation: next.conservation + (firstDiscovery ? species.points : 1),
        balance: clamp(next.balance + species.balanceImpact, 0, 100),
      },
    };
  }

  if (species.role === "hazard" || species.role === "rival") {
    return {
      outcome: "danger",
      firstDiscovery,
      state: {
        ...next,
        energy: clamp(next.energy - 10, 0, 999),
        knowledge: next.knowledge + (firstDiscovery ? 10 : 0),
        balance: clamp(next.balance + species.balanceImpact, 0, 100),
      },
    };
  }

  if (stage < species.minimumStage) {
    return {
      outcome: "too-large",
      firstDiscovery,
      state: {
        ...next,
        energy: clamp(next.energy - 6, 0, 999),
        knowledge: next.knowledge + (firstDiscovery ? 10 : 0),
        balance: clamp(next.balance - 2, 0, 100),
      },
    };
  }

  const repeatPenalty = Math.max(0, encounters - 1) * 4;
  return {
    outcome: "caught",
    firstDiscovery,
    state: {
      ...next,
      energy: clamp(next.energy + species.energy, 0, 999),
      survival: next.survival + species.points,
      knowledge: next.knowledge + (firstDiscovery ? 15 : 0),
      adultPreyCaught: next.adultPreyCaught + (stage === 3 ? 1 : 0),
      balance: clamp(
        next.balance + species.balanceImpact - repeatPenalty,
        0,
        100,
      ),
    },
  };
}

export function ecosystemMissionComplete(
  score: EcosystemScore,
  config: Pick<
    EcosystemArcadeConfig,
    | "stageThresholds"
    | "adultPreyTarget"
    | "targetDiscoveries"
    | "minimumBalance"
  >,
) {
  return (
    stageForEnergy(score.energy, config.stageThresholds) === 3 &&
    score.adultPreyCaught >= config.adultPreyTarget &&
    score.discoveries.length >= config.targetDiscoveries &&
    score.balance >= config.minimumBalance
  );
}
