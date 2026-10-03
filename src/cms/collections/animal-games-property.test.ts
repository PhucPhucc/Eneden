import assert from "node:assert/strict";
import test from "node:test";

import { buildMekongCrocGame } from "../../data/mekong-croc-game";
import { buildOtterGuardianGame } from "../../data/otter-guardian-game";
import { buildSarusMigrationGame } from "../../data/sarus-migration-game";
import {
  parseEcosystemArcadeConfig,
  parseForestGuardianConfig,
  parseMigrationJourneyConfig,
} from "../../lib/animal-games";
import { animalGamesProperty } from "./animal-games-property";

test("CMS exposes every field of the published arcade configuration", () => {
  const fields = animalGamesProperty.of.properties;
  assert.ok("ecosystem-arcade" in fields.type.enumValues);
  const config = parseEcosystemArcadeConfig(buildMekongCrocGame().config);
  const configFields = fields.config.properties;
  for (const key of Object.keys(config)) {
    assert.ok(key in configFields, `Missing arcade field: ${key}`);
  }
  const species = configFields.species;
  assert.equal(species.dataType, "array");
  assert.ok("of" in species && species.of && !Array.isArray(species.of));
  assert.ok("properties" in species.of && species.of.properties);
  for (const key of Object.keys(config.species[0])) {
    assert.ok(key in species.of.properties, `Missing species field: ${key}`);
  }
});

test("arcade configuration accepts Cloudinary media and preserves deployed local assets", () => {
  const local = buildMekongCrocGame().config;
  assert.doesNotThrow(() => parseEcosystemArcadeConfig(local));
  const remote = {
    ...local,
    arenaImageUrl: "https://res.cloudinary.com/eneden/image/upload/arena.webp",
    atlasImageUrl: "https://res.cloudinary.com/eneden/image/upload/atlas.png",
  };
  assert.doesNotThrow(() => parseEcosystemArcadeConfig(remote));
  assert.throws(() =>
    parseEcosystemArcadeConfig({
      ...remote,
      atlasImageUrl: "https://example.com/atlas.png",
    }),
  );
});

test("CMS exposes every field of the adventure game configurations", () => {
  const fields = animalGamesProperty.of.properties;
  assert.ok("migration-journey" in fields.type.enumValues);
  assert.ok("forest-guardian" in fields.type.enumValues);
  assert.ok(!("photo-safari" in fields.type.enumValues));
  const configFields = fields.config.properties;
  for (const config of [
    parseMigrationJourneyConfig(buildSarusMigrationGame().config),
    parseForestGuardianConfig(buildOtterGuardianGame().config),
  ])
    for (const key of Object.keys(config))
      assert.ok(key in configFields, `Missing adventure field: ${key}`);
});
