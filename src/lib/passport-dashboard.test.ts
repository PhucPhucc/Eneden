import assert from "node:assert/strict";
import test from "node:test";

import { createEmptyTrackedActions } from "@/lib/gamification";
import {
  getPassportAchievementGroups,
  getPassportStats,
  getTrackedActionCount,
  PASSPORT_ACHIEVEMENT_CATEGORIES,
} from "@/lib/passport-dashboard";

test("getTrackedActionCount counts action arrays and completed booleans", () => {
  assert.equal(
    getTrackedActionCount({
      completedGameIds: ["quiz_seu-dau-do", "matching_giang-sen"],
      exploredAnimalSlugs: ["seu-dau-do"],
      exploredRegionSlugs: ["dong-thap", "kien-giang"],
      visitedParkSlugs: ["tram-chim"],
      sharedAnimalSlugs: ["ca-cat"],
      sponsoredAnimalSlugs: ["lu-ot"],
      completedPersonalityQuiz: true,
      syncedPassport: false,
    }),
    9,
  );
});

test("getPassportStats normalizes legacy progress before counting", () => {
  const stats = getPassportStats({
    stamps: ["quiz_seu_dau_do", "quiz_seu-dau-do", "tarot_done"],
    achievements: ["first_lesson", "first_lesson"],
    discountCodes: ["KEEP10"],
    trackedActions: {
      ...createEmptyTrackedActions(),
      exploredRegionSlugs: ["dong_thap", "dong-thap"],
      syncedPassport: true,
    },
  });

  assert.deepEqual(stats, {
    stamps: 2,
    achievements: 4,
    actions: 5,
  });
});

test("getPassportAchievementGroups returns every category in display order", () => {
  const groups = getPassportAchievementGroups({
    stamps: ["quiz_seu-dau-do"],
    achievements: [],
    discountCodes: [],
    trackedActions: createEmptyTrackedActions(),
  });

  assert.deepEqual(Object.keys(groups), PASSPORT_ACHIEVEMENT_CATEGORIES);
  assert.equal(groups.learning.length > 0, true);
  assert.equal(groups.exploration.length > 0, true);
  assert.equal(groups.conservation.length > 0, true);
  assert.equal(groups.community.length > 0, true);
  assert.equal(groups.learning[0]?.definition.category, "learning");
});
