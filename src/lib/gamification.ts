import { ACHIEVEMENTS, getAchievementDefinition } from "@/data/gamification";
import { JOURNAL_TASK_IDS, type JournalTaskId } from "@/lib/animal-journal";
import type {
  CountMetric,
  ProgressEvent,
  StampKind,
  UserProgress,
} from "@/types/gamification";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const isProgressSlug = (value: string): boolean =>
  SLUG_PATTERN.test(value);

const slug = (value: string, label: string): string => {
  if (!isProgressSlug(value)) {
    throw new Error(`Invalid ${label} slug: ${value}`);
  }

  return value;
};

const isJournalTaskId = (value: string): value is JournalTaskId =>
  (JOURNAL_TASK_IDS as readonly string[]).includes(value);

const PERSONALITY_KEY = "quiz:personality";
const ECOSYSTEM_KEY = "ecosystem:tram-chim";
const SYNCED_KEY = "sync:passport";

/** Builders for every progress event. They throw on malformed slugs. */
export const progressKeys = {
  discover: (animal: string, region: string) =>
    `discover:${slug(animal, "animal")}:${slug(region, "region")}`,
  explore: (animal: string) => `explore:${slug(animal, "animal")}`,
  journalTask: (animal: string, task: JournalTaskId) => {
    if (!isJournalTaskId(task))
      throw new Error(`Invalid journal task: ${task}`);
    return `journal-task:${slug(animal, "animal")}:${task}`;
  },
  journal: (animal: string) => `journal:${slug(animal, "animal")}`,
  game: (animal: string, gameId: string) =>
    `game:${slug(animal, "animal")}:${slug(gameId, "game")}`,
  share: (animal: string) => `share:${slug(animal, "animal")}`,
  park: (park: string) => `park:${slug(park, "park")}`,
  region: (region: string) => `region:${slug(region, "region")}`,
  personality: PERSONALITY_KEY,
  ecosystem: ECOSYSTEM_KEY,
  synced: SYNCED_KEY,
  milestone: (achievementId: string) =>
    `milestone:${slug(achievementId, "achievement")}`,
} as const;

/**
 * Builds keys from catalog data without letting a malformed slug throw into
 * the UI: such progress simply cannot be recorded or found.
 */
export const tryProgressKeys = (build: () => string[]): string[] => {
  try {
    return build();
  } catch {
    return [];
  }
};

export const hasProgressEvent = (
  events: ReadonlySet<string> | readonly string[],
  build: () => string,
): boolean => {
  const [key] = tryProgressKeys(() => [build()]);
  if (key === undefined) return false;
  return "has" in events ? events.has(key) : events.includes(key);
};

const isCatalogAchievementId = (id: string): boolean =>
  getAchievementDefinition(id)?.rule.kind === "catalog";

export const parseProgressEvent = (key: string): ProgressEvent | null => {
  if (key === PERSONALITY_KEY) return { kind: "personality" };
  if (key === ECOSYSTEM_KEY) return { kind: "ecosystem" };
  if (key === SYNCED_KEY) return { kind: "synced" };

  const [kind, first, second, ...rest] = key.split(":");

  if (rest.length > 0 || !first || !isProgressSlug(first)) return null;

  if (second !== undefined) {
    if (kind === "journal-task") {
      return isJournalTaskId(second)
        ? { kind, animal: first, task: second }
        : null;
    }
    if (!isProgressSlug(second)) return null;
    if (kind === "discover") return { kind, animal: first, region: second };
    if (kind === "game") return { kind, animal: first, gameId: second };
    return null;
  }

  switch (kind) {
    case "explore":
    case "journal":
    case "share":
      return { kind, animal: first };
    case "park":
      return { kind, park: first };
    case "region":
      return { kind, region: first };
    case "milestone":
      return isCatalogAchievementId(first)
        ? { kind, achievementId: first }
        : null;
    default:
      return null;
  }
};

const compareStrings = (left: string, right: string): number =>
  left < right ? -1 : left > right ? 1 : 0;

const normalizeEvents = (values: readonly unknown[]): string[] => {
  const unique = new Set<string>();

  for (const value of values) {
    if (typeof value === "string" && parseProgressEvent(value)) {
      unique.add(value);
    }
  }

  return [...unique].sort(compareStrings);
};

/**
 * Reads `{ events }` only. Anything else, including every pre-v3 progress
 * shape, normalizes to an empty passport.
 */
export const normalizeUserProgress = (value: unknown): UserProgress => {
  const events =
    typeof value === "object" &&
    value !== null &&
    "events" in value &&
    Array.isArray(value.events)
      ? normalizeEvents(value.events)
      : [];

  return { events };
};

export const mergeUserProgress = (
  left: UserProgress,
  right: UserProgress,
): UserProgress => ({
  events: normalizeEvents([...left.events, ...right.events]),
});

/** The passport stamp an event earns, or null for bookkeeping events. */
export const stampKeyOf = (key: string): string | null => {
  const event = parseProgressEvent(key);

  switch (event?.kind) {
    case "discover":
      return `discover:${event.animal}`;
    case "game":
      return `game:${event.animal}`;
    case "explore":
    case "journal":
    case "share":
    case "park":
    case "region":
    case "personality":
    case "ecosystem":
      return key;
    default:
      return null;
  }
};

export const stampKindOf = (stampKey: string): StampKind | null => {
  const [kind] = stampKey.split(":");

  switch (kind) {
    case "discover":
    case "explore":
    case "journal":
    case "game":
    case "share":
    case "park":
    case "region":
    case "ecosystem":
      return kind;
    case "quiz":
      return "personality";
    default:
      return null;
  }
};

export const getEarnedStampKeys = (events: readonly string[]): Set<string> => {
  const stamps = new Set<string>();

  for (const key of events) {
    const stamp = stampKeyOf(key);
    if (stamp) stamps.add(stamp);
  }

  return stamps;
};

export const getCountMetrics = (
  events: readonly string[],
): Record<CountMetric, number> => {
  const discovered = new Set<string>();
  const metrics: Record<CountMetric, number> = {
    discoveredAnimals: 0,
    exploredAnimals: 0,
    completedJournals: 0,
    playedGames: 0,
    sharedAnimals: 0,
    visitedParks: 0,
    visitedRegions: 0,
    personality: 0,
    ecosystem: 0,
    synced: 0,
  };

  // Events are unique, so counting them counts distinct animals and places.
  for (const key of events) {
    const event = parseProgressEvent(key);

    switch (event?.kind) {
      case "discover":
        discovered.add(event.animal);
        break;
      case "explore":
        metrics.exploredAnimals += 1;
        break;
      case "journal":
        metrics.completedJournals += 1;
        break;
      case "game":
        metrics.playedGames += 1;
        break;
      case "share":
        metrics.sharedAnimals += 1;
        break;
      case "park":
        metrics.visitedParks += 1;
        break;
      case "region":
        metrics.visitedRegions += 1;
        break;
      case "personality":
        metrics.personality = 1;
        break;
      case "ecosystem":
        metrics.ecosystem = 1;
        break;
      case "synced":
        metrics.synced = 1;
        break;
    }
  }

  metrics.discoveredAnimals = discovered.size;

  return metrics;
};

const milestoneIdOf = (key: string): string => key.slice("milestone:".length);

/**
 * Achievements unlocked without the catalog: count rules that are met plus
 * catalog milestones the passport page has already claimed.
 */
export const getUnlockedAchievementIds = (
  events: readonly string[],
): string[] => {
  const metrics = getCountMetrics(events);
  const claimed = new Set(
    events.filter((key) => key.startsWith("milestone:")).map(milestoneIdOf),
  );

  return ACHIEVEMENTS.filter(({ id, rule }) =>
    rule.kind === "count"
      ? metrics[rule.metric] >= rule.target
      : claimed.has(id),
  ).map(({ id }) => id);
};

export interface UnlockDiff {
  stamps: string[];
  achievements: string[];
}

export const diffUnlocks = (
  previous: readonly string[],
  next: readonly string[],
): UnlockDiff => {
  const previousStamps = getEarnedStampKeys(previous);
  const previousAchievements = new Set(getUnlockedAchievementIds(previous));

  return {
    stamps: [...getEarnedStampKeys(next)].filter(
      (stamp) => !previousStamps.has(stamp),
    ),
    achievements: getUnlockedAchievementIds(next).filter(
      (id) => !previousAchievements.has(id),
    ),
  };
};

export const getJournalTasksDone = (
  events: readonly string[],
  animal: string,
): Set<JournalTaskId> => {
  const prefix = `journal-task:${animal}:`;
  const done = new Set<JournalTaskId>();

  for (const key of events) {
    if (!key.startsWith(prefix)) continue;
    const task = key.slice(prefix.length);
    if (isJournalTaskId(task)) done.add(task);
  }

  return done;
};

/**
 * Events to add for a journal update: the finished task (if any) plus the
 * journal stamp once every task the animal supports is done.
 */
export const journalEvents = (
  events: readonly string[],
  animal: string,
  tasks: readonly JournalTaskId[],
  task?: JournalTaskId,
): string[] => {
  const keys = task ? [progressKeys.journalTask(animal, task)] : [];
  const done = getJournalTasksDone([...events, ...keys], animal);

  if (tasks.length > 0 && tasks.every((item) => done.has(item))) {
    keys.push(progressKeys.journal(animal));
  }

  return keys;
};
