import assert from "node:assert/strict";
import test from "node:test";

import { ACHIEVEMENTS } from "@/data/gamification";
import {
  EMPTY_TRACKED_ACTIONS,
  buildAnimalStampId,
  buildGameId,
  createEmptyTrackedActions,
  deriveAchievementProgress,
  deriveUnlockedAchievementIds,
  getPersonalityStampId,
  mergeUserProgress,
  normalizeUserProgress,
} from "@/lib/gamification";

test("normalizeUserProgress safely upgrades old persisted passport state", () => {
  const normalized = normalizeUserProgress({
    stamps: ["share_ca-cat", "", "quiz_seu-dau-do", "share_ca-cat"],
    discountCodes: ["SAVE10", "", "SAVE10"],
  });

  assert.deepEqual(normalized.stamps, ["quiz_seu-dau-do", "share_ca-cat"]);
  assert.deepEqual(normalized.discountCodes, ["SAVE10"]);
  assert.deepEqual(normalized.trackedActions, {
    completedGameIds: [],
    exploredAnimalSlugs: [],
    exploredRegionSlugs: [],
    visitedParkSlugs: [],
    sharedAnimalSlugs: [],
    sponsoredAnimalSlugs: [],
    completedPersonalityQuiz: false,
    syncedPassport: false,
  });
  assert.deepEqual(normalized.achievementIds, []);
});

test("normalizeUserProgress(null) returns fresh tracked-action arrays", () => {
  const first = normalizeUserProgress(null);
  const second = normalizeUserProgress(null);
  const empty = createEmptyTrackedActions();

  assert.notStrictEqual(
    first.trackedActions.completedGameIds,
    second.trackedActions.completedGameIds,
  );

  first.trackedActions.completedGameIds.push("quiz_seu-dau-do");

  assert.deepEqual(second.trackedActions.completedGameIds, []);
  assert.deepEqual(empty, {
    completedGameIds: [],
    exploredAnimalSlugs: [],
    exploredRegionSlugs: [],
    visitedParkSlugs: [],
    sharedAnimalSlugs: [],
    sponsoredAnimalSlugs: [],
    completedPersonalityQuiz: false,
    syncedPassport: false,
  });
  assert.deepEqual(EMPTY_TRACKED_ACTIONS.completedGameIds, []);
});

test("mergeUserProgress unions arrays, ORs booleans, and derives unlocks", () => {
  const local = normalizeUserProgress({
    stamps: ["share_ca-cat", "quiz_seu-dau-do"],
    discountCodes: ["LOCAL10"],
    trackedActions: {
      completedGameIds: [buildGameId("quiz", "seu-dau-do"), "", "quiz_lu-ot"],
      exploredAnimalSlugs: ["seu-dau-do", "lu-ot"],
      exploredRegionSlugs: ["dong-thap"],
      visitedParkSlugs: [],
      sharedAnimalSlugs: ["ca-cat"],
      sponsoredAnimalSlugs: [],
      completedPersonalityQuiz: false,
      syncedPassport: false,
    },
  });
  const remote = normalizeUserProgress({
    stamps: ["explore_giang-sen", "quiz_seu-dau-do"],
    discountCodes: ["REMOTE10"],
    trackedActions: {
      completedGameIds: [
        buildGameId("matching", "giang-sen"),
        buildGameId("quiz", "seu-dau-do"),
      ],
      exploredAnimalSlugs: ["giang-sen", "co-oc"],
      exploredRegionSlugs: ["an-giang", "kien-giang"],
      visitedParkSlugs: ["tram-chim"],
      sharedAnimalSlugs: ["seu-dau-do", "co-oc"],
      sponsoredAnimalSlugs: ["seu-dau-do"],
      completedPersonalityQuiz: true,
      syncedPassport: true,
    },
  });

  const merged = mergeUserProgress(local, remote);

  assert.deepEqual(merged.stamps, [
    "explore_giang-sen",
    "quiz_seu-dau-do",
    "share_ca-cat",
  ]);
  assert.deepEqual(merged.discountCodes, ["LOCAL10", "REMOTE10"]);
  assert.deepEqual(merged.trackedActions.completedGameIds, [
    "matching_giang-sen",
    "quiz_lu-ot",
    "quiz_seu-dau-do",
  ]);
  assert.deepEqual(merged.trackedActions.exploredAnimalSlugs, [
    "co-oc",
    "giang-sen",
    "lu-ot",
    "seu-dau-do",
  ]);
  assert.deepEqual(merged.trackedActions.exploredRegionSlugs, [
    "an-giang",
    "dong-thap",
    "kien-giang",
  ]);
  assert.deepEqual(merged.trackedActions.visitedParkSlugs, ["tram-chim"]);
  assert.deepEqual(merged.trackedActions.sharedAnimalSlugs, [
    "ca-cat",
    "co-oc",
    "seu-dau-do",
  ]);
  assert.deepEqual(merged.trackedActions.sponsoredAnimalSlugs, ["seu-dau-do"]);
  assert.equal(merged.trackedActions.completedPersonalityQuiz, true);
  assert.equal(merged.trackedActions.syncedPassport, true);
  assert.deepEqual(merged.achievementIds, [
    "first_lesson",
    "field_scholar",
    "spirit_animal",
    "first_deep_observation",
    "delta_cartographer",
    "partner_park_visitor",
    "first_signal_boost",
    "community_signal",
    "first_sponsor_record",
    "passport_synced",
  ]);
});

test("deriveAchievementProgress unlocks the passport milestones from actions", () => {
  const progress = normalizeUserProgress({
    stamps: [
      buildAnimalStampId("quiz", "seu-dau-do"),
      buildAnimalStampId("matching", "giang-sen"),
      buildAnimalStampId("explore", "co-oc"),
      buildAnimalStampId("share", "ca-cat"),
      buildAnimalStampId("sponsor", "lu-ot"),
    ],
    trackedActions: {
      completedGameIds: [
        buildGameId("quiz", "seu-dau-do"),
        buildGameId("matching", "giang-sen"),
        buildGameId("quiz", "co-oc"),
      ],
      exploredAnimalSlugs: [
        "seu-dau-do",
        "giang-sen",
        "co-oc",
        "ca-cat",
        "lu-ot",
      ],
      exploredRegionSlugs: ["dong-thap", "an-giang", "kien-giang"],
      visitedParkSlugs: ["tram-chim"],
      sharedAnimalSlugs: ["seu-dau-do"],
      sponsoredAnimalSlugs: [],
      completedPersonalityQuiz: false,
      syncedPassport: true,
    },
  });

  const achievementProgress = deriveAchievementProgress(progress);
  const byId = new Map(
    achievementProgress.map((entry) => [entry.achievementId, entry]),
  );

  assert.deepEqual(byId.get("field_scholar"), {
    achievementId: "field_scholar",
    category: "learning",
    rarity: "rare",
    metric: "completed_games",
    current: 3,
    target: 3,
    unlocked: true,
    featured: false,
  });
  assert.deepEqual(byId.get("wetland_pathfinder"), {
    achievementId: "wetland_pathfinder",
    category: "exploration",
    rarity: "rare",
    metric: "explored_animals",
    current: 5,
    target: 5,
    unlocked: true,
    featured: false,
  });
  assert.deepEqual(byId.get("delta_cartographer"), {
    achievementId: "delta_cartographer",
    category: "exploration",
    rarity: "rare",
    metric: "explored_regions",
    current: 3,
    target: 3,
    unlocked: true,
    featured: false,
  });
  assert.deepEqual(byId.get("partner_park_visitor"), {
    achievementId: "partner_park_visitor",
    category: "exploration",
    rarity: "common",
    metric: "visited_partner_parks",
    current: 1,
    target: 1,
    unlocked: true,
    featured: false,
  });
  assert.deepEqual(byId.get("passport_synced"), {
    achievementId: "passport_synced",
    category: "community",
    rarity: "common",
    metric: "synced_passport",
    current: 1,
    target: 1,
    unlocked: true,
    featured: false,
  });
  assert.deepEqual(byId.get("stamp_collector"), {
    achievementId: "stamp_collector",
    category: "community",
    rarity: "epic",
    metric: "stamps_collected",
    current: 5,
    target: 5,
    unlocked: true,
    featured: true,
  });
  assert.deepEqual(deriveUnlockedAchievementIds(progress), [
    "first_lesson",
    "field_scholar",
    "first_deep_observation",
    "wetland_pathfinder",
    "delta_cartographer",
    "partner_park_visitor",
    "first_signal_boost",
    "passport_synced",
    "stamp_collector",
  ]);
});

test("stamp and game ids stay stable for animal progress tracking", () => {
  assert.equal(buildAnimalStampId("quiz", "seu-dau-do"), "quiz_seu-dau-do");
  assert.equal(
    buildAnimalStampId("matching", "ca-cat"),
    "matching_ca-cat",
  );
  assert.equal(buildGameId("sort", "lu-ot"), "sort_lu-ot");
  assert.equal(getPersonalityStampId(), "personality_quiz");
});

test("id helpers reject blank animal slugs", () => {
  assert.throws(
    () => buildAnimalStampId("quiz", "   "),
    /animalSlug must be a non-empty string/,
  );
  assert.throws(
    () => buildGameId("quiz", "   "),
    /animalSlug must be a non-empty string/,
  );
});

test("does not duplicate derived achievement ids", () => {
  const progress = {
    stamps: ["personality_quiz"],
    achievementIds: ["spirit_animal"],
    discountCodes: [],
    trackedActions: {
      ...createEmptyTrackedActions(),
      completedPersonalityQuiz: true,
    },
  };
  const unlocked = deriveUnlockedAchievementIds(progress);
  const merged = Array.from(new Set([...progress.achievementIds, ...unlocked]));

  assert.equal(
    ACHIEVEMENTS.some((achievement) => achievement.id === "spirit_animal"),
    true,
  );
  assert.deepEqual(merged, ["spirit_animal"]);
});
