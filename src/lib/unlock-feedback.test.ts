import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
  getUnlockFeedbackCopy,
  getUnlockFeedbackStack,
  shouldPauseUnlockFeedback,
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
  const unlockStack = getUnlockFeedbackStack(queue);

  assert.deepEqual(
    unlockStack.map((unlock) => unlock.id),
    ["newest", "middle", "oldest"],
  );
  assert.deepEqual(
    queue.map((unlock) => unlock.id),
    ["oldest", "middle", "newest"],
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
    getUnlockFeedbackStack(queue).map((unlock) => unlock.id),
    ["fourth", "third", "second"],
  );
  assert.deepEqual(
    getUnlockFeedbackStack(queue, 2).map((unlock) => unlock.id),
    ["fourth", "third"],
  );
  assert.deepEqual(getUnlockFeedbackStack(queue, 0), []);
  assert.deepEqual(getUnlockFeedbackStack(queue, -1), []);
});

test("unlock feedback pauses while the pointer is hovering without focus", () => {
  assert.equal(
    shouldPauseUnlockFeedback({
      activeUnlockId: "newest",
      focusedUnlockId: null,
      isHovered: true,
    }),
    true,
  );
});

test("unlock feedback pauses when focus belongs to the active unlock", () => {
  assert.equal(
    shouldPauseUnlockFeedback({
      activeUnlockId: "newest",
      focusedUnlockId: "newest",
      isHovered: false,
    }),
    true,
  );
});

test("unlock feedback remains paused after the pointer leaves while active focus remains", () => {
  assert.equal(
    shouldPauseUnlockFeedback({
      activeUnlockId: "newest",
      focusedUnlockId: "newest",
      isHovered: false,
    }),
    true,
  );
});

test("unlock feedback remains paused after focus leaves while hover remains", () => {
  assert.equal(
    shouldPauseUnlockFeedback({
      activeUnlockId: "newest",
      focusedUnlockId: null,
      isHovered: true,
    }),
    true,
  );
});

test("unlock feedback runs when neither hover nor active focus is present", () => {
  assert.equal(
    shouldPauseUnlockFeedback({
      activeUnlockId: "newest",
      focusedUnlockId: null,
      isHovered: false,
    }),
    false,
  );
});

test("stale focus from an older unlock does not pause the active unlock", () => {
  assert.equal(
    shouldPauseUnlockFeedback({
      activeUnlockId: "newest",
      focusedUnlockId: "older",
      isHovered: false,
    }),
    false,
  );
});

test("hover still pauses the active unlock when focus belongs to an older unlock", () => {
  assert.equal(
    shouldPauseUnlockFeedback({
      activeUnlockId: "newest",
      focusedUnlockId: "older",
      isHovered: true,
    }),
    true,
  );
});

test("unlock feedback renders one active notification above inert queued layers", () => {
  const unlockFeedback = readSource(
    "../components/features/gamification/UnlockFeedback.tsx",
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
  assert.match(
    unlockFeedback,
    /<ol(?=[^>]*aria-hidden="true")(?=[^>]*className="[^"]*\bpointer-events-none\b)[^>]*>/,
  );
  assert.doesNotMatch(unlockFeedback, /visibleUnlocks\.map/);
  assert.match(unlockFeedback, /href=\{achievementHref\}/);
  assert.match(unlockFeedback, /\/passport#achievements/);
  assert.match(unlockFeedback, /group-hover\/card:max-h/);
  assert.match(unlockFeedback, /group-focus-within\/card:max-h/);
  assert.match(passportContent, /id="achievements"/);
});

test("unlock feedback restarts auto-dismiss when the active notification changes", () => {
  const unlockFeedback = readSource(
    "../components/features/gamification/UnlockFeedback.tsx",
  );

  assert.match(unlockFeedback, /const activeUnlockId = activeUnlock\.id/);
  assert.match(unlockFeedback, /dismissUnlock\(activeUnlockId\)/);
  assert.match(
    unlockFeedback,
    /\[activeUnlockId,\s*dismissUnlock,\s*isPaused\]/,
  );
  assert.match(unlockFeedback, /return \(\) => window\.clearTimeout\(timer\)/);
});

test("unlock feedback tracks hover and active focus independently", () => {
  const unlockFeedback = readSource(
    "../components/features/gamification/UnlockFeedback.tsx",
  );

  assert.match(
    unlockFeedback,
    /const \[isHovered, setIsHovered\] = useState\(false\)/,
  );
  assert.match(
    unlockFeedback,
    /const \[focusedUnlockId, setFocusedUnlockId\] = useState<string \| null>\(\s*null,?\s*\)/,
  );
  assert.match(
    unlockFeedback,
    /const isPaused = shouldPauseUnlockFeedback\(\{\s*activeUnlockId,\s*focusedUnlockId,\s*isHovered,\s*\}\)/,
  );
  assert.match(unlockFeedback, /onMouseEnter=\{\(\) => setIsHovered\(true\)\}/);
  assert.match(
    unlockFeedback,
    /onMouseLeave=\{\(\) => setIsHovered\(false\)\}/,
  );
  assert.match(
    unlockFeedback,
    /onFocus=\{\(\) => setFocusedUnlockId\(activeUnlockId\)\}/,
  );
  assert.match(
    unlockFeedback,
    /if \(!event\.currentTarget\.contains\(event\.relatedTarget\)\) \{\s*setFocusedUnlockId\(null\);\s*\}/,
  );
  assert.doesNotMatch(unlockFeedback, /setIsPaused/);
});

test("unlock feedback resets ephemeral state after the queue becomes empty", () => {
  const unlockFeedback = readSource(
    "../components/features/gamification/UnlockFeedback.tsx",
  );
  const panelStart = unlockFeedback.indexOf("function UnlockFeedbackPanel");
  const rootStart = unlockFeedback.indexOf("export function UnlockFeedback");

  assert.notEqual(panelStart, -1);
  assert.notEqual(rootStart, -1);
  assert.ok(panelStart < rootStart);

  const panelSource = unlockFeedback.slice(panelStart, rootStart);
  const rootSource = unlockFeedback.slice(rootStart);
  const emptyGuardIndex = rootSource.indexOf("if (!activeUnlock) return null;");
  const panelMountIndex = rootSource.indexOf("<UnlockFeedbackPanel");

  assert.match(panelSource, /const \[shareUnlock, setShareUnlock\] = useState/);
  assert.match(panelSource, /const \[isHovered, setIsHovered\] = useState/);
  assert.match(
    panelSource,
    /const \[focusedUnlockId, setFocusedUnlockId\] = useState/,
  );
  assert.match(panelSource, /useEffect\(\(\) => \{/);

  assert.match(rootSource, /const queue = useUserStore/);
  assert.match(rootSource, /getUnlockFeedbackStack\(queue\)/);
  assert.ok(emptyGuardIndex >= 0);
  assert.ok(emptyGuardIndex < panelMountIndex);
  assert.match(
    rootSource,
    /<UnlockFeedbackPanel(?=[^>]*activeUnlock=\{activeUnlock\})(?=[^>]*backgroundUnlocks=\{backgroundUnlocks\})[^>]*\/>/,
  );
  assert.doesNotMatch(rootSource, /\b(?:useState|useEffect)\(/);
  assert.doesNotMatch(rootSource, /<UnlockFeedbackPanel[^>]*\bkey=/);
});
