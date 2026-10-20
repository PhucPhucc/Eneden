import assert from "node:assert/strict";
import test from "node:test";

import { validateGameConfig } from "../lib/animal-games";
import { isRecord } from "../lib/guards";
import {
  buildSpeciesGames,
  SPECIES_GAME_SLUGS,
  SPECIES_MATCHING_ID,
  SPECIES_QUIZ_ID,
} from "./species-quiz-games";

const strings = (value: unknown): string[] =>
  typeof value === "string"
    ? [value]
    : Array.isArray(value)
      ? value.flatMap(strings)
      : isRecord(value)
        ? Object.values(value).flatMap(strings)
        : [];

test("species without a playable game each get a quiz and a matching game", () => {
  assert.deepEqual([...SPECIES_GAME_SLUGS].sort(), [
    "bo-nong-chan-xam",
    "co-oc",
    "cong-coc",
    "dieu-lua",
    "doi-ngua-lon",
    "ga-loi-nuoc-an-do",
    "quam-den",
    "rua-hop-lung-den",
    "rua-rang",
    "trich-co",
  ]);
  for (const slug of SPECIES_GAME_SLUGS) {
    const games = buildSpeciesGames(slug);
    assert.deepEqual(
      games.map((game) => [game.id, game.type, game.enabled]),
      [
        [SPECIES_QUIZ_ID, "quiz", true],
        [SPECIES_MATCHING_ID, "matching", true],
      ],
    );
    games.forEach(validateGameConfig);
  }
});

test("every species game has five bilingual questions or pairs", () => {
  for (const slug of SPECIES_GAME_SLUGS) {
    const [quiz, matching] = buildSpeciesGames(slug);
    const questions = quiz.config.questions as {
      options: { correct: boolean }[];
      factRevealVi: string;
      factRevealEn: string;
    }[];
    assert.equal(questions.length, 5, slug);
    for (const question of questions) {
      assert.ok(question.options.length >= 3, slug);
      assert.ok(question.factRevealVi && question.factRevealEn, slug);
    }
    assert.equal((matching.config.pairs as unknown[]).length, 5, slug);
    for (const game of [quiz, matching])
      for (const text of strings(game))
        assert.notEqual(text.trim(), "", `${slug}: empty text`);
  }
});

test("quiz answers are not always in the same position", () => {
  for (const slug of SPECIES_GAME_SLUGS) {
    const questions = buildSpeciesGames(slug)[0].config.questions as {
      options: { correct: boolean }[];
    }[];
    const positions = new Set(
      questions.map((question) =>
        question.options.findIndex((option) => option.correct),
      ),
    );
    assert.ok(positions.size > 1, slug);
  }
});

test("unknown species have no games", () => {
  assert.throws(() => buildSpeciesGames("khong-co"), /No species games/);
});
