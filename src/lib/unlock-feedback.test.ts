import assert from "node:assert/strict";
import test from "node:test";

import {
  getUnlockFeedbackCopy,
  shouldUseMajorUnlockOverlay,
} from "@/lib/unlock-feedback";
import type { UnlockNotification } from "@/types/gamification";

const rareAchievement: UnlockNotification = {
  type: "achievement",
  id: "field_scholar",
  rarity: "rare",
  titleVi: "Hoc gia thuc dia",
  titleEn: "Field scholar",
  descriptionVi: "Hoan thanh 3 mini game.",
  descriptionEn: "Complete 3 mini games.",
};

test("major unlock overlay is reserved for rare and epic achievements", () => {
  assert.equal(shouldUseMajorUnlockOverlay(rareAchievement), true);
  assert.equal(
    shouldUseMajorUnlockOverlay({ ...rareAchievement, rarity: "epic" }),
    true,
  );
  assert.equal(
    shouldUseMajorUnlockOverlay({ ...rareAchievement, rarity: "common" }),
    false,
  );
  assert.equal(
    shouldUseMajorUnlockOverlay({ ...rareAchievement, type: "stamp" }),
    false,
  );
});

test("unlock feedback copy follows the active locale", () => {
  assert.deepEqual(getUnlockFeedbackCopy(rareAchievement, "vi"), {
    title: "Hoc gia thuc dia",
    description: "Hoan thanh 3 mini game.",
  });
  assert.deepEqual(getUnlockFeedbackCopy(rareAchievement, "en"), {
    title: "Field scholar",
    description: "Complete 3 mini games.",
  });
});
