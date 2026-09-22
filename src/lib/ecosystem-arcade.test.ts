import assert from "node:assert/strict";
import test from "node:test";

import { buildMekongCrocGame } from "../data/mekong-croc-game";
import { parseEcosystemArcadeConfig } from "./animal-games";
import {
  applyEcosystemInteraction,
  createEcosystemScore,
  ecosystemMissionComplete,
  shouldRelocateAfterInteraction,
  stageForEnergy,
} from "./ecosystem-arcade";

const config = parseEcosystemArcadeConfig(buildMekongCrocGame().config);

test("growth stages follow configured energy thresholds", () => {
  assert.equal(stageForEnergy(25, config.stageThresholds), 1);
  assert.equal(stageForEnergy(70, config.stageThresholds), 2);
  assert.equal(stageForEnergy(145, config.stageThresholds), 3);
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
  assert.equal(
    ecosystemMissionComplete(
      result.state,
      config.stageThresholds,
      config.adultPreyTarget,
    ),
    false,
  );
});

test("mission completes after an adult catches five more prey", () => {
  const prawn = config.species.find((species) => species.id === "prawn")!;
  let score = createEcosystemScore();
  score.energy = config.stageThresholds[1];

  for (let caught = 0; caught < config.adultPreyTarget - 1; caught += 1) {
    score = applyEcosystemInteraction(score, prawn, 3).state;
  }

  assert.equal(
    ecosystemMissionComplete(
      score,
      config.stageThresholds,
      config.adultPreyTarget,
    ),
    false,
  );

  score = applyEcosystemInteraction(score, prawn, 3).state;
  assert.equal(score.adultPreyCaught, 5);
  assert.equal(
    ecosystemMissionComplete(
      score,
      config.stageThresholds,
      config.adultPreyTarget,
    ),
    true,
  );
});
