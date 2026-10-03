import assert from "node:assert/strict";
import test from "node:test";

import type { KnowledgeQuestion } from "../types/game";
import { scoreKnowledgeCheck } from "./game-knowledge-check";

const question = (correct: number): KnowledgeQuestion => ({
  questionVi: "?",
  questionEn: "?",
  factRevealVi: "!",
  factRevealEn: "!",
  options: [0, 1, 2].map((i) => ({
    textVi: String(i),
    textEn: String(i),
    correct: i === correct,
  })),
});

test("knowledge check counts answered and correct questions", () => {
  const questions = [question(0), question(2)];
  assert.deepEqual(scoreKnowledgeCheck(questions, [0]), {
    answered: 1,
    correct: 1,
    total: 2,
    finished: false,
  });
  assert.deepEqual(scoreKnowledgeCheck(questions, [1, 2]), {
    answered: 2,
    correct: 1,
    total: 2,
    finished: true,
  });
  assert.equal(scoreKnowledgeCheck(questions, [9, 2]).answered, 1);
});
