import assert from "node:assert/strict";
import test from "node:test";

import {
  hasPlayableGames,
  parseGames,
  validateGameConfig,
} from "@/lib/animal-games";
import { progressKeys } from "@/lib/gamification";
import {
  advanceTypingRun,
  createTypingRun,
  hasWonTypingRun,
  letterPosition,
  normalizeTypingInput,
  parseTypingGameConfig,
  submitTypingWord,
  type TypingRun,
  typingSoundFor,
} from "@/lib/typing-game";
import { useUserStore } from "@/store/userStore";
import type { Animal } from "@/types/animal";
import type { AnimalGame } from "@/types/game";

const raw = {
  durationSeconds: 15,
  targetScore: 10,
  typingWords: [
    {
      id: "fish",
      word: "Cá",
      wordEn: "Fish",
      category: "food",
      isValidForAnimal: true,
      factVi: "Kiến thức VI dùng cho test.",
      factEn: "Synthetic test fact.",
    },
    {
      id: "snow",
      word: "Tuyết",
      wordEn: "Snow",
      category: "habitat",
      isValidForAnimal: false,
      factVi: "Từ gây nhiễu cho test.",
      factEn: "Synthetic distractor.",
    },
  ],
};
const config = parseTypingGameConfig(raw);
test("CMS speed, duration and spawn interval control the round", () => {
  const custom = parseTypingGameConfig({
    ...raw,
    durationSeconds: 30,
    fallSpeed: 10,
    spawnIntervalMs: 500,
  });
  let run = createTypingRun(custom);
  assert.equal(run.remaining, 30000);
  for (let i = 0; i < 5; i++) run = advanceTypingRun(run, custom, 100, () => 0);
  assert.equal(run.words[0].y, 7);
  assert.equal(run.words.length, 2);
  assert.equal(run.remaining, 29500);
  for (const invalid of [
    { fallSpeed: 0 },
    { fallSpeed: 21 },
    { fallSpeed: 1.5 },
    { spawnIntervalMs: 499 },
    { spawnIntervalMs: 10001 },
  ]) {
    assert.throws(() => parseTypingGameConfig({ ...raw, ...invalid }));
  }
  assert.equal(config.fallSpeed, 5);
  assert.equal(config.spawnIntervalMs, 2400);
});
function tick(run: TypingRun, ms: number): TypingRun {
  for (let passed = 0; passed < ms; passed += 50)
    run = advanceTypingRun(run, config, 50, () => 0);
  return run;
}

test("typing normalizes Vietnamese input and requires an exact whole phrase", () => {
  assert.equal(normalizeTypingInput(" ĐẤT   ngập nước! "), "dat ngap nuoc");
  const run = createTypingRun(config);
  assert.equal(submitTypingWord(run, "c", "vi").flights.length, 0);
  assert.equal(submitTypingWord(run, "ca", "vi").flights.length, 1);
  assert.equal(submitTypingWord(run, "FISH", "en").flights.length, 1);
});

test("typing reserves a submitted card and awards points only when letters arrive", () => {
  let run = submitTypingWord(createTypingRun(config), "ca", "vi");
  assert.equal(run.score, 0);
  const y = run.words[0].y;
  run = submitTypingWord(run, "ca", "vi");
  assert.equal(run.flights.length, 1);
  run = tick(run, 200);
  assert.equal(run.words[0].y, y);
  assert.equal(run.score, 0);
  run = tick(run, 600);
  assert.equal(run.score, 10);
  assert.equal(run.correct, 1);
  assert.equal(run.flights.length, 0);
});

test("typing pauses timer, falling cards, and in-flight letters together", () => {
  const run: TypingRun = {
    ...submitTypingWord(createTypingRun(config), "ca", "vi"),
    status: "paused",
  };
  assert.equal(advanceTypingRun(run, config, 100), run);
  assert.equal(submitTypingWord(run, "fish", "en"), run);
});

test("the final submitted word settles after the clock reaches zero, once", () => {
  const run = {
    ...submitTypingWord(createTypingRun(config), "ca", "vi"),
    remaining: 10,
  };
  const waiting = tick(run, 50);
  assert.equal(waiting.status, "playing");
  assert.equal(waiting.remaining, 0);
  const result = tick(waiting, 1000);
  assert.equal(result.status, "finished");
  assert.equal(result.score, 10);
  assert.equal(hasWonTypingRun(result, config), true);
  assert.equal(tick(result, 1000), result);
});

test("practice teaches the same flight without awarding Passport completion", () => {
  let run = createTypingRun(config, true);
  run = tick(run, 20000);
  assert.equal(run.remaining, config.durationSeconds * 1000);
  assert.equal(run.words.length, 1);
  run = tick(submitTypingWord(run, "ca", "vi"), 1000);
  assert.equal(run.status, "finished");
  assert.equal(hasWonTypingRun(run, config), false);
});

test("distractors lose five points with a zero floor; unmatched input is free", () => {
  const initial = createTypingRun(config);
  const run = {
    ...initial,
    score: 3,
    combo: 2,
    words: [{ ...initial.words[0], entry: config.typingWords[1] }],
  };
  const wrong = tick(submitTypingWord(run, "snow", "en"), 1000);
  assert.equal(wrong.score, 0);
  assert.equal(wrong.combo, 0);
  assert.equal(wrong.incorrect, 1);
  const noMatch = submitTypingWord(run, "unknown", "en");
  assert.equal(noMatch.score, run.score);
  assert.equal(noMatch.feedback?.kind, "unmatched");
});

test("missed suitable words reset the streak, while distractors can pass freely", () => {
  const initial = createTypingRun(config);
  const nearEdge = {
    ...initial,
    combo: 3,
    score: 20,
    words: [{ ...initial.words[0], y: 69.99 }],
  };
  const missed = tick(nearEdge, 50);
  assert.equal(missed.missed, 1);
  assert.equal(missed.combo, 0);
  assert.equal(missed.score, 20);
  const ignored = tick(
    {
      ...nearEdge,
      words: [{ ...nearEdge.words[0], entry: config.typingWords[1] }],
    },
    50,
  );
  assert.equal(ignored.missed, 0);
  assert.equal(ignored.combo, 3);
});

test("new rounds discard pending flights and all previous scoring", () => {
  const submitted = submitTypingWord(createTypingRun(config), "ca", "vi");
  const fresh = createTypingRun(config);
  assert.equal(fresh.flights.length, 0);
  assert.equal(fresh.score, 0);
  assert.notEqual(submitted, fresh);
});

test("letters launch in sequence from the companion and reach the target", () => {
  const first = letterPosition(0, 4, 0, 17, 10);
  const last = letterPosition(3, 4, 0, 17, 10);
  assert.equal(first.y, 89);
  assert.equal(first.visible, true);
  assert.equal(last.visible, false);
  const landed = letterPosition(3, 4, 700, 17, 10);
  assert.equal(landed.x, 17);
  assert.equal(landed.y, 15);
  assert.equal(landed.visible, false);
});

test("CMS typing validation rejects ambiguous, unsafe and impossible basic data", () => {
  for (const targetScore of [0, NaN, Infinity, -1, 1.5])
    assert.throws(() => parseTypingGameConfig({ ...raw, targetScore }));
  assert.throws(() => parseTypingGameConfig({ ...raw, durationSeconds: 0.5 }));
  assert.throws(() =>
    parseTypingGameConfig({
      ...raw,
      typingWords: [{ ...raw.typingWords[0], isValidForAnimal: "false" }],
    }),
  );
  assert.throws(() =>
    parseTypingGameConfig({
      ...raw,
      typingWords: [
        { ...raw.typingWords[0], sourceUrl: "javascript:alert(1)" },
      ],
    }),
  );
  assert.throws(() =>
    parseTypingGameConfig({
      ...raw,
      companionImageUrl: "https://example.com/image.png",
    }),
  );
  assert.throws(() =>
    parseTypingGameConfig({
      ...raw,
      typingWords: [
        raw.typingWords[0],
        { ...raw.typingWords[0], id: "other", word: "ca" },
      ],
    }),
  );
  assert.throws(() =>
    parseTypingGameConfig({
      ...raw,
      typingWords: [{ ...raw.typingWords[0], word: "!!!" }],
    }),
  );
  assert.throws(() =>
    parseTypingGameConfig({ ...raw, typingWords: [raw.typingWords[1]] }),
  );
  assert.throws(() =>
    parseTypingGameConfig({
      ...raw,
      typingWords: [{ ...raw.typingWords[0], factEn: "" }],
    }),
  );
  assert.equal(
    parseTypingGameConfig({
      ...raw,
      typingWords: JSON.stringify(raw.typingWords),
    }).typingWords.length,
    2,
  );
});

test("typing follows the catalog registry and Passport's per-game event contract", () => {
  const game: AnimalGame = {
    id: "word-helper",
    type: "typing",
    version: 1,
    enabled: true,
    titleVi: "Test VI",
    titleEn: "Test EN",
    descriptionVi: "Test VI",
    descriptionEn: "Test EN",
    config: raw,
  };
  assert.equal(parseGames([game])[0].type, "typing");
  validateGameConfig(game);
  assert.equal(hasPlayableGames({ games: [game] } as Animal), true);
  assert.equal(
    hasPlayableGames({ games: [{ ...game, enabled: false }] } as Animal),
    false,
  );
  const previous = useUserStore.getState();
  try {
    useUserStore.setState({ events: [], unlockQueue: [] });
    const complete = () =>
      useUserStore
        .getState()
        .completeAnimalGame({ animalSlug: "test-animal", gameId: game.id });
    complete();
    complete();
    assert.equal(
      useUserStore
        .getState()
        .events.filter(
          (event) => event === progressKeys.game("test-animal", game.id),
        ).length,
      1,
    );
  } finally {
    useUserStore.setState(previous, true);
  }
});

test("CMS correct and incorrect sounds accept only Cloudinary HTTPS audio", () => {
  const correct =
    "https://res.cloudinary.com/eneden/video/upload/games/typing/ting.mp3";
  const incorrect =
    "https://res.cloudinary.com/eneden/video/upload/games/typing/bup.wav";
  const custom = parseTypingGameConfig({
    ...raw,
    correctSoundUrl: correct,
    incorrectSoundUrl: incorrect,
  });
  assert.equal(custom.correctSoundUrl, correct);
  assert.equal(custom.incorrectSoundUrl, incorrect);
  const empty = parseTypingGameConfig({
    ...raw,
    correctSoundUrl: "",
    incorrectSoundUrl: null,
  });
  assert.equal(empty.correctSoundUrl, undefined);
  assert.equal(empty.incorrectSoundUrl, undefined);
  for (const invalid of [
    { correctSoundUrl: "https://example.com/ting.mp3" },
    { incorrectSoundUrl: "http://res.cloudinary.com/eneden/bup.mp3" },
    { correctSoundUrl: "not a url" },
  ])
    assert.throws(() => parseTypingGameConfig({ ...raw, ...invalid }));
});

test("only the player's own entries trigger the correct or incorrect sound", () => {
  assert.equal(typingSoundFor(null), null);
  assert.equal(typingSoundFor({ serial: 1, kind: "correct" }), "correct");
  assert.equal(typingSoundFor({ serial: 2, kind: "incorrect" }), "incorrect");
  assert.equal(typingSoundFor({ serial: 3, kind: "unmatched" }), "incorrect");
  assert.equal(typingSoundFor({ serial: 4, kind: "missed" }), null);
  let run = createTypingRun(config);
  run = submitTypingWord(run, "nope", "vi");
  assert.equal(typingSoundFor(run.feedback), "incorrect");
  run = submitTypingWord(run, "ca", "vi");
  run = tick(run, 700);
  assert.equal(typingSoundFor(run.feedback), "correct");
});
