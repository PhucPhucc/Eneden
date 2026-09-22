import assert from "node:assert/strict";
import test from "node:test";

import { buildSarusGame } from "../../scripts/content/sarus-game";
import type { Animal } from "../types/animal";
import {
  getAnimalGames,
  hasPlayableGames,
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
