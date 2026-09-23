import type {
  TypingGameConfig,
  TypingGameWord,
  TypingWordCategory,
} from "@/types/game";

export const VALID_TYPING_CATEGORIES: TypingWordCategory[] = [
  "habitat",
  "food",
  "behavior",
  "threat",
  "misc",
];

export const TYPING_BASE_POINTS = 10;
export const TYPING_PENALTY_POINTS = 15;
export const DEFAULT_TYPING_DURATION = 60;
export const DEFAULT_TARGET_SCORE = 30;

export interface ActiveFallingWord {
  id: string;
  word: string;
  wordEn: string;
  category: TypingWordCategory;
  factVi: string;
  factEn: string;
  isValidForAnimal: boolean;
  sourceUrl?: string;
  xPct: number;
  yPct: number;
  speed: number;
  matched: boolean;
}

export interface ScoreCalculationResult {
  scoreDelta: number;
  newScore: number;
  newCombo: number;
  isCorrect: boolean;
}

/**
 * Normalizes input string for typing comparison:
 * - Lowercases
 * - Decomposes Vietnamese unicode diacritics (NFD)
 * - Replaces đ with d
 * - Strips all non-alphanumeric characters
 * - Trims whitespace
 */
export function normalizeTypingInput(str: string): string {
  if (!str) return "";
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Calculates score delta, combo and new total score.
 */
export function calculateTypingScore(
  currentScore: number,
  currentCombo: number,
  isValidForAnimal: boolean,
): ScoreCalculationResult {
  if (isValidForAnimal) {
    const newCombo = currentCombo + 1;
    const scoreDelta = TYPING_BASE_POINTS * Math.max(1, newCombo);
    return {
      scoreDelta,
      newScore: currentScore + scoreDelta,
      newCombo,
      isCorrect: true,
    };
  }

  // Deduct penalty and reset combo; score can be decremented
  const scoreDelta = -TYPING_PENALTY_POINTS;
  return {
    scoreDelta,
    newScore: Math.max(0, currentScore + scoreDelta),
    newCombo: 0,
    isCorrect: false,
  };
}

/**
 * Finds the first active (unmatched) falling word that matches the normalized input.
 */
export function matchActiveWord(
  input: string,
  fallingWords: ActiveFallingWord[],
  locale: "vi" | "en",
): ActiveFallingWord | null {
  const normalizedInput = normalizeTypingInput(input);
  if (!normalizedInput) return null;

  for (const fw of fallingWords) {
    if (fw.matched) continue;
    const targetWord = locale === "vi" ? fw.word : fw.wordEn;
    if (normalizeTypingInput(targetWord) === normalizedInput) {
      return fw;
    }
  }
  return null;
}

/**
 * Determines whether the run is considered a win.
 */
export function isTypingGameWon(
  score: number,
  targetScore = DEFAULT_TARGET_SCORE,
): boolean {
  return score >= targetScore;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

function parseWordsArray(raw: unknown): unknown[] {
  if (typeof raw === "string") {
    try {
      return parseWordsArray(JSON.parse(raw));
    } catch {
      return [];
    }
  }
  if (Array.isArray(raw)) return raw;
  if (isRecord(raw) && Object.keys(raw).every((k) => /^\d+$/.test(k))) {
    return Object.entries(raw)
      .sort(([a], [b]) => Number(a) - Number(b))
      .map(([, v]) => v);
  }
  return [];
}

/**
 * Parses and strictly validates a TypingGameConfig from Firestore / CMS config.
 */
export function parseTypingGameConfig(value: unknown): TypingGameConfig {
  if (!isRecord(value)) {
    throw new Error("typing: config must be an object");
  }

  const durationSeconds =
    typeof value.durationSeconds === "number" && value.durationSeconds > 0
      ? Math.min(300, Math.floor(value.durationSeconds))
      : DEFAULT_TYPING_DURATION;

  const targetScore =
    typeof value.targetScore === "number" && value.targetScore >= 0
      ? Math.floor(value.targetScore)
      : DEFAULT_TARGET_SCORE;

  const rawWords = parseWordsArray(value.typingWords);
  if (!rawWords.length) {
    throw new Error("typing: typingWords must contain at least one word");
  }

  const typingWords: TypingGameWord[] = rawWords.map((entry, index) => {
    if (!isRecord(entry)) {
      throw new Error(`typing: word at index ${index} must be an object`);
    }
    if (!isNonEmptyString(entry.word)) {
      throw new Error(`typing: word at index ${index} is missing 'word'`);
    }
    if (!isNonEmptyString(entry.wordEn)) {
      throw new Error(`typing: word at index ${index} is missing 'wordEn'`);
    }
    const category =
      isNonEmptyString(entry.category) &&
      VALID_TYPING_CATEGORIES.includes(entry.category as TypingWordCategory)
        ? (entry.category as TypingWordCategory)
        : "misc";

    return {
      id: typeof entry.id === "string" ? entry.id : `word-${index}`,
      word: String(entry.word).trim(),
      wordEn: String(entry.wordEn).trim(),
      category,
      factVi: typeof entry.factVi === "string" ? entry.factVi.trim() : "",
      factEn: typeof entry.factEn === "string" ? entry.factEn.trim() : "",
      isValidForAnimal: Boolean(entry.isValidForAnimal),
      sourceUrl:
        typeof entry.sourceUrl === "string"
          ? entry.sourceUrl.trim()
          : undefined,
    };
  });

  return {
    durationSeconds,
    targetScore,
    typingWords,
  };
}
