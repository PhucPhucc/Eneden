import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
  getUnlockFeedbackCopy,
  getUnlockFeedbackStack,
  shouldUseMajorUnlockOverlay,
} from "@/lib/unlock-feedback";
import type { UnlockNotification } from "@/types/gamification";

const readSource = (relativePath: string): string =>
  readFileSync(new URL(relativePath, import.meta.url), "utf8");

const buildUnlock = (id: string): UnlockNotification => ({
  type: "achievement",
  id,
  titleVi: id,
  titleEn: id,
  descriptionVi: id,
  descriptionEn: id,
});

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

test("unlock feedback stack selects notifications from newest to oldest", () => {
  const queue = [
    buildUnlock("oldest"),
    buildUnlock("middle"),
    buildUnlock("newest"),
  ];

  assert.deepEqual(
    getUnlockFeedbackStack(queue).map((unlock) => unlock.id),
    ["newest", "middle", "oldest"],
  );
});

test("unlock feedback stack keeps only the configured visible layers", () => {
  const queue = [
    buildUnlock("first"),
    buildUnlock("second"),
    buildUnlock("third"),
    buildUnlock("fourth"),
  ];

  assert.deepEqual(
    getUnlockFeedbackStack(queue, 2).map((unlock) => unlock.id),
    ["fourth", "third"],
  );
  assert.deepEqual(getUnlockFeedbackStack(queue, 0), []);
});

test("unlock feedback renders one active notification above inert queued layers", () => {
  const unlockFeedback = readSource(
    "../components/gamification/UnlockFeedback.tsx",
  );
  const passportContent = readSource(
    "../components/features/passport/PassportContent.tsx",
  );

  assert.match(unlockFeedback, /getUnlockFeedbackStack\(queue\)/);
  assert.match(unlockFeedback, /const activeUnlock = unlockStack\[0\]/);
  assert.match(
    unlockFeedback,
    /const backgroundUnlocks = unlockStack\.slice\(1\)/,
  );
  assert.match(unlockFeedback, /backgroundUnlocks\.map/);
  assert.match(unlockFeedback, /aria-hidden="true"/);
  assert.match(unlockFeedback, /pointer-events-none/);
  assert.doesNotMatch(unlockFeedback, /visibleUnlocks\.map/);
  assert.match(unlockFeedback, /href=\{achievementHref\}/);
  assert.match(unlockFeedback, /\/passport#achievements/);
  assert.match(unlockFeedback, /group-hover\/card:max-h/);
  assert.match(unlockFeedback, /group-focus-within\/card:max-h/);
  assert.match(passportContent, /id="achievements"/);
});

test("unlock feedback restarts auto-dismiss when the active notification changes", () => {
  const unlockFeedback = readSource(
    "../components/gamification/UnlockFeedback.tsx",
  );

  assert.match(unlockFeedback, /const activeUnlockId = activeUnlock\?\.id/);
  assert.match(unlockFeedback, /dismissUnlock\(activeUnlockId\)/);
  assert.match(
    unlockFeedback,
    /\[activeUnlockId,\s*dismissUnlock,\s*isPaused\]/,
  );
});
