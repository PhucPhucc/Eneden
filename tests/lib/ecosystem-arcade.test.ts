import assert from "node:assert/strict";
import test from "node:test";

import { buildMekongCrocGame } from "@/data/mekong-croc-game";
import { parseEcosystemArcadeConfig } from "@/lib/animal-games";
import {
  applyEcosystemInteraction,
  createEcosystemScore,
  ecosystemMissionComplete,
  fitEcosystemWorld,
  moveEntities,
  movePlayer,
  nearestEntity,
  shouldRelocateAfterInteraction,
  stageForEnergy,
  WORLD_PADDING,
} from "@/lib/ecosystem-arcade";

const config = parseEcosystemArcadeConfig(buildMekongCrocGame().config);

test("growth stages follow configured energy thresholds", () => {
  assert.equal(stageForEnergy(25, config.stageThresholds), 1);
  assert.equal(stageForEnergy(70, config.stageThresholds), 2);
  assert.equal(stageForEnergy(145, config.stageThresholds), 3);
});

test("a narrow canvas contains every edge of the playable world", () => {
  const canvasWidth = 320;
  const canvasHeight = 360;
  const { scale, offsetX, offsetY } = fitEcosystemWorld(
    canvasWidth,
    canvasHeight,
    config.worldWidth,
    config.worldHeight,
  );
  assert.ok(scale > 0);
  assert.ok(offsetX >= 0);
  assert.ok(offsetY >= 0);
  assert.ok(offsetX + config.worldWidth * scale <= canvasWidth);
  assert.ok(offsetY + config.worldHeight * scale <= canvasHeight);
});

test("prey grows the crocodile while repeat hunting reduces balance", () => {
  const prawn = config.species.find((species) => species.id === "prawn")!;
  const first = applyEcosystemInteraction(createEcosystemScore(), prawn, 1);
  const second = applyEcosystemInteraction(first.state, prawn, 1);
  const third = applyEcosystemInteraction(second.state, prawn, 1);
  assert.equal(first.outcome, "caught");
  assert.ok(third.state.energy > first.state.energy);
  assert.ok(third.state.balance < first.state.balance);
  assert.equal(third.state.discoveries.length, 1);
});

test("protected-species observation rewards conservation without energy", () => {
  const fishingCat = config.species.find(
    (species) => species.id === "fishing-cat",
  )!;
  const initial = createEcosystemScore();
  initial.balance = 80;
  const result = applyEcosystemInteraction(initial, fishingCat, 1);
  assert.equal(result.outcome, "observed");
  assert.equal(result.state.energy, initial.energy);
  assert.ok(result.state.conservation > 0);
  assert.ok(result.state.balance > initial.balance);
});

test("only successfully caught prey relocates after an interaction", () => {
  assert.equal(shouldRelocateAfterInteraction("caught"), true);
  assert.equal(shouldRelocateAfterInteraction("observed"), false);
  assert.equal(shouldRelocateAfterInteraction("too-large"), false);
  assert.equal(shouldRelocateAfterInteraction("danger"), false);
});

test("prey caught while growing into an adult does not count toward the adult target", () => {
  const score = createEcosystemScore();
  const prawn = config.species.find((species) => species.id === "prawn")!;
  score.energy = config.stageThresholds[1] - 1;

  const result = applyEcosystemInteraction(score, prawn, 2);

  assert.equal(stageForEnergy(result.state.energy, config.stageThresholds), 3);
  assert.equal(result.state.adultPreyCaught, 0);
  assert.equal(ecosystemMissionComplete(result.state, config), false);
});

test("repeating one prey does not complete the mission with low balance and few discoveries", () => {
  const prawn = config.species.find((species) => species.id === "prawn")!;
  let score = createEcosystemScore();
  score.energy = config.stageThresholds[1];

  for (let caught = 0; caught < 15; caught += 1) {
    score = applyEcosystemInteraction(score, prawn, 3).state;
  }
  assert.equal(score.adultPreyCaught, 15);
  assert.equal(score.balance, 0);
  assert.equal(score.discoveries.length, 1);
  assert.equal(ecosystemMissionComplete(score, config), false);
});

test("mission requires adult prey, discoveries, and balance together", () => {
  const score = createEcosystemScore();
  score.energy = config.stageThresholds[1];
  score.adultPreyCaught = config.adultPreyTarget;
  score.balance = config.minimumBalance;
  score.discoveries = config.species
    .slice(0, config.targetDiscoveries)
    .map((species) => species.id);

  assert.equal(ecosystemMissionComplete(score, config), true);
  assert.equal(
    ecosystemMissionComplete(
      { ...score, adultPreyCaught: config.adultPreyTarget - 1 },
      config,
    ),
    false,
  );
  assert.equal(
    ecosystemMissionComplete(
      { ...score, discoveries: score.discoveries.slice(1) },
      config,
    ),
    false,
  );
  assert.equal(
    ecosystemMissionComplete(
      { ...score, balance: config.minimumBalance - 1 },
      config,
    ),
    false,
  );
});

test("movePlayer normalises input, stays inside the padded world and faces travel", () => {
  const world = { worldWidth: 400, worldHeight: 300 };
  const player = { x: 60, y: 150, angle: 0 };
  movePlayer(player, -3, 0, world, 1);
  assert.equal(player.x, WORLD_PADDING);
  assert.equal(player.y, 150);
  assert.equal(player.angle, Math.atan2(0, -1) + Math.PI / 2);

  const still = { x: 100, y: 100, angle: 1 };
  movePlayer(still, 0, 0, world, 1);
  assert.deepEqual(still, { x: 100, y: 100, angle: 1 });
});

test("moveEntities bounces animals off the padded edge", () => {
  const world = { worldWidth: 400, worldHeight: 300 };
  const entity = {
    id: 0,
    speciesIndex: 0,
    x: 340,
    y: 150,
    vx: 100,
    vy: 0,
    phase: 0,
  };
  moveEntities([entity], world, 0, 0.5);
  assert.equal(entity.vx, -100);
  assert.equal(entity.x, 400 - WORLD_PADDING);
});

test("nearestEntity picks the closest animal within reach", () => {
  const at = (id: number, x: number) => ({
    id,
    speciesIndex: 0,
    x,
    y: 0,
    vx: 0,
    vy: 0,
    phase: 0,
  });
  const player = { x: 0, y: 0, angle: 0 };
  assert.equal(nearestEntity([at(1, 50), at(2, 20)], player, 100)?.id, 2);
  assert.equal(nearestEntity([at(1, 150)], player, 100), undefined);
});
