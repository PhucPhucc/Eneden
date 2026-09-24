import assert from "node:assert/strict";
import test from "node:test";

import { buildSarusGame } from "../../scripts/content/sarus-game";
import { buildMekongCrocGame } from "../data/mekong-croc-game";
import type { Animal } from "../types/animal";
import {
  getAnimalGames,
  hasPlayableGames,
  parseEcosystemArcadeConfig,
  parseGames,
  parseSafariConfig,
  validateGameConfig,
} from "./animal-games";
import { buildGameId, normalizeUserProgress } from "./gamification";

const safari = () =>
  buildSarusGame(
    "https://res.cloudinary.com/test/map.png",
    "https://res.cloudinary.com/test/sprite.png",
  );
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
  const selected = getAnimalGames({ ...legacy, games: [safari()] });
  assert.equal(selected[0].type, "photo-safari");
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
  assert.throws(() => parseGames([safari(), safari()]));
  assert.equal(
    parseGames([{ ...safari(), legacy: true }])[0].legacy,
    undefined,
  );
  assert.throws(() => parseGames([{ ...safari(), id: "bad:id" }]));
  assert.equal(
    hasPlayableGames({ ...legacy, games: [{ ...safari(), enabled: false }] }),
    false,
  );
  assert.equal(
    hasPlayableGames({ ...legacy, games: [{ ...safari(), version: 99 }] }),
    false,
  );
});
test("safari config validates habitats, IDs, paths, URLs, bilingual facts and thresholds", () => {
  validateGameConfig(safari());
  for (const change of [
    { backgroundUrl: "http://res.cloudinary.com/x" },
    { minRatio: 0.7, maxRatio: 0.55 },
    { birdHeight: NaN },
    { facts: [] },
    { frames: [] },
    { birds: [] },
    {
      birds: [
        {
          id: "bird",
          zoneId: "sedge",
          factId: "tubers",
          path: [
            { x: -100, y: 0 },
            { x: 200, y: 200 },
          ],
        },
      ],
    },
    {
      birds: [
        {
          id: "bird",
          zoneId: "sedge",
          factId: "missing",
          path: [
            { x: 200, y: 200 },
            { x: 300, y: 250 },
          ],
        },
      ],
    },
  ])
    assert.throws(() => parseSafariConfig({ ...safari().config, ...change }));
});
test("multiple same-type games count individually; replay and sync deduplicate them", () => {
  const first = buildGameId("photo-safari", "seu-dau-do", "sarus-photo-safari");
  const second = buildGameId("photo-safari", "seu-dau-do", "other-safari");
  assert.notEqual(first, second);
  assert.equal(buildGameId("quiz", "seu-dau-do"), "quiz_seu-dau-do");
  const state = normalizeUserProgress({
    trackedActions: { completedGameIds: [first, second, first] },
  });
  assert.equal(state.trackedActions.completedGameIds.length, 2);
  assert.ok(state.achievements.includes("first_lesson"));
  assert.deepEqual(normalizeUserProgress(state), state);
});

test("reserved legacy entry preserves quiz access and Passport identity alongside runner", () => {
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
      safari(),
    ],
  };
  const games = getAnimalGames(animal);
  assert.equal(games.length, 2);
  assert.equal(games[0].legacy, true);
  assert.deepEqual(games[0].config, legacy.miniGame?.config);
  assert.equal(games[1].legacy, undefined);
});
