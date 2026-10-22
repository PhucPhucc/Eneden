import assert from "node:assert/strict";
import test from "node:test";

import { buildMekongCrocGame } from "../data/mekong-croc-game";
import { buildOtterGuardianGame } from "../data/otter-guardian-game";
import { buildSarusMigrationGame } from "../data/sarus-migration-game";
import type { Animal } from "../types/animal";
import {
  getAnimalGames,
  hasPlayableGames,
  parseEcosystemArcadeConfig,
  parseGames,
  validateGameConfig,
} from "./animal-games";

const migration = () => buildSarusMigrationGame();
const crane: Animal = {
  scientificName: "Antigone antigone",
  redListStatus: "VU",
  heroImage: "",
  galleryImages: [],
  descriptionVi: "",
  descriptionEn: "",
  storyVi: "",
  storyEn: "",
  threats: [],
  facts: [],
  regionSlugs: [],
  regions: [],
  slug: "seu-dau-do",
  nameVi: "Sếu",
  nameEn: "Crane",
};

test("games come only from the games list", () => {
  assert.deepEqual(getAnimalGames(crane), []);
  assert.deepEqual(getAnimalGames({ ...crane, games: null }), []);
  assert.deepEqual(getAnimalGames({ ...crane, games: [] }), []);
  assert.equal(hasPlayableGames(crane), false);
  const selected = getAnimalGames({ ...crane, games: [migration()] });
  assert.equal(selected[0].type, "migration-journey");
});
test("saltwater crocodile only has the arcade when Firestore publishes it", () => {
  const crocodile: Animal = {
    ...crane,
    slug: "ca-sau-hoa-ca",
    nameVi: "Cá sấu hoa cà",
    nameEn: "Saltwater crocodile",
    scientificName: "Crocodylus porosus",
  };
  assert.deepEqual(getAnimalGames(crocodile), []);
  assert.equal(hasPlayableGames(crocodile), false);
  assert.deepEqual(getAnimalGames({ ...crocodile, games: null }), []);
  assert.deepEqual(getAnimalGames({ ...crocodile, games: [] }), []);
  const published = { ...crocodile, games: [buildMekongCrocGame()] };
  assert.equal(getAnimalGames(published)[0].type, "ecosystem-arcade");
  assert.equal(hasPlayableGames(published), true);
});
test("ecosystem arcade validates local assets, educational species and atlas bounds", () => {
  const game = buildMekongCrocGame();
  validateGameConfig(game);
  const config = parseEcosystemArcadeConfig(game.config);
  assert.equal(config.durationSeconds, 210);
  assert.equal(config.species.length, 9);
  assert.ok(config.species.some((species) => species.role === "observe"));
  assert.equal(config.adultPreyTarget, 5);
  assert.throws(() =>
    parseEcosystemArcadeConfig({
      ...game.config,
      playerSpriteIndices: [0, 1, 99],
    }),
  );
  assert.throws(() =>
    parseEcosystemArcadeConfig({
      ...game.config,
      arenaImageUrl: "https://example.com/untrusted.png",
    }),
  );
});
test("game parsing rejects duplicate IDs and strips unknown fields", () => {
  assert.throws(() => parseGames([migration(), migration()]));
  assert.equal(
    "legacy" in parseGames([{ ...migration(), legacy: true }])[0],
    false,
  );
  assert.throws(() => parseGames([{ ...migration(), id: "bad:id" }]));
  assert.equal(
    hasPlayableGames({
      ...crane,
      games: [{ ...migration(), enabled: false }],
    }),
    false,
  );
  assert.equal(
    hasPlayableGames({ ...crane, games: [{ ...migration(), version: 99 }] }),
    false,
  );
});
test("retired mechanics left in Firestore are skipped, not fatal", () => {
  const retired = [
    { ...migration(), id: "sarus-photo-safari", type: "photo-safari" },
    { ...migration(), id: "otter-river-runner", type: "river-runner" },
  ];
  const games = getAnimalGames({ ...crane, games: [...retired, migration()] });
  assert.deepEqual(
    games.map((game) => game.type),
    ["migration-journey"],
  );
  assert.equal(hasPlayableGames({ ...crane, games: retired }), false);
  assert.throws(() => parseGames([{ ...migration(), type: "unknown" }]));
});
test("published adventure games validate and are playable", () => {
  for (const game of [buildSarusMigrationGame(), buildOtterGuardianGame()]) {
    validateGameConfig(game);
    assert.equal(hasPlayableGames({ ...crane, games: [game] }), true);
  }
});
