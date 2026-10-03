import type { KnowledgeQuestion } from "@/types/game";

export interface KnowledgeResult {
  answered: number;
  correct: number;
  total: number;
  finished: boolean;
}

/** `answers[i]` is the option index chosen for question i; missing means unanswered. */
export function scoreKnowledgeCheck(
  questions: KnowledgeQuestion[],
  answers: (number | undefined)[],
): KnowledgeResult {
  let answered = 0;
  let correct = 0;
  questions.forEach((question, index) => {
    const choice = answers[index];
    if (choice === undefined || !question.options[choice]) return;
    answered++;
    if (question.options[choice].correct) correct++;
  });
  return {
    answered,
    correct,
    total: questions.length,
    finished: answered === questions.length,
  };
}
