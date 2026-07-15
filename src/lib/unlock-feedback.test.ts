import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
  getUnlockFeedbackCopy,
  shouldUseMajorUnlockOverlay,
} from "@/lib/unlock-feedback";
import type { UnlockNotification } from "@/types/gamification";

const readSource = (relativePath: string): string =>
  readFileSync(new URL(relativePath, import.meta.url), "utf8");

const rareAchievement: UnlockNotification = {
  type: "achievement",
  id: "field_scholar",
  rarity: "rare",
  titleVi: "Học giả thực địa",
  titleEn: "Field scholar",
  descriptionVi: "Hoàn thành 3 mini game.",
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
    title: "Học giả thực địa",
    description: "Hoàn thành 3 mini game.",
  });
  assert.deepEqual(getUnlockFeedbackCopy(rareAchievement, "en"), {
    title: "Field scholar",
    description: "Complete 3 mini games.",
  });
});

test("unlock feedback stacks multiple notifications and links achievements to Passport", () => {
  const unlockFeedback = readSource(
    "../components/gamification/UnlockFeedback.tsx",
  );
  const passportContent = readSource(
    "../components/features/passport/PassportContent.tsx",
  );

  assert.match(unlockFeedback, /MAX_VISIBLE_UNLOCKS/);
  assert.match(unlockFeedback, /queue\.slice\(0,\s*MAX_VISIBLE_UNLOCKS\)/);
  assert.match(unlockFeedback, /visibleUnlocks\.map/);
  assert.match(unlockFeedback, /href=\{achievementHref\}/);
  assert.match(unlockFeedback, /\/passport#achievements/);
  assert.match(unlockFeedback, /group-hover\/card:max-h/);
  assert.match(unlockFeedback, /group-focus-within\/card:max-h/);
  assert.match(passportContent, /id="achievements"/);
});
