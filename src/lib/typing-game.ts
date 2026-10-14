import type { Locale } from "@/i18n/config";
import { isOneOf, isRecord, isText } from "@/lib/guards";
import { clamp01, lerp } from "@/lib/math";

export const TYPING_CATEGORIES = [
  "habitat",
  "food",
  "behavior",
  "threat",
  "misc",
] as const;
export type TypingCategory = (typeof TYPING_CATEGORIES)[number];
export interface TypingWord {
  id: string;
  word: string;
  wordEn: string;
  category: TypingCategory;
  isValidForAnimal: boolean;
  factVi: string;
  factEn: string;
  sourceUrl?: string;
}
export interface TypingConfig {
  durationSeconds: number;
  fallSpeed: number;
  spawnIntervalMs: number;
  targetScore: number;
  typingWords: TypingWord[];
  companionImageUrl?: string;
  /** Cloudinary audio played when a suitable word is caught. */
  correctSoundUrl?: string;
  /** Cloudinary audio played for a distractor or an unmatched entry. */
  incorrectSoundUrl?: string;
}

export function normalizeTypingInput(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function text(value: unknown, max: number): string {
  if (!isText(value) || value.trim().length > max)
    throw new Error("typing: missing or oversized text");
  return value.trim();
}
function integer(
  value: unknown,
  fallback: number,
  min: number,
  max: number,
): number {
  if (value === undefined || value === null) return fallback;
  if (
    typeof value !== "number" ||
    !Number.isInteger(value) ||
    value < min ||
    value > max
  )
    throw new Error("typing: invalid duration or target score");
  return value;
}
function httpsUrl(value: unknown, cloudinary = false): string | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  const parsed = new URL(text(value, 2048));
  if (
    parsed.protocol !== "https:" ||
    parsed.username ||
    parsed.password ||
    (cloudinary && parsed.hostname !== "res.cloudinary.com")
  )
    throw new Error("typing: invalid media/source URL");
  return parsed.href;
}

/** Accept legacy CMS JSON/map arrays, but never coerce booleans or bad numbers. */
export function parseTypingGameConfig(value: unknown): TypingConfig {
  if (!isRecord(value)) throw new Error("typing: config must be an object");
  let raw: unknown = value.typingWords;
  if (typeof raw === "string") raw = JSON.parse(raw);
  if (isRecord(raw) && Object.keys(raw).every((key) => /^\d+$/.test(key)))
    raw = Object.entries(raw)
      .sort(([a], [b]) => Number(a) - Number(b))
      .map(([, word]) => word);
  if (!Array.isArray(raw) || raw.length < 1 || raw.length > 100)
    throw new Error("typing: expected 1–100 words");
  const seenVi = new Set<string>();
  const seenEn = new Set<string>();
  const ids = new Set<string>();
  const typingWords = raw.map((entry, index): TypingWord => {
    if (!isRecord(entry) || typeof entry.isValidForAnimal !== "boolean")
      throw new Error("typing: isValidForAnimal must be a boolean");
    const word = text(entry.word, 40);
    const wordEn = text(entry.wordEn, 40);
    const vi = normalizeTypingInput(word);
    const en = normalizeTypingInput(wordEn);
    const id = entry.id == null ? `word-${index}` : text(entry.id, 80);
    if (!vi || !en || seenVi.has(vi) || seenEn.has(en) || ids.has(id))
      throw new Error("typing: empty or ambiguous duplicate words");
    seenVi.add(vi);
    seenEn.add(en);
    ids.add(id);
    const category = entry.category == null ? "misc" : entry.category;
    if (!isOneOf(TYPING_CATEGORIES, category))
      throw new Error("typing: unknown category");
    return {
      id,
      word,
      wordEn,
      category,
      isValidForAnimal: entry.isValidForAnimal,
      factVi: text(entry.factVi, 400),
      factEn: text(entry.factEn, 400),
      sourceUrl: httpsUrl(entry.sourceUrl),
    };
  });
  if (!typingWords.some((word) => word.isValidForAnimal))
    throw new Error("typing: at least one suitable word is required");
  return {
    durationSeconds: integer(value.durationSeconds, 60, 15, 300),
    fallSpeed: integer(value.fallSpeed, 5, 1, 20),
    spawnIntervalMs: integer(value.spawnIntervalMs, 2400, 500, 10000),
    targetScore: integer(value.targetScore, 50, 10, 10000),
    typingWords,
    companionImageUrl: httpsUrl(value.companionImageUrl, true),
    correctSoundUrl: httpsUrl(value.correctSoundUrl, true),
    incorrectSoundUrl: httpsUrl(value.incorrectSoundUrl, true),
  };
}

export type TypingSound = "correct" | "incorrect";

/** A missed word stays silent: only the player's own entries get a sound. */
export function typingSoundFor(
  feedback: TypingRun["feedback"],
): TypingSound | null {
  if (!feedback) return null;
  if (feedback.kind === "correct") return "correct";
  if (feedback.kind === "incorrect" || feedback.kind === "unmatched")
    return "incorrect";
  return null;
}

export interface FallingWord {
  id: number;
  entry: TypingWord;
  lane: number;
  y: number;
  locked: boolean;
}
export interface LetterFlight {
  targetId: number;
  label: string;
  elapsed: number;
  duration: number;
}
export interface TypingRun {
  status: "playing" | "paused" | "finished";
  practice: boolean;
  remaining: number;
  score: number;
  combo: number;
  correct: number;
  incorrect: number;
  missed: number;
  words: FallingWord[];
  flights: LetterFlight[];
  learned: TypingWord[];
  feedback: {
    serial: number;
    kind: "correct" | "incorrect" | "unmatched" | "missed";
    entry?: TypingWord;
  } | null;
  nextId: number;
  spawnIn: number;
}

export function createTypingRun(
  config: TypingConfig,
  practice = false,
): TypingRun {
  const first = config.typingWords.find((word) => word.isValidForAnimal)!;
  return {
    status: "playing",
    practice,
    remaining: config.durationSeconds * 1000,
    score: 0,
    combo: 0,
    correct: 0,
    incorrect: 0,
    missed: 0,
    words: [
      { id: 1, entry: first, lane: 1, y: practice ? 22 : 2, locked: false },
    ],
    flights: [],
    learned: [],
    feedback: null,
    nextId: 2,
    spawnIn: config.spawnIntervalMs,
  };
}

function feedback(
  run: TypingRun,
  kind: NonNullable<TypingRun["feedback"]>["kind"],
  entry?: TypingWord,
) {
  return { serial: (run.feedback?.serial ?? 0) + 1, kind, entry };
}

/** Submission reserves the target immediately; another Enter cannot score it twice. */
export function submitTypingWord(
  run: TypingRun,
  input: string,
  locale: Locale,
): TypingRun {
  if (run.status !== "playing" || run.remaining <= 0) return run;
  const normalized = normalizeTypingInput(input);
  if (!normalized) return run;
  const target = run.words.find(
    (word) =>
      !word.locked &&
      normalizeTypingInput(
        locale === "vi" ? word.entry.word : word.entry.wordEn,
      ) === normalized,
  );
  if (!target) return { ...run, feedback: feedback(run, "unmatched") };
  const label = locale === "vi" ? target.entry.word : target.entry.wordEn;
  return {
    ...run,
    words: run.words.map((word) =>
      word.id === target.id ? { ...word, locked: true } : word,
    ),
    flights: [
      ...run.flights,
      {
        targetId: target.id,
        label,
        elapsed: 0,
        duration: 550 + Array.from(label).length * 35,
      },
    ],
  };
}

/** Time and effects share one clock so pausing freezes every letter and target. */
export function advanceTypingRun(
  run: TypingRun,
  config: TypingConfig,
  elapsed: number,
  random = Math.random,
): TypingRun {
  if (run.status !== "playing" || !Number.isFinite(elapsed) || elapsed <= 0)
    return run;
  const delta = Math.min(elapsed, 100); // backgrounding never jumps the whole round
  const next: TypingRun = {
    ...run,
    words: run.words.map((word) => ({ ...word })),
    flights: run.flights.map((flight) => ({
      ...flight,
      elapsed: flight.elapsed + delta,
    })),
    learned: [...run.learned],
    remaining: run.practice
      ? run.remaining
      : Math.max(0, run.remaining - delta),
    spawnIn: run.spawnIn - delta,
  };
  for (const flight of next.flights) {
    if (flight.elapsed < flight.duration) continue;
    const target = next.words.find((word) => word.id === flight.targetId);
    if (!target) continue;
    const valid = target.entry.isValidForAnimal;
    next.score = Math.max(0, next.score + (valid ? 10 : -5));
    next.combo = valid ? next.combo + 1 : 0;
    next.correct += valid ? 1 : 0;
    next.incorrect += valid ? 0 : 1;
    next.feedback = feedback(
      next,
      valid ? "correct" : "incorrect",
      target.entry,
    );
    if (!next.learned.some((word) => word.id === target.entry.id))
      next.learned.push(target.entry);
    next.words = next.words.filter((word) => word.id !== target.id);
    if (run.practice) next.status = "finished";
  }
  next.flights = next.flights.filter(
    (flight) => flight.elapsed < flight.duration,
  );
  if (!run.practice && run.remaining > 0) {
    const speed = config.fallSpeed;
    for (const word of next.words) {
      if (word.locked) continue;
      word.y += (speed * delta) / 1000;
      if (word.y >= 70 && word.entry.isValidForAnimal) {
        next.missed += 1;
        next.combo = 0;
        next.feedback = feedback(next, "missed", word.entry);
      }
    }
    next.words = next.words.filter((word) => word.y < 70 || word.locked);
    if (next.spawnIn <= 0 && next.remaining > 2000 && next.words.length < 3) {
      const available = config.typingWords.filter(
        (entry) => !next.words.some((word) => word.entry.id === entry.id),
      );
      // Prefer a suitable word when none are visible; the run stays teachable.
      const pool = next.words.some((word) => word.entry.isValidForAnimal)
        ? available
        : available.filter((word) => word.isValidForAnimal);
      const candidates = pool.length ? pool : available;
      const entry =
        candidates[
          Math.min(
            candidates.length - 1,
            Math.floor(Math.max(0, random()) * candidates.length),
          )
        ];
      const lane = [0, 1, 2].find(
        (value) => !next.words.some((word) => word.lane === value),
      );
      if (entry && lane !== undefined)
        next.words.push({
          id: next.nextId++,
          entry,
          lane,
          y: 2,
          locked: false,
        });
      next.spawnIn = config.spawnIntervalMs;
    }
  }
  if (next.remaining <= 0 && next.flights.length === 0)
    next.status = "finished";
  return next;
}

export function hasWonTypingRun(run: TypingRun, config: TypingConfig): boolean {
  return (
    !run.practice &&
    run.status === "finished" &&
    run.score >= config.targetScore
  );
}

export function letterPosition(
  index: number,
  count: number,
  elapsed: number,
  x: number,
  y: number,
) {
  const progress = clamp01((elapsed - index * 35) / 550);
  const eased = 1 - Math.pow(1 - progress, 3);
  return {
    x: lerp(50, x, eased),
    y: lerp(89, y + 5, eased),
    offset: (index - (count - 1) / 2) * 7 * (1 - eased),
    visible: elapsed >= index * 35 && progress < 1,
  };
}
