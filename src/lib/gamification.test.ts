import assert from "node:assert/strict";
import test from "node:test";

import { ACHIEVEMENTS } from "@/data/gamification";
import {
  buildAnimalStampId,
  buildGameId,
  createEmptyTrackedActions,
  deriveAchievementProgress,
  deriveUnlockedAchievementIds,
  EMPTY_TRACKED_ACTIONS,
  getPersonalityStampId,
  mergeUserProgress,
  normalizeUserProgress,
} from "@/lib/gamification";

const getAchievementDefinition = (id: string) => {
  const definition = ACHIEVEMENTS.find((achievement) => achievement.id === id);

  assert.ok(definition);

  return definition;
};

test("new Firestore animal slugs earn progress without a bundled catalog", () => {
  const normalized = normalizeUserProgress({
    stamps: ["quiz_new-species-2026"],
  });
  assert.deepEqual(normalized.stamps, ["quiz_new-species-2026"]);
  assert.deepEqual(normalized.trackedActions.completedGameIds, [
    "quiz_new-species-2026",
  ]);
  assert.ok(normalized.achievements.includes("first_lesson"));
});

test("achievement Vietnamese copy uses proper diacritics", () => {
  assert.deepEqual(getAchievementDefinition("first_lesson"), {
    id: "first_lesson",
    metric: "completed_games",
    target: 1,
    rarity: "common",
    category: "learning",
    titleVi: "Bài Học Đầu Tiên",
    titleEn: "First Lesson",
    descriptionVi: "Hoàn thành trò chơi động vật đầu tiên.",
    descriptionEn: "Complete your first animal game.",
  });

  assert.equal(
    getAchievementDefinition("stamp_collector").titleVi,
    "Nhà Sưu Tầm Tem",
  );
});

test("normalizeUserProgress safely upgrades old persisted passport state", () => {
  const normalized = normalizeUserProgress({
    stamps: [
      "share_ca-cat",
      "",
      "quiz_seu-dau-do",
      "personality_quiz",
      "share_ca-cat",
    ],
    discountCodes: ["SAVE10", "", "SAVE10"],
  });

  assert.deepEqual(normalized.stamps, [
    "personality_quiz",
    "quiz_seu-dau-do",
    "share_ca-cat",
  ]);
  assert.deepEqual(normalized.discountCodes, ["SAVE10"]);
  assert.deepEqual(normalized.trackedActions, {
    completedGameIds: ["quiz_seu-dau-do"],
    exploredAnimalSlugs: ["seu-dau-do"],
    exploredRegionSlugs: [],
    visitedParkSlugs: [],
    sharedAnimalSlugs: ["ca-cat"],
    sponsoredAnimalSlugs: [],
    completedPersonalityQuiz: true,
    syncedPassport: false,
  });
  assert.deepEqual(normalized.achievements, [
    "first_deep_observation",
    "first_lesson",
    "first_signal_boost",
    "spirit_animal",
  ]);
});

test("normalizeUserProgress canonicalizes legacy tarot_done into personality quiz progress", () => {
  const normalized = normalizeUserProgress({
    stamps: ["tarot_done"],
  });

  assert.deepEqual(normalized.stamps, ["personality_quiz"]);
  assert.deepEqual(normalized.trackedActions, {
    completedGameIds: [],
    exploredAnimalSlugs: [],
    exploredRegionSlugs: [],
    visitedParkSlugs: [],
    sharedAnimalSlugs: [],
    sponsoredAnimalSlugs: [],
    completedPersonalityQuiz: true,
    syncedPassport: false,
  });
  assert.deepEqual(normalized.achievements, ["spirit_animal"]);
});

test("normalizeUserProgress canonicalizes legacy underscore animal stamps into canonical progress", () => {
  const normalized = normalizeUserProgress({
    stamps: ["quiz_seu_dau_do"],
  });

  assert.deepEqual(normalized.stamps, ["quiz_seu-dau-do"]);
  assert.deepEqual(normalized.trackedActions, {
    completedGameIds: ["quiz_seu-dau-do"],
    exploredAnimalSlugs: ["seu-dau-do"],
    exploredRegionSlugs: [],
    visitedParkSlugs: [],
    sharedAnimalSlugs: [],
    sponsoredAnimalSlugs: [],
    completedPersonalityQuiz: false,
    syncedPassport: false,
  });
  assert.deepEqual(normalized.achievements, [
    "first_deep_observation",
    "first_lesson",
  ]);
});

test("normalizeUserProgress keeps unknown prefixed legacy stamps inert", () => {
  const normalized = normalizeUserProgress({
    stamps: [
      "quiz_special_event_2026",
      "matching_event_badge_1",
      "share_campaign_2026",
    ],
  });

  assert.deepEqual(normalized.stamps, [
    "matching_event_badge_1",
    "quiz_special_event_2026",
    "share_campaign_2026",
  ]);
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
  assert.deepEqual(normalized.achievements, []);
});

test("normalizeUserProgress keeps unknown stamps out of stamp collector progress", () => {
  const normalized = normalizeUserProgress({
    stamps: [
      "event_badge_alpha",
      "event_badge_beta",
      "quiz_special_event_2026",
      "matching_event_badge_1",
      "share_campaign_2026",
    ],
  });

  assert.deepEqual(normalized.stamps, [
    "event_badge_alpha",
    "event_badge_beta",
    "matching_event_badge_1",
    "quiz_special_event_2026",
    "share_campaign_2026",
  ]);
  assert.equal(normalized.achievements.includes("stamp_collector"), false);
  assert.deepEqual(normalized.achievements, []);
});

test("normalizeUserProgress canonicalizes legacy underscore share stamps for known animals", () => {
  const normalized = normalizeUserProgress({
    stamps: ["share_ca_cat"],
  });

  assert.deepEqual(normalized.stamps, ["share_ca-cat"]);
  assert.deepEqual(normalized.trackedActions, {
    completedGameIds: [],
    exploredAnimalSlugs: [],
    exploredRegionSlugs: [],
    visitedParkSlugs: [],
    sharedAnimalSlugs: ["ca-cat"],
    sponsoredAnimalSlugs: [],
    completedPersonalityQuiz: false,
    syncedPassport: false,
  });
  assert.deepEqual(normalized.achievements, ["first_signal_boost"]);
});

test("normalizeUserProgress canonicalizes explicit legacy tracked actions", () => {
  const normalized = normalizeUserProgress({
    discountCodes: ["KEEP10"],
    trackedActions: {
      completedGameIds: [
        "quiz_seu_dau_do",
        "matching_giang_sen",
        " custom_remote_id ",
        "",
      ],
      exploredAnimalSlugs: ["seu_dau_do", "seu-dau-do", " "],
      exploredRegionSlugs: [],
      visitedParkSlugs: ["tram_chim", "tram-chim"],
      sharedAnimalSlugs: ["ca_cat", "ca-cat"],
      sponsoredAnimalSlugs: [],
      completedPersonalityQuiz: false,
      syncedPassport: false,
    },
  });

  assert.deepEqual(normalized.discountCodes, ["KEEP10"]);
  assert.deepEqual(normalized.trackedActions, {
    completedGameIds: [
      "custom_remote_id",
      "matching_giang-sen",
      "quiz_seu-dau-do",
    ],
    exploredAnimalSlugs: ["seu-dau-do"],
    exploredRegionSlugs: [],
    visitedParkSlugs: ["tram-chim"],
    sharedAnimalSlugs: ["ca-cat"],
    sponsoredAnimalSlugs: [],
    completedPersonalityQuiz: false,
    syncedPassport: false,
  });
});

test("normalizeUserProgress keeps unknown prefixed tracked game ids unchanged", () => {
  const normalized = normalizeUserProgress({
    trackedActions: {
      ...createEmptyTrackedActions(),
      completedGameIds: [
        "quiz_special_event_2026",
        "matching_event_badge_1",
        " quiz_seu_dau_do ",
      ],
    },
  });

  assert.deepEqual(normalized.trackedActions.completedGameIds, [
    "matching_event_badge_1",
    "quiz_seu-dau-do",
    "quiz_special_event_2026",
  ]);
  assert.deepEqual(normalized.trackedActions.exploredAnimalSlugs, []);
  assert.deepEqual(normalized.achievements, ["first_lesson"]);
});

test("normalizeUserProgress preserves unknown animal tracked actions without achievement progress", () => {
  const normalized = normalizeUserProgress({
    trackedActions: {
      ...createEmptyTrackedActions(),
      exploredAnimalSlugs: ["mystery_slug_1"],
      sharedAnimalSlugs: ["campaign_bonus_2026"],
      sponsoredAnimalSlugs: ["unknown_sponsor_slug"],
    },
  });

  assert.deepEqual(normalized.trackedActions.exploredAnimalSlugs, [
    "mystery_slug_1",
  ]);
  assert.deepEqual(normalized.trackedActions.sharedAnimalSlugs, [
    "campaign_bonus_2026",
  ]);
  assert.deepEqual(normalized.trackedActions.sponsoredAnimalSlugs, [
    "unknown_sponsor_slug",
  ]);
  assert.deepEqual(normalized.achievements, []);
});

test("normalizeUserProgress merges inferred legacy stamp actions with explicit tracked actions", () => {
  const normalized = normalizeUserProgress({
    stamps: [
      "quiz_seu-dau-do",
      "share_ca-cat",
      "personality_quiz",
      "unknown_badge",
    ],
    trackedActions: {
      completedGameIds: ["matching_lu-ot"],
      exploredAnimalSlugs: ["lu-ot"],
      exploredRegionSlugs: [],
      visitedParkSlugs: [],
      sharedAnimalSlugs: ["giang-sen"],
      sponsoredAnimalSlugs: ["ca-cat"],
      completedPersonalityQuiz: false,
      syncedPassport: true,
    },
  });

  assert.deepEqual(normalized.stamps, [
    "personality_quiz",
    "quiz_seu-dau-do",
    "share_ca-cat",
    "unknown_badge",
  ]);
  assert.deepEqual(normalized.trackedActions, {
    completedGameIds: ["matching_lu-ot", "quiz_seu-dau-do"],
    exploredAnimalSlugs: ["lu-ot", "seu-dau-do"],
    exploredRegionSlugs: [],
    visitedParkSlugs: [],
    sharedAnimalSlugs: ["ca-cat", "giang-sen"],
    sponsoredAnimalSlugs: ["ca-cat"],
    completedPersonalityQuiz: true,
    syncedPassport: true,
  });
  assert.deepEqual(normalized.achievements, [
    "first_deep_observation",
    "first_lesson",
    "first_signal_boost",
    "first_sponsor_record",
    "passport_synced",
    "spirit_animal",
  ]);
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
    achievements: ["first_lesson"],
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
    achievements: ["passport_synced"],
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
  assert.deepEqual(merged.achievements, [
    "community_signal",
    "delta_cartographer",
    "field_scholar",
    "first_deep_observation",
    "first_lesson",
    "first_signal_boost",
    "first_sponsor_record",
    "partner_park_visitor",
    "passport_synced",
    "spirit_animal",
  ]);
});

test("mergeUserProgress deduplicates legacy underscore stamp progress with canonical stamp progress", () => {
  const merged = mergeUserProgress(
    normalizeUserProgress({
      stamps: ["quiz_seu_dau_do"],
    }),
    normalizeUserProgress({
      stamps: ["quiz_seu-dau-do"],
      trackedActions: {
        ...createEmptyTrackedActions(),
        completedGameIds: ["quiz_seu-dau-do"],
        exploredAnimalSlugs: ["seu-dau-do"],
      },
    }),
  );

  assert.deepEqual(merged.stamps, ["quiz_seu-dau-do"]);
  assert.deepEqual(merged.trackedActions.completedGameIds, ["quiz_seu-dau-do"]);
  assert.deepEqual(merged.trackedActions.exploredAnimalSlugs, ["seu-dau-do"]);
  assert.deepEqual(merged.achievements, [
    "first_deep_observation",
    "first_lesson",
  ]);
});

test("mergeUserProgress deduplicates legacy underscore tracked actions with canonical tracked actions", () => {
  const merged = mergeUserProgress(
    normalizeUserProgress({
      discountCodes: ["KEEP10"],
      trackedActions: {
        ...createEmptyTrackedActions(),
        completedGameIds: ["quiz_seu_dau_do", "matching_giang_sen"],
        exploredAnimalSlugs: ["seu_dau_do"],
        exploredRegionSlugs: ["dong_thap"],
        visitedParkSlugs: ["tram_chim"],
        sharedAnimalSlugs: ["ca_cat"],
        sponsoredAnimalSlugs: ["giang_sen"],
      },
    }),
    normalizeUserProgress({
      trackedActions: {
        ...createEmptyTrackedActions(),
        completedGameIds: ["quiz_seu-dau-do", "matching_giang-sen"],
        exploredAnimalSlugs: ["seu-dau-do"],
        exploredRegionSlugs: ["dong-thap"],
        visitedParkSlugs: ["tram-chim"],
        sharedAnimalSlugs: ["ca-cat"],
        sponsoredAnimalSlugs: ["giang-sen"],
      },
    }),
  );

  assert.deepEqual(merged.discountCodes, ["KEEP10"]);
  assert.deepEqual(merged.trackedActions, {
    completedGameIds: ["matching_giang-sen", "quiz_seu-dau-do"],
    exploredAnimalSlugs: ["seu-dau-do"],
    exploredRegionSlugs: ["dong-thap"],
    visitedParkSlugs: ["tram-chim"],
    sharedAnimalSlugs: ["ca-cat"],
    sponsoredAnimalSlugs: ["giang-sen"],
    completedPersonalityQuiz: false,
    syncedPassport: false,
  });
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
    achievementProgress.map((entry) => [entry.definition.id, entry]),
  );

  assert.deepEqual(byId.get("field_scholar"), {
    definition: getAchievementDefinition("field_scholar"),
    current: 3,
    target: 3,
    unlocked: true,
  });
  assert.deepEqual(byId.get("wetland_pathfinder"), {
    definition: getAchievementDefinition("wetland_pathfinder"),
    current: 5,
    target: 5,
    unlocked: true,
  });
  assert.deepEqual(byId.get("delta_cartographer"), {
    definition: getAchievementDefinition("delta_cartographer"),
    current: 3,
    target: 3,
    unlocked: true,
  });
  assert.deepEqual(byId.get("partner_park_visitor"), {
    definition: getAchievementDefinition("partner_park_visitor"),
    current: 1,
    target: 1,
    unlocked: true,
  });
  assert.deepEqual(byId.get("passport_synced"), {
    definition: getAchievementDefinition("passport_synced"),
    current: 1,
    target: 1,
    unlocked: true,
  });
  assert.deepEqual(byId.get("stamp_collector"), {
    definition: getAchievementDefinition("stamp_collector"),
    current: 5,
    target: 5,
    unlocked: true,
  });
  assert.deepEqual(deriveUnlockedAchievementIds(progress), [
    "first_lesson",
    "field_scholar",
    "first_deep_observation",
    "wetland_pathfinder",
    "delta_cartographer",
    "partner_park_visitor",
    "first_signal_boost",
    "first_sponsor_record",
    "passport_synced",
    "stamp_collector",
  ]);
});

test("stamp and game ids stay stable for animal progress tracking", () => {
  assert.equal(buildAnimalStampId("quiz", "seu-dau-do"), "quiz_seu-dau-do");
  assert.equal(buildAnimalStampId("matching", "ca-cat"), "matching_ca-cat");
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

test("derived achievements do not duplicate existing achievements", () => {
  const progress = normalizeUserProgress({
    stamps: ["personality_quiz"],
    achievements: ["spirit_animal", "spirit_animal"],
    discountCodes: [],
    trackedActions: {
      ...createEmptyTrackedActions(),
      completedPersonalityQuiz: true,
    },
  });

  assert.equal(
    ACHIEVEMENTS.some((achievement) => achievement.id === "spirit_animal"),
    true,
  );
  assert.deepEqual(progress.achievements, ["spirit_animal"]);
});

test("legacy achievementIds normalize into achievements", () => {
  const normalized = normalizeUserProgress({
    achievementIds: ["passport_synced", "first_lesson", "passport_synced"],
  });

  assert.deepEqual(normalized.achievements, [
    "first_lesson",
    "passport_synced",
  ]);
});
