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
import { buildGameId, normalizeUserProgress } from "./gamification";

const migration = () => buildSarusMigrationGame();
const legacy: Animal = {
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
  miniGame: {
    type: "quiz",
    config: {
      questions: [
        {
          questionVi: "Câu hỏi",
          questionEn: "Question",
          options: [
            { textVi: "Có", textEn: "Yes", correct: true },
            { textVi: "Không", textEn: "No", correct: false },
          ],
        },
      ],
    },
  },
};

test("legacy adapter preserves IDs; explicit empty games does not invent a quiz", () => {
  assert.equal(getAnimalGames(legacy)[0].legacy, true);
  assert.equal(hasPlayableGames(legacy), true);
  assert.deepEqual(getAnimalGames({ ...legacy, games: [] }), []);
  assert.deepEqual(
    getAnimalGames({ ...legacy, miniGame: { type: "quiz", config: {} } }),
    [],
  );
  assert.equal(getAnimalGames({ ...legacy, games: null })[0].legacy, true);
  const selected = getAnimalGames({ ...legacy, games: [migration()] });
  assert.equal(selected[0].type, "migration-journey");
  assert.equal(selected[0].legacy, undefined);
});
test("saltwater crocodile only has the arcade when Firestore publishes it", () => {
  const crocodile: Animal = {
    ...legacy,
    slug: "ca-sau-hoa-ca",
    nameVi: "Cá sấu hoa cà",
    nameEn: "Saltwater crocodile",
    scientificName: "Crocodylus porosus",
    miniGame: { type: "quiz", config: {} },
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
test("game parsing rejects duplicate IDs and strips untrusted legacy flags", () => {
  assert.throws(() => parseGames([migration(), migration()]));
  assert.equal(
    parseGames([{ ...migration(), legacy: true }])[0].legacy,
    undefined,
  );
  assert.throws(() => parseGames([{ ...migration(), id: "bad:id" }]));
  assert.equal(
    hasPlayableGames({
      ...legacy,
      games: [{ ...migration(), enabled: false }],
    }),
    false,
  );
  assert.equal(
    hasPlayableGames({ ...legacy, games: [{ ...migration(), version: 99 }] }),
    false,
  );
});
test("retired mechanics left in Firestore are skipped, not fatal", () => {
  const retired = [
    { ...migration(), id: "sarus-photo-safari", type: "photo-safari" },
    { ...migration(), id: "otter-river-runner", type: "river-runner" },
  ];
  const games = getAnimalGames({ ...legacy, games: [...retired, migration()] });
  assert.deepEqual(
    games.map((game) => game.type),
    ["migration-journey"],
  );
  assert.equal(hasPlayableGames({ ...legacy, games: retired }), false);
  assert.throws(() => parseGames([{ ...migration(), type: "unknown" }]));
});
test("published adventure games validate and are playable", () => {
  for (const game of [buildSarusMigrationGame(), buildOtterGuardianGame()]) {
    validateGameConfig(game);
    assert.equal(hasPlayableGames({ ...legacy, games: [game] }), true);
  }
});
test("multiple same-type games count individually; replay and sync deduplicate them", () => {
  const first = buildGameId(
    "migration-journey",
    "seu-dau-do",
    "sarus-migration",
  );
  const second = buildGameId("migration-journey", "seu-dau-do", "other-route");
  assert.notEqual(first, second);
  assert.equal(buildGameId("quiz", "seu-dau-do"), "quiz_seu-dau-do");
  const state = normalizeUserProgress({
    trackedActions: { completedGameIds: [first, second, first] },
  });
  assert.equal(state.trackedActions.completedGameIds.length, 2);
  assert.ok(state.achievements.includes("first_lesson"));
  assert.deepEqual(normalizeUserProgress(state), state);
});

test("reserved legacy entry preserves quiz access and Passport identity alongside new games", () => {
  const old = getAnimalGames(legacy)[0];
  const animal = {
    ...legacy,
    games: [
      {
        ...old,
        titleVi: "Quiz",
        titleEn: "Quiz",
        descriptionVi: "Quiz",
        descriptionEn: "Quiz",
      },
      migration(),
    ],
  };
  const games = getAnimalGames(animal);
  assert.equal(games.length, 2);
  assert.equal(games[0].legacy, true);
  assert.deepEqual(games[0].config, legacy.miniGame?.config);
  assert.equal(games[1].legacy, undefined);
});
