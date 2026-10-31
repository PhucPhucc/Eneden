import { configArray, getAnimalGames } from "@/lib/animal-games";
import { isOneOf, isPositive, isRecord, isText } from "@/lib/guards";
import type {
  Animal,
  AnimalActivity,
  AnimalDietType,
  AnimalFact,
  AnimalMekongSite,
  AnimalProfile,
  AnimalQuickOption,
  AnimalQuickQuestion,
  AnimalRegion,
  AnimalThreatCard,
  AnimalThreatKind,
} from "@/types/animal";

export const ANIMAL_DIET_TYPES: readonly AnimalDietType[] = [
  "carnivore",
  "herbivore",
  "omnivore",
  "piscivore",
  "insectivore",
];

export const ANIMAL_ACTIVITIES: readonly AnimalActivity[] = [
  "diurnal",
  "nocturnal",
  "crepuscular",
  "cathemeral",
];

export const ANIMAL_THREAT_KINDS: readonly AnimalThreatKind[] = [
  "habitat-loss",
  "hunting",
  "pollution",
  "climate",
  "trade",
  "other",
];

/** Trimmed string, or undefined for blanks and non-strings. */
export function optionalText(value: unknown): string | undefined {
  return isText(value) ? value.trim() : undefined;
}

export function oneOf<T extends string>(
  value: unknown,
  allowed: readonly T[],
): T | undefined {
  return isOneOf(allowed, value) ? value : undefined;
}

/** Drops `undefined` keys so Firestore-style records stay minimal. */
export function compact<T extends object>(value: T): T {
  return Object.fromEntries(
    Object.entries(value).filter(([, entry]) => entry !== undefined),
  ) as T;
}

export function parseAnimalProfile(value: unknown): AnimalProfile | undefined {
  if (!isRecord(value)) return undefined;
  const profile = compact<AnimalProfile>({
    lengthCm: isPositive(value.lengthCm) ? value.lengthCm : undefined,
    weightKg: isPositive(value.weightKg) ? value.weightKg : undefined,
    lifespanYears: isPositive(value.lifespanYears)
      ? value.lifespanYears
      : undefined,
    dietType: oneOf(value.dietType, ANIMAL_DIET_TYPES),
    dietVi: optionalText(value.dietVi),
    dietEn: optionalText(value.dietEn),
    activity: oneOf(value.activity, ANIMAL_ACTIVITIES),
    habitatVi: optionalText(value.habitatVi),
    habitatEn: optionalText(value.habitatEn),
  });
  return Object.keys(profile).length ? profile : undefined;
}

export function hasProfileContent(
  profile: AnimalProfile | undefined,
): profile is AnimalProfile {
  return !!profile && Object.keys(compact(profile)).length > 0;
}

export function parseThreatCards(value: unknown): AnimalThreatCard[] {
  return configArray(value)
    .filter(isRecord)
    .filter((card) => isText(card.titleVi) && isText(card.titleEn))
    .map((card) =>
      compact<AnimalThreatCard>({
        kind: oneOf(card.kind, ANIMAL_THREAT_KINDS) ?? "other",
        titleVi: String(card.titleVi).trim(),
        titleEn: String(card.titleEn).trim(),
        descriptionVi: optionalText(card.descriptionVi),
        descriptionEn: optionalText(card.descriptionEn),
        actionVi: optionalText(card.actionVi),
        actionEn: optionalText(card.actionEn),
      }),
    );
}

function parseOption(value: unknown): AnimalQuickOption | null {
  if (!isRecord(value) || !isText(value.textVi) || !isText(value.textEn))
    return null;
  if (typeof value.correct !== "boolean") return null;
  return {
    textVi: value.textVi.trim(),
    textEn: value.textEn.trim(),
    correct: value.correct,
  };
}

/**
 * Same rules as the quiz game: bilingual prompt, 2–4 options, exactly one
 * correct answer. Explanations fall back to the game's `factReveal*` fields.
 */
export function parseQuickQuestion(value: unknown): AnimalQuickQuestion | null {
  if (
    !isRecord(value) ||
    !isText(value.questionVi) ||
    !isText(value.questionEn)
  )
    return null;
  const rawOptions = configArray(value.options);
  if (rawOptions.length < 2 || rawOptions.length > 4) return null;
  const options = rawOptions.map(parseOption);
  if (options.some((option) => option === null)) return null;
  const valid = options as AnimalQuickOption[];
  if (valid.filter((option) => option.correct).length !== 1) return null;
  return compact<AnimalQuickQuestion>({
    questionVi: value.questionVi.trim(),
    questionEn: value.questionEn.trim(),
    options: valid,
    explanationVi:
      optionalText(value.explanationVi) ?? optionalText(value.factRevealVi),
    explanationEn:
      optionalText(value.explanationEn) ?? optionalText(value.factRevealEn),
  });
}

export function parseQuickQuiz(value: unknown): AnimalQuickQuestion[] {
  return configArray(value)
    .map(parseQuickQuestion)
    .filter((question): question is AnimalQuickQuestion => question !== null);
}

/** CMS guard: rejects the save instead of silently dropping a bad question. */
export function validateQuickQuiz(value: unknown): void {
  if (value === undefined || value === null) return;
  const questions = configArray(value);
  questions.forEach((question, index) => {
    if (!parseQuickQuestion(question))
      throw new Error(
        `quickQuiz #${index + 1}: needs bilingual text, 2–4 options and exactly one correct answer`,
      );
  });
}

export const QUICK_QUIZ_LIMIT = 3;

/**
 * Inline quiz questions: the animal's own `quickQuiz` first, otherwise the
 * first questions of its enabled quiz game, so older docs still get a quiz.
 */
export function resolveQuickQuiz(
  animal: Pick<Animal, "quickQuiz" | "games" | "nameVi" | "nameEn">,
  limit = QUICK_QUIZ_LIMIT,
): AnimalQuickQuestion[] {
  if (animal.quickQuiz?.length) return animal.quickQuiz.slice(0, limit);

  let games: ReturnType<typeof getAnimalGames> = [];
  try {
    games = getAnimalGames(animal as Animal);
  } catch {
    return [];
  }
  const quiz = games.find((game) => game.enabled && game.type === "quiz");
  if (!quiz) return [];
  return parseQuickQuiz(quiz.config.questions).slice(0, limit);
}

export function hasFactContent(fact: AnimalFact): boolean {
  return [fact.titleVi, fact.titleEn, fact.contentVi, fact.contentEn].some(
    isText,
  );
}

export type SizeReferenceId = "hand" | "cat" | "child" | "adult" | "boat";

export interface SizeReference {
  id: SizeReferenceId;
  lengthCm: number;
}

/** Everyday yardsticks, smallest first. */
export const SIZE_REFERENCES: readonly SizeReference[] = [
  { id: "hand", lengthCm: 18 },
  { id: "cat", lengthCm: 46 },
  { id: "child", lengthCm: 120 },
  { id: "adult", lengthCm: 165 },
  { id: "boat", lengthCm: 400 },
];

/** The yardstick whose length is closest to the animal on a log scale. */
export function pickSizeReference(lengthCm: number): SizeReference {
  return SIZE_REFERENCES.reduce((best, reference) =>
    Math.abs(Math.log(lengthCm / reference.lengthCm)) <
    Math.abs(Math.log(lengthCm / best.lengthCm))
      ? reference
      : best,
  );
}

export interface SizeComparison {
  ratio: number;
  /** Bar heights in percent; the longer of the two is always 100. */
  animalPercent: number;
  referencePercent: number;
  verdict: "longer" | "shorter" | "similar";
}

export function compareSize(
  lengthCm: number,
  reference: SizeReference,
): SizeComparison {
  const ratio = lengthCm / reference.lengthCm;
  const longest = Math.max(lengthCm, reference.lengthCm);
  return {
    ratio,
    animalPercent: Math.max(4, (lengthCm / longest) * 100),
    referencePercent: Math.max(4, (reference.lengthCm / longest) * 100),
    verdict: ratio >= 1.15 ? "longer" : ratio <= 0.87 ? "shorter" : "similar",
  };
}

export type JournalChapterId =
  | "cover"
  | "profile"
  | "story"
  | "facts"
  | "quiz"
  | "ecology"
  | "threats"
  | "status"
  | "regions"
  | "gallery"
  | "checklist";

export const JOURNAL_TASK_IDS = [
  "story",
  "profile",
  "facts",
  "quiz",
  "threats",
  "sound",
  "gallery",
] as const;

export type JournalTaskId = (typeof JOURNAL_TASK_IDS)[number];

export interface JournalOutline {
  chapters: JournalChapterId[];
  tasks: JournalTaskId[];
  facts: AnimalFact[];
  quiz: AnimalQuickQuestion[];
}

/** Field-guide tables: identification, diet, habitat and breeding rows. */
export function hasFieldGuide(
  animal: Pick<
    Animal,
    "identification" | "dietDetails" | "habitatDetails" | "reproduction"
  >,
): boolean {
  return [
    animal.identification,
    animal.dietDetails,
    animal.habitatDetails,
    animal.reproduction,
  ].some((rows) => !!rows?.length);
}

export function hasProtectionContent(
  protection: Animal["protection"],
): protection is NonNullable<Animal["protection"]> {
  return !!protection && Object.keys(compact(protection)).length > 0;
}

/**
 * Which chapters and checklist tasks this animal's data can support. The
 * profile chapter also holds the field guide, but only the profile numbers
 * earn its task; the research chapters (ecology, status) add no tasks either:
 * Passport validates journal events against JOURNAL_TASK_IDS.
 */
export function describeJournal(animal: Animal): JournalOutline {
  const facts = animal.facts.filter(hasFactContent);
  const quiz = resolveQuickQuiz(animal);
  const hasProfile = hasProfileContent(animal.profile);
  const threatCards = animal.threatCards ?? [];
  const hasThreats = threatCards.length > 0 || animal.threats.length > 0;
  const hasThreatActions = threatCards.some(
    (card) => card.actionVi || card.actionEn,
  );

  const chapters: JournalChapterId[] = ["cover"];
  if (hasProfile || hasFieldGuide(animal)) chapters.push("profile");
  chapters.push("story");
  if (facts.length) chapters.push("facts");
  if (quiz.length) chapters.push("quiz");
  if (animal.ecologicalRoles?.length) chapters.push("ecology");
  if (hasThreats) chapters.push("threats");
  if (hasProtectionContent(animal.protection)) chapters.push("status");
  if (
    animal.regions.length ||
    animal.worldDistribution?.length ||
    animal.mekongDistribution?.length
  )
    chapters.push("regions");
  if (animal.galleryImages.length) chapters.push("gallery");
  chapters.push("checklist");

  const tasks: JournalTaskId[] = ["story"];
  if (hasProfile) tasks.push("profile");
  if (facts.length) tasks.push("facts");
  if (quiz.length) tasks.push("quiz");
  if (hasThreatActions) tasks.push("threats");
  if (animal.soundscapeUrl) tasks.push("sound");
  if (animal.galleryImages.length) tasks.push("gallery");

  return { chapters, tasks, facts, quiz };
}

export function journalProgress(
  tasks: readonly JournalTaskId[],
  done: ReadonlySet<JournalTaskId>,
) {
  const completed = tasks.filter((task) => done.has(task)).length;
  return {
    completed,
    total: tasks.length,
    complete: tasks.length > 0 && completed === tasks.length,
  };
}

/**
 * Chapters a phone leaves out to keep the page short; desktop shows them.
 * Hidden by CSS, so numbering must skip them below `md` (see
 * `chapterNumbers`).
 */
export const PHONE_HIDDEN_CHAPTERS: readonly JournalChapterId[] = ["quiz"];

/** Checklist tasks a phone cannot do because their chapter is hidden. */
export const PHONE_HIDDEN_TASKS: readonly JournalTaskId[] = ["quiz"];

/** The checklist as a phone sees it: the hidden chapters' tasks dropped. */
export function phoneTasks(tasks: readonly JournalTaskId[]): JournalTaskId[] {
  return tasks.filter((task) => !PHONE_HIDDEN_TASKS.includes(task));
}

export interface ChapterNumbers {
  /** Position in the full journal (desktop). */
  index: number;
  /** Position once the phone-hidden chapters are skipped. */
  phoneIndex: number;
}

/** Desktop and phone chapter numbers; both count the cover as 0. */
export function chapterNumbers(
  chapters: readonly JournalChapterId[],
  chapter: JournalChapterId,
): ChapterNumbers {
  const index = chapters.indexOf(chapter);
  const phoneIndex = chapters
    .filter((entry) => !PHONE_HIDDEN_CHAPTERS.includes(entry))
    .indexOf(chapter);
  return { index, phoneIndex };
}

export interface MekongSiteSplit {
  /** Sites filed under the region card they belong to, by region slug. */
  byRegion: ReadonlyMap<string, AnimalMekongSite[]>;
  /** Sites with no region card to live in; shown as a separate list. */
  other: AnimalMekongSite[];
}

/**
 * Files each Mekong site under its region card so the Regions chapter lists
 * a place once: a site whose `regionSlug` has a card goes on that card.
 */
export function splitMekongSites(
  sites: readonly AnimalMekongSite[],
  regions: readonly Pick<AnimalRegion, "slug">[],
): MekongSiteSplit {
  const byRegion = new Map<string, AnimalMekongSite[]>();
  const other: AnimalMekongSite[] = [];
  const slugs = new Set(regions.map((region) => region.slug));
  for (const site of sites) {
    if (site.regionSlug && slugs.has(site.regionSlug)) {
      const list = byRegion.get(site.regionSlug) ?? [];
      list.push(site);
      byRegion.set(site.regionSlug, list);
    } else other.push(site);
  }
  return { byRegion, other };
}

export function journalChapterAnchor(id: JournalChapterId): string {
  return `chapter-${id}`;
}
