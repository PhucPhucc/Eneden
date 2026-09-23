import assert from "node:assert/strict";
import test from "node:test";

import {
  type ActiveFallingWord,
  calculateTypingScore,
  isTypingGameWon,
  matchActiveWord,
  normalizeTypingInput,
  parseTypingGameConfig,
  TYPING_BASE_POINTS,
  TYPING_PENALTY_POINTS,
} from "./typing-game";

test("normalizeTypingInput removes Vietnamese accents, lowercases and strips punctuation", () => {
  assert.equal(normalizeTypingInput("Ốc Bươu Vàng!"), "oc buou vang");
  assert.equal(normalizeTypingInput("  Đầm Lầy  "), "dam lay");
  assert.equal(normalizeTypingInput("Rừng tràm - Cà Mau"), "rung tram ca mau");
  assert.equal(normalizeTypingInput(""), "");
});

test("calculateTypingScore handles correct words with increasing combo multiplier", () => {
  // First correct word
  const r1 = calculateTypingScore(0, 0, true);
  assert.equal(r1.isCorrect, true);
  assert.equal(r1.newCombo, 1);
  assert.equal(r1.scoreDelta, TYPING_BASE_POINTS);
  assert.equal(r1.newScore, TYPING_BASE_POINTS);

  // Second correct word (combo 1 -> 2)
  const r2 = calculateTypingScore(r1.newScore, r1.newCombo, true);
  assert.equal(r2.newCombo, 2);
  assert.equal(r2.scoreDelta, TYPING_BASE_POINTS * 2);
  assert.equal(r2.newScore, TYPING_BASE_POINTS + TYPING_BASE_POINTS * 2);

  // Third correct word (combo 2 -> 3)
  const r3 = calculateTypingScore(r2.newScore, r2.newCombo, true);
  assert.equal(r3.newCombo, 3);
  assert.equal(r3.scoreDelta, TYPING_BASE_POINTS * 3);
});

test("calculateTypingScore penalizes incorrect traits and resets combo", () => {
  const r = calculateTypingScore(50, 4, false);
  assert.equal(r.isCorrect, false);
  assert.equal(r.newCombo, 0);
  assert.equal(r.scoreDelta, -TYPING_PENALTY_POINTS);
  assert.equal(r.newScore, 50 - TYPING_PENALTY_POINTS);

  // Score does not drop below 0
  const floorZero = calculateTypingScore(5, 1, false);
  assert.equal(floorZero.newScore, 0);
});

test("matchActiveWord matches falling words by active locale and ignores matched words", () => {
  const falling: ActiveFallingWord[] = [
    {
      id: "w1",
      word: "oc buou vang",
      wordEn: "golden apple snail",
      category: "food",
      factVi: "Fact 1",
      factEn: "Fact En 1",
      isValidForAnimal: true,
      xPct: 10,
      yPct: 20,
      speed: 30,
      matched: true, // already matched
    },
    {
      id: "w2",
      word: "dat ngap nuoc",
      wordEn: "wetland",
      category: "habitat",
      factVi: "Fact 2",
      factEn: "Fact En 2",
      isValidForAnimal: true,
      xPct: 30,
      yPct: 40,
      speed: 30,
      matched: false,
    },
  ];

  // Matched word w1 is ignored
  assert.equal(matchActiveWord("oc buou vang", falling, "vi"), null);

  // Active word w2 matches
  const matchVi = matchActiveWord("Đất Ngập Nước", falling, "vi");
  assert.ok(matchVi);
  assert.equal(matchVi.id, "w2");

  // English matching
  const matchEn = matchActiveWord("WETLAND", falling, "en");
  assert.ok(matchEn);
  assert.equal(matchEn.id, "w2");
});

test("parseTypingGameConfig parses valid config and defaults gracefully", () => {
  const valid = {
    durationSeconds: 90,
    targetScore: 40,
    typingWords: [
      {
        word: "ca",
        wordEn: "fish",
        category: "food",
        isValidForAnimal: true,
        factVi: "An ca",
        factEn: "Eats fish",
      },
      {
        word: "tuyet",
        wordEn: "snow",
        category: "habitat",
        isValidForAnimal: false,
      },
    ],
  };

  const parsed = parseTypingGameConfig(valid);
  assert.equal(parsed.durationSeconds, 90);
  assert.equal(parsed.targetScore, 40);
  assert.equal(parsed.typingWords.length, 2);
  assert.equal(parsed.typingWords[0].word, "ca");
  assert.equal(parsed.typingWords[1].isValidForAnimal, false);
});

test("parseTypingGameConfig rejects non-objects or empty typingWords", () => {
  assert.throws(() => parseTypingGameConfig(null));
  assert.throws(() => parseTypingGameConfig({ typingWords: [] }));
});

test("isTypingGameWon checks score against targetScore threshold", () => {
  assert.equal(isTypingGameWon(40, 30), true);
  assert.equal(isTypingGameWon(30, 30), true);
  assert.equal(isTypingGameWon(29, 30), false);
});
