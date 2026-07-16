# Unlock Notification Layer Queue Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Show the newest unlock notification immediately as the only active card, with at most two older notifications peeking behind it as inert visual layers.

**Architecture:** Preserve the chronological `unlockQueue` in Zustand. Add a pure selector in `src/lib/unlock-feedback.ts` that derives a newest-first, three-item presentation stack, then render its first item as the only active toast and the remaining items as non-interactive layer shells. Key the auto-dismiss effect by the active notification ID so a covered notification receives a fresh eight-second timer when it becomes active again.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript strict, Zustand, Motion for React, Tailwind CSS v4, Node test runner.

---

## File Structure

- `src/lib/unlock-feedback.ts`: Own the pure queue-to-presentation-stack selector and its default layer limit.
- `src/lib/unlock-feedback.test.ts`: Prove newest-first selection, bounded layers, component wiring, timer identity, accessibility, and Passport linking.
- `src/components/gamification/UnlockFeedback.tsx`: Render one active notification, inert background layer shells, and restart auto-dismiss when active identity changes.

No store, type, translation, persistence, or share-modal file changes are required.

### Task 1: Derive a bounded newest-first presentation stack

**Files:**

- Modify: `src/lib/unlock-feedback.test.ts`
- Modify: `src/lib/unlock-feedback.ts`

- [ ] **Step 1: Write failing selector tests**

Add `getUnlockFeedbackStack` to the existing import and define this fixture factory after `rareAchievement`:

```typescript
const buildUnlock = (id: string): UnlockNotification => ({
  type: "achievement",
  id,
  titleVi: id,
  titleEn: id,
  descriptionVi: id,
  descriptionEn: id,
});
```

Add these tests before the source-wiring regression test:

```typescript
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
```

- [ ] **Step 2: Run the focused test and verify it fails**

Run:

```powershell
node --import tsx --test src/lib/unlock-feedback.test.ts
```

Expected: FAIL because `@/lib/unlock-feedback` does not export `getUnlockFeedbackStack`.

- [ ] **Step 3: Write the minimal selector**

Add below `UnlockFeedbackCopy` in `src/lib/unlock-feedback.ts`:

```typescript
export const MAX_UNLOCK_FEEDBACK_LAYERS = 3;

export const getUnlockFeedbackStack = (
  queue: readonly UnlockNotification[],
  maxLayers = MAX_UNLOCK_FEEDBACK_LAYERS,
): UnlockNotification[] => {
  if (maxLayers <= 0) {
    return [];
  }

  return queue.slice(-maxLayers).reverse();
};
```

- [ ] **Step 4: Run the focused test and verify it passes**

Run:

```powershell
node --import tsx --test src/lib/unlock-feedback.test.ts
```

Expected: all selector and existing copy/rarity tests PASS.

- [ ] **Step 5: Commit the selector and tests**

```powershell
git add -- src/lib/unlock-feedback.ts src/lib/unlock-feedback.test.ts
git commit -m "Prioritize fresh unlock feedback without changing stored history" -m "Constraint: Keep Zustand unlocks chronological." -m "Rejected: Convert the persisted queue to LIFO | Presentation priority does not require a domain-state change." -m "Confidence: high" -m "Scope-risk: narrow" -m "Tested: node --import tsx --test src/lib/unlock-feedback.test.ts" -m "Not-tested: Layered component rendering is implemented in the next task."
```

### Task 2: Render one active toast above inert background layers

**Files:**

- Modify: `src/lib/unlock-feedback.test.ts`
- Modify: `src/components/gamification/UnlockFeedback.tsx`

- [ ] **Step 1: Replace the old stacking regression with desired wiring tests**

Replace `unlock feedback stacks multiple notifications and links achievements to Passport` with:

```typescript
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
```

- [ ] **Step 2: Run the focused test and verify it fails**

Run:

```powershell
node --import tsx --test src/lib/unlock-feedback.test.ts
```

Expected: FAIL because the component still slices from the front and maps multiple complete toasts.

- [ ] **Step 3: Import the selector and define static layer classes**

Change the helper import to:

```typescript
import {
  getUnlockFeedbackCopy,
  getUnlockFeedbackStack,
  shouldUseMajorUnlockOverlay,
} from "@/lib/unlock-feedback";
```

Delete `MAX_VISIBLE_UNLOCKS` and `layerOffsetClasses`. Add:

```typescript
const backgroundLayerClasses = [
  "z-20 -translate-y-2 scale-[0.97]",
  "z-10 -translate-y-4 scale-[0.94]",
] as const;
```

- [ ] **Step 4: Make `UnlockToast` represent only the active card**

Remove `index` from `UnlockToastProps`, the component parameters, and the call site. Delete the `layerClass` calculation. Replace the root motion class with:

```typescript
className={`group/card relative z-30 overflow-hidden rounded-2xl border shadow-2xl ring-1 ring-white/5 backdrop-blur-xl transition-all duration-300 hover:translate-x-0 hover:border-primary/30 focus-within:translate-x-0 focus-within:border-primary/40 ${cardTone}`}
```

Remove the unused `exit` prop. Keep the existing content, Passport link, share action, close action, and entrance animation unchanged.

- [ ] **Step 5: Select the active notification and reset its timer by ID**

Replace the old visible-list derivation with:

```typescript
const unlockStack = getUnlockFeedbackStack(queue);
const activeUnlock = unlockStack[0];
const backgroundUnlocks = unlockStack.slice(1);
const activeUnlockId = activeUnlock?.id;
```

Replace the timer effect with:

```typescript
useEffect(() => {
  if (!activeUnlockId || isPaused) {
    return;
  }

  const timer = window.setTimeout(
    () => dismissUnlock(activeUnlockId),
    AUTO_DISMISS_MS,
  );

  return () => window.clearTimeout(timer);
}, [activeUnlockId, dismissUnlock, isPaused]);
```

Replace the empty-state guard with:

```typescript
if (!activeUnlock) return null;
```

- [ ] **Step 6: Render layer shells and exactly one active toast**

Remove the hidden-count badge and `AnimatePresence` import. Replace the current `<ol>` block inside `<aside>` with:

```tsx
<div className="relative pt-4">
  <ol
    aria-hidden="true"
    className="pointer-events-none absolute inset-x-0 bottom-0 top-4"
  >
    {backgroundUnlocks.map((unlock, index) => {
      const layerClass = backgroundLayerClasses[index];
      const layerTone = shouldUseMajorUnlockOverlay(unlock)
        ? "border-accent/25 shadow-accent/10"
        : "border-border shadow-black/20";

      return (
        <li
          className={`absolute inset-0 rounded-2xl border bg-background/95 shadow-xl ring-1 ring-white/5 backdrop-blur-xl ${layerTone} ${layerClass}`}
          key={unlock.id}
        />
      );
    })}
  </ol>

  <ol className="relative z-30">
    <UnlockToast
      achievementHref={achievementHref}
      closeLabel={t("close")}
      label={
        activeUnlock.type === "stamp"
          ? t("stampUnlocked")
          : t("achievementUnlocked")
      }
      locale={locale}
      onDismiss={dismissUnlock}
      onShare={setShareUnlock}
      unlock={activeUnlock}
      viewAchievementsLabel={t("viewAchievements")}
    />
  </ol>
</div>
```

- [ ] **Step 7: Format and run focused verification**

Run:

```powershell
npx prettier --write src/lib/unlock-feedback.ts src/lib/unlock-feedback.test.ts src/components/gamification/UnlockFeedback.tsx
node --import tsx --test src/lib/unlock-feedback.test.ts
npm run typecheck
```

Expected: Prettier completes, all unlock feedback tests PASS, and TypeScript exits successfully.

- [ ] **Step 8: Commit the layered UI behavior**

```powershell
git add -- src/components/gamification/UnlockFeedback.tsx src/lib/unlock-feedback.test.ts
git commit -m "Keep achievement feedback readable when unlocks arrive together" -m "Constraint: Only the newest notification may be interactive or announced." -m "Rejected: Render every queued notification as a full toast | It obscures the screen and competes for attention." -m "Confidence: high" -m "Scope-risk: narrow" -m "Directive: Preserve timer reset semantics when changing active-card transitions." -m "Tested: unlock feedback tests and TypeScript typecheck." -m "Not-tested: Final repository-wide verification follows."
```

### Task 3: Verify the complete change

**Files:**

- Verify only; no planned source changes.

- [ ] **Step 1: Run the full unit suite**

Run `npm test`.

Expected: all configured Node tests PASS with zero failures.

- [ ] **Step 2: Run static validation**

Run:

```powershell
npm run typecheck
npm run lint
npm run format:check
```

Expected: all commands exit successfully with no TypeScript, ESLint, or Prettier errors.

- [ ] **Step 3: Run the production build**

Run `npm run build`.

Expected: Next.js completes successfully. Environment-dependent Firebase warnings are acceptable only if the build exits with code 0 and uses the documented seed fallback.

- [ ] **Step 4: Inspect scoped changes and status**

Run:

```powershell
git diff HEAD~2 -- src/lib/unlock-feedback.ts src/lib/unlock-feedback.test.ts src/components/gamification/UnlockFeedback.tsx
git status --short
```

Expected: only the selector, layered feedback UI, and focused tests changed. Existing untracked `model3d/` and unrelated files remain untouched.

- [ ] **Step 5: Commit only if verification required a correction**

If verification required a source correction, commit only that scoped correction with a Lore-compliant message describing the observed failure and fresh evidence. If no correction was required, do not create an empty commit.
