import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const readComponent = (relativePath: string): string =>
  readFileSync(new URL(relativePath, import.meta.url), "utf8");

test("animal games award Passport progress through intent-level game completion", () => {
  const quizGame = readComponent("./QuizGame.tsx");
  const matchingGame = readComponent("./MatchingGame.tsx");

  assert.match(quizGame, /completeAnimalGame\s*=\s*useUserStore/);
  assert.match(
    quizGame,
    /completeAnimalGame\(\{[\s\S]*animalSlug:\s*animal\.slug,[\s\S]*gameType:\s*"quiz"/,
  );
  assert.doesNotMatch(quizGame, /addStamp\s*=\s*useUserStore/);
  assert.doesNotMatch(quizGame, /addStamp\(stampId\)/);

  assert.match(matchingGame, /completeAnimalGame\s*=\s*useUserStore/);
  assert.match(
    matchingGame,
    /completeAnimalGame\(\{[\s\S]*animalSlug:\s*animal\.slug,[\s\S]*gameType:\s*"matching"/,
  );
  assert.doesNotMatch(matchingGame, /addStamp\s*=\s*useUserStore/);
  assert.doesNotMatch(matchingGame, /addStamp\(stampId\)/);
});

test("personality quiz awards Passport progress through the personality action", () => {
  const personalityQuiz = readComponent(
    "../features/quiz/PersonalityQuizContent.tsx",
  );

  assert.match(personalityQuiz, /completePersonalityQuiz\s*=\s*useUserStore/);
  assert.match(personalityQuiz, /completePersonalityQuiz\(\)/);
  assert.doesNotMatch(personalityQuiz, /addStamp\s*=\s*useUserStore/);
  assert.doesNotMatch(personalityQuiz, /addStamp\("tarot_done"\)/);
});
