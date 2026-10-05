import { clamp } from "@/lib/math";
import { hashNoise } from "@/lib/seeded-random";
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

/* -------------------------------------------------------------------------- */
/* World simulation (positions in world units, mutated in place per frame)   */
/* -------------------------------------------------------------------------- */

export interface ArcadeEntity {
  id: number;
  speciesIndex: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
}

export interface ArcadePlayer {
  x: number;
  y: number;
  angle: number;
}

export const WORLD_PADDING = 54;
const PLAYER_SPEED = 235;

type World = Pick<EcosystemArcadeConfig, "worldWidth" | "worldHeight">;

/** Deterministic starting layout; prey appear twice so there is enough to eat. */
export function buildEntities(config: EcosystemArcadeConfig): ArcadeEntity[] {
  const speciesIndices = config.species.flatMap((species, index) =>
    species.role === "prey" ? [index, index] : [index],
  );
  return speciesIndices.map((speciesIndex, id) => {
    const angle = hashNoise(id + 19) * Math.PI * 2;
    const speed = 22 + hashNoise(id + 47) * 24;
    return {
      id,
      speciesIndex,
      x: WORLD_PADDING + hashNoise(id + 7) * (config.worldWidth - 108),
      y: WORLD_PADDING + hashNoise(id + 31) * (config.worldHeight - 108),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      phase: hashNoise(id + 71) * Math.PI * 2,
    };
  });
}

/** Moves the player along the (unnormalised) input direction and faces it. */
export function movePlayer(
  player: ArcadePlayer,
  inputX: number,
  inputY: number,
  world: World,
  delta: number,
) {
  const length = Math.hypot(inputX, inputY);
  if (length === 0) return;
  const dx = inputX / length;
  const dy = inputY / length;
  player.x = clamp(
    player.x + dx * PLAYER_SPEED * delta,
    WORLD_PADDING,
    world.worldWidth - WORLD_PADDING,
  );
  player.y = clamp(
    player.y + dy * PLAYER_SPEED * delta,
    WORLD_PADDING,
    world.worldHeight - WORLD_PADDING,
  );
  player.angle = Math.atan2(dy, dx) + Math.PI / 2;
}

/** Drifts every animal with a gentle bob, bouncing off the padded edges. */
export function moveEntities(
  entities: ArcadeEntity[],
  world: World,
  time: number,
  delta: number,
) {
  const maxX = world.worldWidth - WORLD_PADDING;
  const maxY = world.worldHeight - WORLD_PADDING;
  for (const entity of entities) {
    entity.x += entity.vx * delta;
    entity.y +=
      entity.vy * delta + Math.sin(time / 750 + entity.phase) * 5 * delta;
    if (entity.x < WORLD_PADDING || entity.x > maxX) {
      entity.vx *= -1;
      entity.x = clamp(entity.x, WORLD_PADDING, maxX);
    }
    if (entity.y < WORLD_PADDING || entity.y > maxY) {
      entity.vy *= -1;
      entity.y = clamp(entity.y, WORLD_PADDING, maxY);
    }
  }
}

/** Closest animal within `reach` of the player, if any. */
export function nearestEntity(
  entities: readonly ArcadeEntity[],
  player: ArcadePlayer,
  reach: number,
): ArcadeEntity | undefined {
  return entities
    .map((entity) => ({
      entity,
      distance: Math.hypot(entity.x - player.x, entity.y - player.y),
    }))
    .filter((entry) => entry.distance < reach)
    .sort((a, b) => a.distance - b.distance)[0]?.entity;
}
