# Gamification Passport Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build Eneden's Lean Hybrid Passport system with local guest progress, Google/Firestore sync, stamps, achievements, unlock feedback, and a `/[locale]/passport` dashboard.

**Architecture:** Put all gamification definitions and derivation logic in typed pure modules, keep Zustand as the instant local state, and add Firebase sync as a separate provider that merges local and remote user progress. Existing quiz, personality, map, share, sponsorship, and deep exploration flows call intent-level store actions instead of mutating raw stamps directly.

**Tech Stack:** Next.js 16 App Router, TypeScript strict, Tailwind CSS v4, next-intl, Firebase Auth/Firestore, Zustand persist, node:test with tsx, lucide-react, motion/react.

---

## File Structure

- Create: `src/types/gamification.ts` for shared stamp, achievement, tracked action, progress, and unlock notification types.
- Create: `src/data/gamification.ts` for static achievement definitions and stamp copy templates.
- Create: `src/lib/gamification.ts` for pure ID helpers, migration, merge, metric, progress, and unlock derivation.
- Create: `src/lib/gamification.test.ts` for node:test coverage of migration, merge, and achievement calculation.
- Modify: `package.json` to run both existing chat tests and new gamification tests.
- Modify: `src/store/userStore.ts` to store tracked actions, achievements, sync state, and notification queue.
- Create: `src/lib/user-progress-sync.ts` for Firestore `users/{uid}` read/merge/write.
- Create: `src/components/providers/auth-provider.tsx` for Firebase Auth state and Google sign-in/out.
- Create: `src/components/providers/gamification-provider.tsx` for signed-in sync effects.
- Modify: `src/components/providers/query-provider.tsx` or create `src/components/providers/app-providers.tsx` so locale layout wraps Query/Auth/Gamification providers in one client component.
- Modify: `src/app/[locale]/layout.tsx` to use the app provider and mount unlock feedback.
- Create: `src/components/gamification/UnlockFeedback.tsx` for queued toast and rare/epic overlay.
- Create: `src/components/features/passport/PassportContent.tsx` for the dashboard Passport UI.
- Create: `src/app/[locale]/passport/page.tsx` for the localized Passport route.
- Modify: `src/messages/vi.json` and `src/messages/en.json` with `passport`, `gamification`, and nav link strings.
- Modify: `src/components/games/QuizGame.tsx`, `src/components/games/MatchingGame.tsx`, and `src/components/features/quiz/PersonalityQuizContent.tsx` to call intent-level completion actions.
- Create: `src/hook/use-deep-animal-exploration.ts` for 65 percent animal detail scroll tracking.
- Modify: `src/components/features/details/AnimalStaticDetail.tsx` and `src/components/features/details/AnimalScrollytelling.tsx` to track deep exploration and share success.
- Modify: `src/components/animal/SponsorshipModal.tsx` and `src/components/features/details/AnimalDetailView.tsx` to track sponsorship after a Firestore record succeeds.
- Modify: `src/components/features/map/RegionSheet.tsx` and `src/components/features/map/ParkSheet.tsx` to track deep region and partner park interactions.
- Modify: `src/types/user.ts` to reflect the new user progress fields.
- Review: `firestore.rules`; keep the existing `users/{uid}` read/write rule unless implementation introduces stricter validation.

---

### Task 1: Pure Gamification Model And Tests

**Files:**
- Create: `src/types/gamification.ts`
- Create: `src/data/gamification.ts`
- Create: `src/lib/gamification.ts`
- Create: `src/lib/gamification.test.ts`
- Modify: `package.json`

- [ ] **Step 1: Write the failing tests**

Create `src/lib/gamification.test.ts`:

```ts
import assert from "node:assert/strict";
import test from "node:test";

import {
  EMPTY_TRACKED_ACTIONS,
  buildAnimalStampId,
  deriveAchievementProgress,
  deriveUnlockedAchievementIds,
  mergeUserProgress,
  normalizeUserProgress,
} from "./gamification";
import type { UserGamificationProgress } from "@/types/gamification";

test("normalizes old persisted state that only had stamps", () => {
  const normalized = normalizeUserProgress({
    stamps: ["quiz_seu_dau_do"],
    discountCodes: ["ECOHERO-15-ABC123"],
  });

  assert.deepEqual(normalized.stamps, ["quiz_seu_dau_do"]);
  assert.deepEqual(normalized.achievements, []);
  assert.deepEqual(normalized.trackedActions, EMPTY_TRACKED_ACTIONS);
});

test("merges local and remote progress by union and boolean OR", () => {
  const local: UserGamificationProgress = {
    stamps: ["quiz_seu_dau_do"],
    achievements: ["first_lesson"],
    trackedActions: {
      ...EMPTY_TRACKED_ACTIONS,
      completedGameIds: ["quiz:seu-dau-do"],
      completedPersonalityQuiz: true,
    },
  };

  const remote: UserGamificationProgress = {
    stamps: ["share_rai_ca"],
    achievements: [],
    trackedActions: {
      ...EMPTY_TRACKED_ACTIONS,
      sharedAnimalSlugs: ["rai-ca"],
      syncedPassport: true,
    },
  };

  const merged = mergeUserProgress(local, remote);

  assert.deepEqual(merged.stamps.sort(), ["quiz_seu_dau_do", "share_rai_ca"]);
  assert.equal(merged.trackedActions.completedPersonalityQuiz, true);
  assert.equal(merged.trackedActions.syncedPassport, true);
  assert.deepEqual(merged.trackedActions.completedGameIds, ["quiz:seu-dau-do"]);
  assert.deepEqual(merged.trackedActions.sharedAnimalSlugs, ["rai-ca"]);
});

test("derives achievement progress and unlocks from tracked actions", () => {
  const progress: UserGamificationProgress = {
    stamps: [
      "quiz_seu_dau_do",
      "quiz_co_oc",
      "matching_giang_sen",
      "personality_quiz",
      "share_seu_dau_do",
    ],
    achievements: [],
    trackedActions: {
      ...EMPTY_TRACKED_ACTIONS,
      completedGameIds: ["quiz:seu-dau-do", "quiz:co-oc", "matching:giang-sen"],
      completedPersonalityQuiz: true,
      exploredAnimalSlugs: ["seu-dau-do", "co-oc", "giang-sen", "rai-ca", "ran-ho-mang"],
      exploredRegionSlugs: ["dong-thap", "an-giang", "kien-giang"],
      visitedParkSlugs: ["tram-chim"],
      sharedAnimalSlugs: ["seu-dau-do"],
      syncedPassport: true,
    },
  };

  const progressRows = deriveAchievementProgress(progress);
  const unlocked = deriveUnlockedAchievementIds(progress);

  assert.equal(
    progressRows.find((row) => row.definition.id === "field_scholar")?.current,
    3,
  );
  assert.ok(unlocked.includes("field_scholar"));
  assert.ok(unlocked.includes("wetland_pathfinder"));
  assert.ok(unlocked.includes("delta_cartographer"));
  assert.ok(unlocked.includes("partner_park_visitor"));
  assert.ok(unlocked.includes("passport_synced"));
  assert.ok(unlocked.includes("stamp_collector"));
});

test("builds stable animal stamp ids", () => {
  assert.equal(buildAnimalStampId("quiz", "seu-dau-do"), "quiz_seu_dau_do");
  assert.equal(buildAnimalStampId("sponsor", "bo-nong-chan-xam"), "sponsor_bo_nong_chan_xam");
});
```

- [ ] **Step 2: Run tests and verify they fail**

Run:

```powershell
npm test
```

Expected: FAIL because `src/lib/gamification.ts` and `src/types/gamification.ts` do not exist.

- [ ] **Step 3: Add gamification types**

Create `src/types/gamification.ts`:

```ts
export type StampCategory = "learning" | "exploration" | "conservation";

export type StampSourceType =
  | "animal_game"
  | "personality_quiz"
  | "exploration"
  | "share"
  | "sponsorship";

export type AchievementCategory =
  | "learning"
  | "exploration"
  | "conservation"
  | "community";

export type AchievementRarity = "common" | "rare" | "epic";

export type AchievementMetric =
  | "completed_games"
  | "completed_personality_quiz"
  | "explored_animals"
  | "explored_regions"
  | "visited_partner_parks"
  | "shared_animals"
  | "sponsored_animals"
  | "synced_passport"
  | "stamps_collected";

export interface StampDefinition {
  id: string;
  category: StampCategory;
  titleVi: string;
  titleEn: string;
  descriptionVi: string;
  descriptionEn: string;
  sourceType: StampSourceType;
  animalSlug?: string;
}

export interface StampTemplate {
  sourceType: StampSourceType;
  category: StampCategory;
  titleVi: string;
  titleEn: string;
  descriptionVi: string;
  descriptionEn: string;
}

export interface AchievementDefinition {
  id: string;
  category: AchievementCategory;
  rarity: AchievementRarity;
  titleVi: string;
  titleEn: string;
  descriptionVi: string;
  descriptionEn: string;
  metric: AchievementMetric;
  target: number;
  featured?: boolean;
}

export interface TrackedActions {
  completedGameIds: string[];
  exploredAnimalSlugs: string[];
  exploredRegionSlugs: string[];
  visitedParkSlugs: string[];
  sharedAnimalSlugs: string[];
  sponsoredAnimalSlugs: string[];
  completedPersonalityQuiz: boolean;
  syncedPassport: boolean;
}

export interface UserGamificationProgress {
  stamps: string[];
  achievements: string[];
  trackedActions: TrackedActions;
}

export interface AchievementProgress {
  definition: AchievementDefinition;
  current: number;
  target: number;
  unlocked: boolean;
}

export type UnlockNotificationType = "stamp" | "achievement";

export interface UnlockNotification {
  id: string;
  type: UnlockNotificationType;
  rarity?: AchievementRarity;
  titleVi: string;
  titleEn: string;
  descriptionVi: string;
  descriptionEn: string;
}
```

- [ ] **Step 4: Add static definitions**

Create `src/data/gamification.ts`:

```ts
import type {
  AchievementDefinition,
  StampTemplate,
} from "@/types/gamification";

export const STAMP_TEMPLATES: Record<string, StampTemplate> = {
  quiz: {
    sourceType: "animal_game",
    category: "learning",
    titleVi: "Hoan thanh quiz ve {animal}",
    titleEn: "{animal} quiz completed",
    descriptionVi: "Ban da vuot qua thu thach kien thuc ve loai nay.",
    descriptionEn: "You completed this species knowledge challenge.",
  },
  matching: {
    sourceType: "animal_game",
    category: "learning",
    titleVi: "Ghep doi ve {animal}",
    titleEn: "{animal} matching completed",
    descriptionVi: "Ban da ghep dung cac thong tin ve loai nay.",
    descriptionEn: "You matched this species' field notes correctly.",
  },
  exploration: {
    sourceType: "exploration",
    category: "exploration",
    titleVi: "Da quan sat {animal}",
    titleEn: "{animal} observed",
    descriptionVi: "Ban da doc sau cau chuyen ve loai nay.",
    descriptionEn: "You deeply explored this species story.",
  },
  share: {
    sourceType: "share",
    category: "conservation",
    titleVi: "Da chia se {animal}",
    titleEn: "{animal} shared",
    descriptionVi: "Ban da lan toa cau chuyen bao ton cua loai nay.",
    descriptionEn: "You shared this species conservation story.",
  },
  sponsorship: {
    sourceType: "sponsorship",
    category: "conservation",
    titleVi: "Da ung ho {animal}",
    titleEn: "{animal} sponsored",
    descriptionVi: "Ban da tao mot chung nhan ung ho bao ton.",
    descriptionEn: "You created a conservation sponsorship certificate.",
  },
};

export const PERSONALITY_STAMP = {
  id: "personality_quiz",
  category: "learning",
  titleVi: "Linh thu Dong bang",
  titleEn: "Delta spirit animal",
  descriptionVi: "Ban da hoan thanh quiz tinh cach Eneden.",
  descriptionEn: "You completed the Eneden personality quiz.",
  sourceType: "personality_quiz",
} as const;

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: "first_lesson",
    category: "learning",
    rarity: "common",
    titleVi: "Bai hoc dau tien",
    titleEn: "First field lesson",
    descriptionVi: "Hoan thanh mini game dau tien.",
    descriptionEn: "Complete your first animal mini game.",
    metric: "completed_games",
    target: 1,
  },
  {
    id: "field_scholar",
    category: "learning",
    rarity: "rare",
    titleVi: "Hoc gia thuc dia",
    titleEn: "Field scholar",
    descriptionVi: "Hoan thanh 3 mini game ve dong vat.",
    descriptionEn: "Complete 3 animal mini games.",
    metric: "completed_games",
    target: 3,
  },
  {
    id: "spirit_animal",
    category: "learning",
    rarity: "common",
    titleVi: "Linh vat sinh thai",
    titleEn: "Spirit animal",
    descriptionVi: "Hoan thanh quiz tinh cach.",
    descriptionEn: "Complete the personality quiz.",
    metric: "completed_personality_quiz",
    target: 1,
  },
  {
    id: "first_deep_observation",
    category: "exploration",
    rarity: "common",
    titleVi: "Lan quan sat dau",
    titleEn: "First deep observation",
    descriptionVi: "Kham pha sau 1 trang loai.",
    descriptionEn: "Deeply explore 1 species page.",
    metric: "explored_animals",
    target: 1,
  },
  {
    id: "wetland_pathfinder",
    category: "exploration",
    rarity: "rare",
    titleVi: "Nguoi mo loi dat ngap nuoc",
    titleEn: "Wetland pathfinder",
    descriptionVi: "Kham pha sau 5 loai.",
    descriptionEn: "Deeply explore 5 species.",
    metric: "explored_animals",
    target: 5,
  },
  {
    id: "delta_cartographer",
    category: "exploration",
    rarity: "rare",
    titleVi: "Nguoi ve ban do Delta",
    titleEn: "Delta cartographer",
    descriptionVi: "Kham pha sau 3 vung tren ban do.",
    descriptionEn: "Deeply explore 3 map regions.",
    metric: "explored_regions",
    target: 3,
  },
  {
    id: "partner_park_visitor",
    category: "exploration",
    rarity: "common",
    titleVi: "Khach tham vuon doi tac",
    titleEn: "Partner park visitor",
    descriptionVi: "Mo mot vuon doi tac tu ban do.",
    descriptionEn: "Visit a partner park from the map.",
    metric: "visited_partner_parks",
    target: 1,
  },
  {
    id: "first_signal_boost",
    category: "conservation",
    rarity: "common",
    titleVi: "Tin hieu dau tien",
    titleEn: "First signal boost",
    descriptionVi: "Chia se cau chuyen cua 1 loai.",
    descriptionEn: "Share 1 species story.",
    metric: "shared_animals",
    target: 1,
  },
  {
    id: "community_signal",
    category: "conservation",
    rarity: "rare",
    titleVi: "Lan toa cong dong",
    titleEn: "Community signal",
    descriptionVi: "Chia se cau chuyen cua 3 loai.",
    descriptionEn: "Share 3 species stories.",
    metric: "shared_animals",
    target: 3,
  },
  {
    id: "first_sponsor_record",
    category: "conservation",
    rarity: "rare",
    titleVi: "Chung nhan bao ton dau tien",
    titleEn: "First sponsorship record",
    descriptionVi: "Tao thanh cong 1 ho so ung ho.",
    descriptionEn: "Create 1 sponsorship record.",
    metric: "sponsored_animals",
    target: 1,
  },
  {
    id: "passport_synced",
    category: "community",
    rarity: "common",
    titleVi: "Passport da dong bo",
    titleEn: "Passport synced",
    descriptionVi: "Dang nhap Google de luu Passport.",
    descriptionEn: "Sign in with Google to save your Passport.",
    metric: "synced_passport",
    target: 1,
  },
  {
    id: "stamp_collector",
    category: "community",
    rarity: "epic",
    titleVi: "Nha suu tap tem",
    titleEn: "Stamp collector",
    descriptionVi: "Suu tap 5 stamp trong Passport.",
    descriptionEn: "Collect 5 Passport stamps.",
    metric: "stamps_collected",
    target: 5,
    featured: true,
  },
];
```

- [ ] **Step 5: Implement pure helper functions**

Create `src/lib/gamification.ts`:

```ts
import { ACHIEVEMENTS, PERSONALITY_STAMP } from "@/data/gamification";
import type {
  AchievementProgress,
  TrackedActions,
  UserGamificationProgress,
} from "@/types/gamification";

export const EMPTY_TRACKED_ACTIONS: TrackedActions = {
  completedGameIds: [],
  exploredAnimalSlugs: [],
  exploredRegionSlugs: [],
  visitedParkSlugs: [],
  sharedAnimalSlugs: [],
  sponsoredAnimalSlugs: [],
  completedPersonalityQuiz: false,
  syncedPassport: false,
};

function unique(values: string[]): string[] {
  return Array.from(new Set(values.filter(Boolean))).sort();
}

function normalizeTrackedActions(value: unknown): TrackedActions {
  const raw = value && typeof value === "object"
    ? (value as Partial<TrackedActions>)
    : {};

  return {
    completedGameIds: unique(raw.completedGameIds ?? []),
    exploredAnimalSlugs: unique(raw.exploredAnimalSlugs ?? []),
    exploredRegionSlugs: unique(raw.exploredRegionSlugs ?? []),
    visitedParkSlugs: unique(raw.visitedParkSlugs ?? []),
    sharedAnimalSlugs: unique(raw.sharedAnimalSlugs ?? []),
    sponsoredAnimalSlugs: unique(raw.sponsoredAnimalSlugs ?? []),
    completedPersonalityQuiz: raw.completedPersonalityQuiz === true,
    syncedPassport: raw.syncedPassport === true,
  };
}

export function normalizeUserProgress(value: unknown): UserGamificationProgress {
  const raw = value && typeof value === "object"
    ? (value as Partial<UserGamificationProgress>)
    : {};

  return {
    stamps: unique(raw.stamps ?? []),
    achievements: unique(raw.achievements ?? []),
    trackedActions: normalizeTrackedActions(raw.trackedActions),
  };
}

export function buildAnimalStampId(
  source: "quiz" | "matching" | "explore" | "share" | "sponsor",
  animalSlug: string,
): string {
  return `${source}_${animalSlug.replace(/-/g, "_")}`;
}

export function buildGameId(
  gameType: "quiz" | "matching" | "puzzle" | "sort",
  animalSlug: string,
): string {
  return `${gameType}:${animalSlug}`;
}

export function mergeUserProgress(
  local: UserGamificationProgress,
  remote: UserGamificationProgress,
): UserGamificationProgress {
  const merged: UserGamificationProgress = {
    stamps: unique([...local.stamps, ...remote.stamps]),
    achievements: unique([...local.achievements, ...remote.achievements]),
    trackedActions: {
      completedGameIds: unique([
        ...local.trackedActions.completedGameIds,
        ...remote.trackedActions.completedGameIds,
      ]),
      exploredAnimalSlugs: unique([
        ...local.trackedActions.exploredAnimalSlugs,
        ...remote.trackedActions.exploredAnimalSlugs,
      ]),
      exploredRegionSlugs: unique([
        ...local.trackedActions.exploredRegionSlugs,
        ...remote.trackedActions.exploredRegionSlugs,
      ]),
      visitedParkSlugs: unique([
        ...local.trackedActions.visitedParkSlugs,
        ...remote.trackedActions.visitedParkSlugs,
      ]),
      sharedAnimalSlugs: unique([
        ...local.trackedActions.sharedAnimalSlugs,
        ...remote.trackedActions.sharedAnimalSlugs,
      ]),
      sponsoredAnimalSlugs: unique([
        ...local.trackedActions.sponsoredAnimalSlugs,
        ...remote.trackedActions.sponsoredAnimalSlugs,
      ]),
      completedPersonalityQuiz:
        local.trackedActions.completedPersonalityQuiz ||
        remote.trackedActions.completedPersonalityQuiz,
      syncedPassport:
        local.trackedActions.syncedPassport ||
        remote.trackedActions.syncedPassport,
    },
  };

  return {
    ...merged,
    achievements: unique([
      ...merged.achievements,
      ...deriveUnlockedAchievementIds(merged),
    ]),
  };
}

function metricValue(
  metric: AchievementProgress["definition"]["metric"],
  progress: UserGamificationProgress,
): number {
  switch (metric) {
    case "completed_games":
      return progress.trackedActions.completedGameIds.length;
    case "completed_personality_quiz":
      return progress.trackedActions.completedPersonalityQuiz ? 1 : 0;
    case "explored_animals":
      return progress.trackedActions.exploredAnimalSlugs.length;
    case "explored_regions":
      return progress.trackedActions.exploredRegionSlugs.length;
    case "visited_partner_parks":
      return progress.trackedActions.visitedParkSlugs.length;
    case "shared_animals":
      return progress.trackedActions.sharedAnimalSlugs.length;
    case "sponsored_animals":
      return progress.trackedActions.sponsoredAnimalSlugs.length;
    case "synced_passport":
      return progress.trackedActions.syncedPassport ? 1 : 0;
    case "stamps_collected":
      return progress.stamps.length;
  }
}

export function deriveAchievementProgress(
  progress: UserGamificationProgress,
): AchievementProgress[] {
  return ACHIEVEMENTS.map((definition) => {
    const current = metricValue(definition.metric, progress);
    return {
      definition,
      current,
      target: definition.target,
      unlocked:
        progress.achievements.includes(definition.id) ||
        current >= definition.target,
    };
  });
}

export function deriveUnlockedAchievementIds(
  progress: UserGamificationProgress,
): string[] {
  return deriveAchievementProgress(progress)
    .filter((row) => row.current >= row.target)
    .map((row) => row.definition.id);
}

export function getPersonalityStampId(): string {
  return PERSONALITY_STAMP.id;
}
```

- [ ] **Step 6: Update test script**

Modify `package.json`:

```json
"test": "node --import tsx --test src/components/chat/chat-ui-state.test.ts src/lib/gamification.test.ts"
```

- [ ] **Step 7: Run tests and verify they pass**

Run:

```powershell
npm test
```

Expected: PASS for existing chat tests and new gamification tests.

- [ ] **Step 8: Commit Task 1**

Run:

```powershell
git add package.json src/types/gamification.ts src/data/gamification.ts src/lib/gamification.ts src/lib/gamification.test.ts
git commit -m "Add Passport gamification model" -m "Constraint: Achievement progress must be derived from tracked actions so Firestore does not store mutable progress counters." -m "Confidence: high" -m "Scope-risk: narrow" -m "Tested: npm test"
```

Expected: commit succeeds.

---

### Task 2: Extend Local User Store

**Files:**
- Modify: `src/store/userStore.ts`
- Modify: `src/types/user.ts`
- Test: `src/lib/gamification.test.ts`

- [ ] **Step 1: Add store behavior tests to pure helper coverage**

Append this test to `src/lib/gamification.test.ts`:

```ts
import { ACHIEVEMENTS } from "@/data/gamification";

test("does not duplicate derived achievement ids", () => {
  const progress: UserGamificationProgress = {
    stamps: ["personality_quiz"],
    achievements: ["spirit_animal"],
    trackedActions: {
      ...EMPTY_TRACKED_ACTIONS,
      completedPersonalityQuiz: true,
    },
  };

  const unlocked = deriveUnlockedAchievementIds(progress);
  const merged = Array.from(new Set([...progress.achievements, ...unlocked]));

  assert.equal(
    ACHIEVEMENTS.some((achievement) => achievement.id === "spirit_animal"),
    true,
  );
  assert.deepEqual(merged, ["spirit_animal"]);
});
```

- [ ] **Step 2: Run tests and verify current helpers still pass**

Run:

```powershell
npm test
```

Expected: PASS. This test protects the store implementation that will use the same derivation.

- [ ] **Step 3: Replace user store with tracked actions and notification queue**

Modify `src/store/userStore.ts` to expose the current API plus intent-level actions:

```ts
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import {
  EMPTY_TRACKED_ACTIONS,
  buildAnimalStampId,
  buildGameId,
  deriveAchievementProgress,
  deriveUnlockedAchievementIds,
  getPersonalityStampId,
  normalizeUserProgress,
} from "@/lib/gamification";
import type {
  TrackedActions,
  UnlockNotification,
  UserGamificationProgress,
} from "@/types/gamification";

type SyncStatus = "idle" | "syncing" | "synced" | "error";

interface UserState extends UserGamificationProgress {
  discountCodes: string[];
  syncStatus: SyncStatus;
  syncError: string | null;
  unlockQueue: UnlockNotification[];
  addStamp: (stampId: string) => void;
  addDiscountCode: (code: string) => void;
  hasStamp: (stampId: string) => boolean;
  completeAnimalGame: (input: {
    animalSlug: string;
    gameType: "quiz" | "matching" | "puzzle" | "sort";
  }) => void;
  completePersonalityQuiz: () => void;
  trackAnimalExplored: (animalSlug: string) => void;
  trackRegionExplored: (regionSlug: string) => void;
  trackPartnerParkVisited: (parkSlug: string) => void;
  trackAnimalShared: (animalSlug: string) => void;
  trackAnimalSponsored: (animalSlug: string) => void;
  trackPassportSynced: () => void;
  replaceProgress: (progress: UserGamificationProgress) => void;
  setSyncStatus: (status: SyncStatus, error?: string | null) => void;
  dismissUnlock: (id: string) => void;
}

function unique(values: string[]) {
  return Array.from(new Set(values.filter(Boolean))).sort();
}

function queueAchievements(
  before: string[],
  after: string[],
): UnlockNotification[] {
  return after
    .filter((id) => !before.includes(id))
    .map((id) => {
      const row = deriveAchievementProgress({
        stamps: [],
        achievements: after,
        trackedActions: EMPTY_TRACKED_ACTIONS,
      }).find((item) => item.definition.id === id);
      const definition = row?.definition;
      if (!definition) return null;
      return {
        id: `achievement:${definition.id}`,
        type: "achievement" as const,
        rarity: definition.rarity,
        titleVi: definition.titleVi,
        titleEn: definition.titleEn,
        descriptionVi: definition.descriptionVi,
        descriptionEn: definition.descriptionEn,
      };
    })
    .filter((item): item is UnlockNotification => item !== null);
}

function queueStamps(before: string[], after: string[]): UnlockNotification[] {
  return after
    .filter((id) => !before.includes(id))
    .map((id) => ({
      id: `stamp:${id}`,
      type: "stamp" as const,
      titleVi: "Tem Passport moi",
      titleEn: "New Passport stamp",
      descriptionVi: id,
      descriptionEn: id,
    }));
}

function applyProgress(
  state: UserState,
  nextActions: TrackedActions,
  nextStamps: string[],
): Partial<UserState> {
  const beforeStamps = state.stamps;
  const beforeAchievements = state.achievements;
  const base = normalizeUserProgress({
    stamps: unique([...state.stamps, ...nextStamps]),
    achievements: state.achievements,
    trackedActions: nextActions,
  });
  const achievementIds = unique([
    ...base.achievements,
    ...deriveUnlockedAchievementIds(base),
  ]);

  return {
    stamps: base.stamps,
    achievements: achievementIds,
    trackedActions: base.trackedActions,
    unlockQueue: [
      ...state.unlockQueue,
      ...queueStamps(beforeStamps, base.stamps),
      ...queueAchievements(beforeAchievements, achievementIds),
    ],
  };
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      stamps: [],
      achievements: [],
      trackedActions: EMPTY_TRACKED_ACTIONS,
      discountCodes: [],
      syncStatus: "idle",
      syncError: null,
      unlockQueue: [],
      addStamp: (stampId) =>
        set((state) =>
          state.stamps.includes(stampId)
            ? state
            : {
                ...state,
                stamps: unique([...state.stamps, stampId]),
              },
        ),
      addDiscountCode: (code) =>
        set((state) => ({
          discountCodes: state.discountCodes.includes(code)
            ? state.discountCodes
            : [...state.discountCodes, code],
        })),
      hasStamp: (stampId) => get().stamps.includes(stampId),
      completeAnimalGame: ({ animalSlug, gameType }) =>
        set((state) =>
          applyProgress(
            state,
            {
              ...state.trackedActions,
              completedGameIds: unique([
                ...state.trackedActions.completedGameIds,
                buildGameId(gameType, animalSlug),
              ]),
              exploredAnimalSlugs: unique([
                ...state.trackedActions.exploredAnimalSlugs,
                animalSlug,
              ]),
            },
            [buildAnimalStampId(gameType === "matching" ? "matching" : "quiz", animalSlug)],
          ),
        ),
      completePersonalityQuiz: () =>
        set((state) =>
          applyProgress(
            state,
            {
              ...state.trackedActions,
              completedPersonalityQuiz: true,
            },
            [getPersonalityStampId()],
          ),
        ),
      trackAnimalExplored: (animalSlug) =>
        set((state) =>
          applyProgress(
            state,
            {
              ...state.trackedActions,
              exploredAnimalSlugs: unique([
                ...state.trackedActions.exploredAnimalSlugs,
                animalSlug,
              ]),
            },
            [buildAnimalStampId("explore", animalSlug)],
          ),
        ),
      trackRegionExplored: (regionSlug) =>
        set((state) =>
          applyProgress(
            state,
            {
              ...state.trackedActions,
              exploredRegionSlugs: unique([
                ...state.trackedActions.exploredRegionSlugs,
                regionSlug,
              ]),
            },
            [],
          ),
        ),
      trackPartnerParkVisited: (parkSlug) =>
        set((state) =>
          applyProgress(
            state,
            {
              ...state.trackedActions,
              visitedParkSlugs: unique([
                ...state.trackedActions.visitedParkSlugs,
                parkSlug,
              ]),
            },
            [],
          ),
        ),
      trackAnimalShared: (animalSlug) =>
        set((state) =>
          applyProgress(
            state,
            {
              ...state.trackedActions,
              sharedAnimalSlugs: unique([
                ...state.trackedActions.sharedAnimalSlugs,
                animalSlug,
              ]),
            },
            [buildAnimalStampId("share", animalSlug)],
          ),
        ),
      trackAnimalSponsored: (animalSlug) =>
        set((state) =>
          applyProgress(
            state,
            {
              ...state.trackedActions,
              sponsoredAnimalSlugs: unique([
                ...state.trackedActions.sponsoredAnimalSlugs,
                animalSlug,
              ]),
            },
            [buildAnimalStampId("sponsor", animalSlug)],
          ),
        ),
      trackPassportSynced: () =>
        set((state) =>
          applyProgress(
            state,
            {
              ...state.trackedActions,
              syncedPassport: true,
            },
            [],
          ),
        ),
      replaceProgress: (progress) =>
        set((state) => ({
          ...state,
          ...normalizeUserProgress(progress),
        })),
      setSyncStatus: (status, error = null) =>
        set({ syncStatus: status, syncError: error }),
      dismissUnlock: (id) =>
        set((state) => ({
          unlockQueue: state.unlockQueue.filter((item) => item.id !== id),
        })),
    }),
    {
      name: "eneden-user-store",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        stamps: state.stamps,
        achievements: state.achievements,
        trackedActions: state.trackedActions,
        discountCodes: state.discountCodes,
      }),
      migrate: (persisted) => ({
        ...normalizeUserProgress(persisted),
        discountCodes:
          persisted && typeof persisted === "object"
            ? ((persisted as { discountCodes?: string[] }).discountCodes ?? [])
            : [],
        syncStatus: "idle",
        syncError: null,
        unlockQueue: [],
      }),
    },
  ),
);
```

- [ ] **Step 4: Update user type**

Modify `src/types/user.ts`:

```ts
import type { TrackedActions } from "@/types/gamification";

export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  stamps: string[];
  achievements: string[];
  trackedActions: TrackedActions;
  discountCodes: string[];
  createdAt: string;
  updatedAt?: string;
}
```

- [ ] **Step 5: Run typecheck**

Run:

```powershell
npm run typecheck
```

Expected: PASS or FAIL only on mistakes introduced in `userStore.ts`. Fix type errors in this task before continuing.

- [ ] **Step 6: Run tests**

Run:

```powershell
npm test
```

Expected: PASS.

- [ ] **Step 7: Commit Task 2**

Run:

```powershell
git add src/store/userStore.ts src/types/user.ts src/lib/gamification.test.ts
git commit -m "Extend local Passport progress store" -m "Constraint: Existing local stamps must migrate without losing guest progress." -m "Confidence: medium" -m "Scope-risk: moderate" -m "Tested: npm run typecheck; npm test"
```

Expected: commit succeeds.

---

### Task 3: Auth Provider And Firestore Sync

**Files:**
- Create: `src/components/providers/auth-provider.tsx`
- Create: `src/lib/user-progress-sync.ts`
- Create: `src/components/providers/gamification-provider.tsx`
- Create: `src/components/providers/app-providers.tsx`
- Modify: `src/app/[locale]/layout.tsx`

- [ ] **Step 1: Create auth provider**

Create `src/components/providers/auth-provider.tsx`:

```tsx
"use client";

import {
  GoogleAuthProvider,
  type User,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from "firebase/auth";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase";

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isConfigured: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const isConfigured = isFirebaseConfigured();

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setIsLoading(false);
      return;
    }

    return onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setIsLoading(false);
    });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isConfigured,
      signInWithGoogle: async () => {
        const auth = getFirebaseAuth();
        if (!auth) throw new Error("Firebase Auth is not configured");
        await signInWithPopup(auth, new GoogleAuthProvider());
      },
      signOut: async () => {
        const auth = getFirebaseAuth();
        if (!auth) return;
        await firebaseSignOut(auth);
      },
    }),
    [isConfigured, isLoading, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
```

- [ ] **Step 2: Create Firestore sync module**

Create `src/lib/user-progress-sync.ts`:

```ts
import type { User } from "firebase/auth";
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";

import { getDb } from "@/lib/firebase";
import {
  mergeUserProgress,
  normalizeUserProgress,
} from "@/lib/gamification";
import type { UserGamificationProgress } from "@/types/gamification";

export interface SyncedUserProgress {
  progress: UserGamificationProgress;
  existed: boolean;
}

export async function mergeAndSaveUserProgress(
  user: User,
  localProgress: UserGamificationProgress,
): Promise<SyncedUserProgress> {
  const db = getDb();
  if (!db) throw new Error("Firestore is not configured");

  const ref = doc(db, "users", user.uid);
  const snap = await getDoc(ref);
  const remoteProgress = snap.exists()
    ? normalizeUserProgress(snap.data())
    : normalizeUserProgress(null);
  const merged = mergeUserProgress(localProgress, remoteProgress);
  const nowFields = snap.exists()
    ? { updatedAt: serverTimestamp() }
    : { createdAt: serverTimestamp(), updatedAt: serverTimestamp() };

  await setDoc(
    ref,
    {
      uid: user.uid,
      email: user.email ?? "",
      displayName: user.displayName ?? user.email ?? "Eneden Explorer",
      photoURL: user.photoURL ?? null,
      stamps: merged.stamps,
      achievements: merged.achievements,
      trackedActions: merged.trackedActions,
      ...nowFields,
    },
    { merge: true },
  );

  return { progress: merged, existed: snap.exists() };
}

export async function saveUserProgress(
  user: User,
  progress: UserGamificationProgress,
): Promise<void> {
  const db = getDb();
  if (!db) throw new Error("Firestore is not configured");

  await setDoc(
    doc(db, "users", user.uid),
    {
      uid: user.uid,
      email: user.email ?? "",
      displayName: user.displayName ?? user.email ?? "Eneden Explorer",
      photoURL: user.photoURL ?? null,
      stamps: progress.stamps,
      achievements: progress.achievements,
      trackedActions: progress.trackedActions,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}
```

- [ ] **Step 3: Add gamification sync provider**

Create `src/components/providers/gamification-provider.tsx`:

```tsx
"use client";

import { useEffect, useRef } from "react";

import { useAuth } from "@/components/providers/auth-provider";
import {
  mergeAndSaveUserProgress,
  saveUserProgress,
} from "@/lib/user-progress-sync";
import { useUserStore } from "@/store/userStore";

export function GamificationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading } = useAuth();
  const lastSaved = useRef<string>("");

  useEffect(() => {
    if (isLoading || !user) return;

    const run = async () => {
      const state = useUserStore.getState();
      state.setSyncStatus("syncing");
      try {
        const { progress } = await mergeAndSaveUserProgress(user, {
          stamps: state.stamps,
          achievements: state.achievements,
          trackedActions: state.trackedActions,
        });
        useUserStore.getState().replaceProgress(progress);
        useUserStore.getState().trackPassportSynced();
        useUserStore.getState().setSyncStatus("synced");
        lastSaved.current = JSON.stringify({
          stamps: useUserStore.getState().stamps,
          achievements: useUserStore.getState().achievements,
          trackedActions: useUserStore.getState().trackedActions,
        });
      } catch (error) {
        useUserStore
          .getState()
          .setSyncStatus(
            "error",
            error instanceof Error ? error.message : "Sync failed",
          );
      }
    };

    void run();
  }, [isLoading, user]);

  useEffect(() => {
    if (!user) return;

    return useUserStore.subscribe((state) => {
      const snapshot = JSON.stringify({
        stamps: state.stamps,
        achievements: state.achievements,
        trackedActions: state.trackedActions,
      });
      if (snapshot === lastSaved.current) return;
      lastSaved.current = snapshot;

      void saveUserProgress(user, {
        stamps: state.stamps,
        achievements: state.achievements,
        trackedActions: state.trackedActions,
      }).catch((error) => {
        useUserStore
          .getState()
          .setSyncStatus(
            "error",
            error instanceof Error ? error.message : "Sync failed",
          );
      });
    });
  }, [user]);

  return <>{children}</>;
}
```

- [ ] **Step 4: Create app provider wrapper**

Create `src/components/providers/app-providers.tsx`:

```tsx
"use client";

import { AuthProvider } from "@/components/providers/auth-provider";
import { GamificationProvider } from "@/components/providers/gamification-provider";
import { QueryProvider } from "@/components/providers/query-provider";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <GamificationProvider>
        <QueryProvider>{children}</QueryProvider>
      </GamificationProvider>
    </AuthProvider>
  );
}
```

- [ ] **Step 5: Update locale layout**

Modify `src/app/[locale]/layout.tsx` imports and wrapper:

```tsx
import { AppProviders } from "@/components/providers/app-providers";
```

Replace the existing `QueryProvider` block:

```tsx
<NextIntlClientProvider messages={messages}>
  <AppProviders>
    {children}
    <AiChatbot />
  </AppProviders>
</NextIntlClientProvider>
```

Remove this import:

```tsx
import { QueryProvider } from "@/components/providers/query-provider";
```

- [ ] **Step 6: Run typecheck**

Run:

```powershell
npm run typecheck
```

Expected: PASS.

- [ ] **Step 7: Commit Task 3**

Run:

```powershell
git add src/components/providers/auth-provider.tsx src/components/providers/gamification-provider.tsx src/components/providers/app-providers.tsx 'src/app/[locale]/layout.tsx' src/lib/user-progress-sync.ts
git commit -m "Add Passport auth sync providers" -m "Constraint: Passport must remain usable locally when Firebase is not configured." -m "Confidence: medium" -m "Scope-risk: moderate" -m "Tested: npm run typecheck"
```

Expected: commit succeeds.

---

### Task 4: Unlock Feedback UI

**Files:**
- Create: `src/components/gamification/UnlockFeedback.tsx`
- Modify: `src/app/[locale]/layout.tsx`
- Modify: `src/messages/vi.json`
- Modify: `src/messages/en.json`

- [ ] **Step 1: Create feedback component**

Create `src/components/gamification/UnlockFeedback.tsx`:

```tsx
"use client";

import { AwardIcon, BadgeCheckIcon, XIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo } from "react";

import { useUserStore } from "@/store/userStore";

export function UnlockFeedback() {
  const locale = useLocale();
  const t = useTranslations("gamification.feedback");
  const queue = useUserStore((state) => state.unlockQueue);
  const dismissUnlock = useUserStore((state) => state.dismissUnlock);
  const current = queue[0];

  const isMajor = current?.type === "achievement" &&
    (current.rarity === "rare" || current.rarity === "epic");

  const copy = useMemo(() => {
    if (!current) return null;
    return {
      title: locale === "vi" ? current.titleVi : current.titleEn,
      description:
        locale === "vi" ? current.descriptionVi : current.descriptionEn,
    };
  }, [current, locale]);

  useEffect(() => {
    if (!current || isMajor) return;
    const timer = window.setTimeout(() => dismissUnlock(current.id), 4200);
    return () => window.clearTimeout(timer);
  }, [current, dismissUnlock, isMajor]);

  if (!current || !copy) return null;

  if (isMajor) {
    return (
      <AnimatePresence>
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/35 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="w-full max-w-sm rounded-2xl border border-border bg-background p-6 text-center shadow-2xl"
            initial={{ y: 24, scale: 0.96 }}
            animate={{ y: 0, scale: 1 }}
          >
            <button
              type="button"
              onClick={() => dismissUnlock(current.id)}
              className="ml-auto flex rounded-lg p-1 text-muted-foreground hover:bg-muted"
              aria-label={t("close")}
            >
              <XIcon className="size-4" />
            </button>
            <AwardIcon className="mx-auto mb-4 size-10 text-primary" />
            <p className="text-xs uppercase tracking-widest text-muted-foreground">
              {t("achievementUnlocked")}
            </p>
            <h2 className="font-display mt-2 text-2xl font-bold">
              {copy.title}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {copy.description}
            </p>
            <button
              type="button"
              onClick={() => dismissUnlock(current.id)}
              className="mt-5 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground"
            >
              {t("continue")}
            </button>
          </motion.div>
        </motion.div>
      </AnimatePresence>
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        className="fixed right-4 bottom-4 z-[80] w-[calc(100vw-2rem)] max-w-sm rounded-xl border border-border bg-background p-4 shadow-xl"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 16 }}
      >
        <div className="flex gap-3">
          <BadgeCheckIcon className="mt-0.5 size-5 shrink-0 text-primary" />
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">
              {current.type === "stamp" ? t("stampUnlocked") : t("achievementUnlocked")}
            </p>
            <p className="mt-1 font-medium text-foreground">{copy.title}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {copy.description}
            </p>
          </div>
          <button
            type="button"
            onClick={() => dismissUnlock(current.id)}
            className="ml-auto rounded-lg p-1 text-muted-foreground hover:bg-muted"
            aria-label={t("close")}
          >
            <XIcon className="size-4" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
```

- [ ] **Step 2: Mount feedback in locale layout**

Modify `src/app/[locale]/layout.tsx`:

```tsx
import { UnlockFeedback } from "@/components/gamification/UnlockFeedback";
```

Inside `<AppProviders>`:

```tsx
{children}
<AiChatbot />
<UnlockFeedback />
```

- [ ] **Step 3: Add translation keys**

Add this object to `src/messages/en.json`:

```json
"gamification": {
  "feedback": {
    "stampUnlocked": "Stamp unlocked",
    "achievementUnlocked": "Achievement unlocked",
    "continue": "Continue",
    "close": "Close"
  }
}
```

Add this object to `src/messages/vi.json`:

```json
"gamification": {
  "feedback": {
    "stampUnlocked": "Da mo tem",
    "achievementUnlocked": "Da mo thanh tuu",
    "continue": "Tiep tuc",
    "close": "Dong"
  }
}
```

- [ ] **Step 4: Run typecheck**

Run:

```powershell
npm run typecheck
```

Expected: PASS.

- [ ] **Step 5: Commit Task 4**

Run:

```powershell
git add src/components/gamification/UnlockFeedback.tsx src/app/[locale]/layout.tsx src/messages/en.json src/messages/vi.json
git commit -m "Add Passport unlock feedback" -m "Constraint: Stamp unlocks should stay lightweight while rare and epic achievements get stronger feedback." -m "Confidence: medium" -m "Scope-risk: narrow" -m "Tested: npm run typecheck"
```

Expected: commit succeeds.

---

### Task 5: Passport Route And Dashboard UI

**Files:**
- Create: `src/components/features/passport/PassportContent.tsx`
- Create: `src/app/[locale]/passport/page.tsx`
- Modify: `src/messages/vi.json`
- Modify: `src/messages/en.json`
- Modify: `src/components/features/landing/nav.tsx` or `src/messages/* nav.links`

- [ ] **Step 1: Create Passport content component**

Create `src/components/features/passport/PassportContent.tsx`:

```tsx
"use client";

import {
  AwardIcon,
  BadgeCheckIcon,
  CloudOffIcon,
  CloudIcon,
  LogOutIcon,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { useAuth } from "@/components/providers/auth-provider";
import { deriveAchievementProgress } from "@/lib/gamification";
import { useUserStore } from "@/store/userStore";
import type { Locale } from "@/i18n/config";

const CATEGORY_KEYS = ["learning", "exploration", "conservation", "community"] as const;

export function PassportContent() {
  const locale = useLocale() as Locale;
  const t = useTranslations("passport");
  const { user, isLoading, isConfigured, signInWithGoogle, signOut } = useAuth();
  const stamps = useUserStore((state) => state.stamps);
  const achievements = useUserStore((state) => state.achievements);
  const trackedActions = useUserStore((state) => state.trackedActions);
  const syncStatus = useUserStore((state) => state.syncStatus);
  const syncError = useUserStore((state) => state.syncError);
  const progress = deriveAchievementProgress({
    stamps,
    achievements,
    trackedActions,
  });
  const unlockedAchievementCount = progress.filter((item) => item.unlocked).length;

  return (
    <main className="min-h-screen bg-background px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <section className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">
              {t("eyebrow")}
            </p>
            <h1 className="font-display mt-2 text-3xl font-bold text-foreground sm:text-4xl">
              {t("title")}
            </h1>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <Stat label={t("stats.stamps")} value={stamps.length} />
              <Stat label={t("stats.achievements")} value={unlockedAchievementCount} />
              <Stat label={t("stats.actions")} value={
                trackedActions.completedGameIds.length +
                trackedActions.exploredAnimalSlugs.length +
                trackedActions.sharedAnimalSlugs.length +
                trackedActions.sponsoredAnimalSlugs.length
              } />
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-start gap-3">
              {user ? (
                <CloudIcon className="size-5 text-primary" />
              ) : (
                <CloudOffIcon className="size-5 text-muted-foreground" />
              )}
              <div className="min-w-0 flex-1">
                <p className="font-medium text-foreground">
                  {user ? t("sync.signedIn") : t("sync.signedOut")}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {user?.email ?? (isConfigured ? t("sync.prompt") : t("sync.unavailable"))}
                </p>
                {syncError && (
                  <p className="mt-2 text-sm text-destructive">{syncError}</p>
                )}
              </div>
            </div>
            <button
              type="button"
              disabled={isLoading || (!isConfigured && !user)}
              onClick={() => {
                if (user) void signOut();
                else void signInWithGoogle();
              }}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-60"
            >
              {user && <LogOutIcon className="size-4" />}
              {user ? t("sync.signOut") : t("sync.signIn")}
            </button>
            <p className="mt-3 text-xs text-muted-foreground">
              {t(`sync.status.${syncStatus}`)}
            </p>
          </div>
        </section>

        <section className="mt-8">
          <h2 className="font-display text-2xl font-bold">{t("stamps.title")}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {stamps.length === 0 ? (
              <EmptyCard text={t("stamps.empty")} />
            ) : (
              stamps.map((stamp) => (
                <div key={stamp} className="rounded-xl border border-border bg-card p-4">
                  <BadgeCheckIcon className="mb-3 size-5 text-primary" />
                  <p className="break-words text-sm font-medium text-foreground">{stamp}</p>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-2xl font-bold">{t("achievements.title")}</h2>
          <div className="mt-4 grid gap-5 lg:grid-cols-2">
            {CATEGORY_KEYS.map((category) => (
              <div key={category} className="rounded-2xl border border-border bg-card p-5">
                <h3 className="font-display text-lg font-semibold">
                  {t(`categories.${category}`)}
                </h3>
                <div className="mt-4 space-y-3">
                  {progress
                    .filter((item) => item.definition.category === category)
                    .map((item) => (
                      <div key={item.definition.id} className="rounded-xl border border-border bg-background p-4">
                        <div className="flex items-start gap-3">
                          <AwardIcon className={item.unlocked ? "size-5 text-primary" : "size-5 text-muted-foreground"} />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-medium">
                                {locale === "vi" ? item.definition.titleVi : item.definition.titleEn}
                              </p>
                              <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                                {item.definition.rarity}
                              </span>
                            </div>
                            <p className="mt-1 text-sm text-muted-foreground">
                              {locale === "vi" ? item.definition.descriptionVi : item.definition.descriptionEn}
                            </p>
                            <progress
                              className="mt-3 h-1.5 w-full overflow-hidden rounded-full [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-primary"
                              value={Math.min(item.current, item.target)}
                              max={item.target}
                            />
                            <p className="mt-1 text-xs text-muted-foreground">
                              {item.current}/{item.target}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-border bg-background p-4">
      <p className="text-2xl font-bold text-foreground">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

function EmptyCard({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-dashed border-border bg-card p-4 text-sm text-muted-foreground sm:col-span-2 lg:col-span-4">
      {text}
    </div>
  );
}
```

- [ ] **Step 2: Confirm progress uses native element**

Confirm `PassportContent` uses this native progress element for achievement progress:

```tsx
<progress
  className="mt-3 h-1.5 w-full overflow-hidden rounded-full [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-primary"
  value={Math.min(item.current, item.target)}
  max={item.target}
/>
```

Expected: no product code uses handcrafted CSS files for progress bars.

- [ ] **Step 3: Create route page**

Create `src/app/[locale]/passport/page.tsx`:

```tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { PassportContent } from "@/components/features/passport/PassportContent";
import { hasLocale } from "@/i18n/config";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "passport.meta" });
  return { title: t("title"), description: t("description") };
}

export default async function PassportPage({ params }: PageProps) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  setRequestLocale(locale);
  return <PassportContent />;
}
```

- [ ] **Step 4: Add Passport messages**

Add to `src/messages/en.json`:

```json
"passport": {
  "meta": {
    "title": "Explorer Passport",
    "description": "Track your Eneden stamps and conservation achievements."
  },
  "eyebrow": "Eneden Passport",
  "title": "Explorer Passport",
  "stats": {
    "stamps": "Stamps",
    "achievements": "Achievements",
    "actions": "Tracked actions"
  },
  "sync": {
    "signedIn": "Passport sync is active",
    "signedOut": "Save your Passport",
    "prompt": "Sign in with Google to keep progress across devices.",
    "unavailable": "Firebase sync is not configured in this environment.",
    "signIn": "Sign in with Google",
    "signOut": "Sign out",
    "status": {
      "idle": "Local progress",
      "syncing": "Syncing Passport...",
      "synced": "Passport synced",
      "error": "Sync needs attention"
    }
  },
  "stamps": {
    "title": "Stamp collection",
    "empty": "Complete a quiz, share a species, or explore deeply to earn your first stamp."
  },
  "achievements": {
    "title": "Achievements"
  },
  "categories": {
    "learning": "Learning",
    "exploration": "Exploration",
    "conservation": "Conservation",
    "community": "Community"
  }
}
```

Add to `src/messages/vi.json`:

```json
"passport": {
  "meta": {
    "title": "Explorer Passport",
    "description": "Theo doi tem va thanh tuu bao ton Eneden."
  },
  "eyebrow": "Eneden Passport",
  "title": "Explorer Passport",
  "stats": {
    "stamps": "Tem",
    "achievements": "Thanh tuu",
    "actions": "Hoat dong"
  },
  "sync": {
    "signedIn": "Passport dang dong bo",
    "signedOut": "Luu Passport cua ban",
    "prompt": "Dang nhap Google de giu tien trinh tren nhieu thiet bi.",
    "unavailable": "Moi truong nay chua cau hinh Firebase sync.",
    "signIn": "Dang nhap Google",
    "signOut": "Dang xuat",
    "status": {
      "idle": "Tien trinh local",
      "syncing": "Dang dong bo Passport...",
      "synced": "Passport da dong bo",
      "error": "Can kiem tra dong bo"
    }
  },
  "stamps": {
    "title": "Bo suu tap tem",
    "empty": "Hoan thanh quiz, chia se mot loai, hoac kham pha sau de nhan tem dau tien."
  },
  "achievements": {
    "title": "Thanh tuu"
  },
  "categories": {
    "learning": "Hoc hoi",
    "exploration": "Kham pha",
    "conservation": "Bao ton",
    "community": "Cong dong"
  }
}
```

- [ ] **Step 5: Add Passport nav link**

Modify the `nav.links` array in both message files by adding:

```json
{ "href": "passport", "label": "Passport" }
```

Place it after the map/ecosystem link so the nav exposes the new page.

- [ ] **Step 6: Run typecheck and lint**

Run:

```powershell
npm run typecheck
npm run lint
```

Expected: PASS. If lint flags the dynamic CSS variable type assertion, keep the `React.CSSProperties` assertion local to that element.

- [ ] **Step 7: Commit Task 5**

Run:

```powershell
git add src/components/features/passport/PassportContent.tsx 'src/app/[locale]/passport/page.tsx' src/messages/en.json src/messages/vi.json
git commit -m "Add Explorer Passport dashboard" -m "Constraint: Passport must remain useful before login while making Google sync visible." -m "Confidence: medium" -m "Scope-risk: moderate" -m "Tested: npm run typecheck; npm run lint"
```

Expected: commit succeeds.

---

### Task 6: Wire Existing Game And Quiz Completion

**Files:**
- Modify: `src/components/games/QuizGame.tsx`
- Modify: `src/components/games/MatchingGame.tsx`
- Modify: `src/components/features/quiz/PersonalityQuizContent.tsx`

- [ ] **Step 1: Update quiz game action**

In `src/components/games/QuizGame.tsx`, replace:

```ts
const addStamp = useUserStore((s) => s.addStamp);
const hasStamp = useUserStore((s) => s.hasStamp);
```

with:

```ts
const completeAnimalGame = useUserStore((s) => s.completeAnimalGame);
const hasStamp = useUserStore((s) => s.hasStamp);
```

In `handleNext`, replace:

```ts
if (passed && !alreadyHasStamp) {
  addStamp(stampId);
}
```

with:

```ts
if (passed && !alreadyHasStamp) {
  completeAnimalGame({ animalSlug: animal.slug, gameType: "quiz" });
}
```

- [ ] **Step 2: Update matching game action**

In `src/components/games/MatchingGame.tsx`, replace:

```ts
const addStamp = useUserStore((s) => s.addStamp);
const hasStamp = useUserStore((s) => s.hasStamp);
```

with:

```ts
const completeAnimalGame = useUserStore((s) => s.completeAnimalGame);
const hasStamp = useUserStore((s) => s.hasStamp);
```

In the finished timeout, replace:

```ts
if (!alreadyHasStamp) addStamp(stampId);
```

with:

```ts
if (!alreadyHasStamp) {
  completeAnimalGame({ animalSlug: animal.slug, gameType: "matching" });
}
```

- [ ] **Step 3: Update personality quiz action**

In `src/components/features/quiz/PersonalityQuizContent.tsx`, replace:

```ts
const addStamp = useUserStore((s) => s.addStamp);
```

with:

```ts
const completePersonalityQuiz = useUserStore((s) => s.completePersonalityQuiz);
```

Replace:

```ts
addStamp("tarot_done");
```

with:

```ts
completePersonalityQuiz();
```

- [ ] **Step 4: Run typecheck and tests**

Run:

```powershell
npm run typecheck
npm test
```

Expected: PASS.

- [ ] **Step 5: Commit Task 6**

Run:

```powershell
git add src/components/games/QuizGame.tsx src/components/games/MatchingGame.tsx src/components/features/quiz/PersonalityQuizContent.tsx
git commit -m "Wire games into Passport progress" -m "Constraint: Existing game result UI should keep working while progress moves to intent-level actions." -m "Confidence: high" -m "Scope-risk: narrow" -m "Tested: npm run typecheck; npm test"
```

Expected: commit succeeds.

---

### Task 7: Wire Exploration, Share, Sponsorship, And Map Tracking

**Files:**
- Create: `src/hook/use-deep-animal-exploration.ts`
- Modify: `src/components/features/details/AnimalStaticDetail.tsx`
- Modify: `src/components/features/details/AnimalScrollytelling.tsx`
- Modify: `src/components/animal/SponsorshipModal.tsx`
- Modify: `src/components/features/details/AnimalDetailView.tsx`
- Modify: `src/components/features/map/RegionSheet.tsx`
- Modify: `src/components/features/map/ParkSheet.tsx`

- [ ] **Step 1: Create deep exploration hook**

Create `src/hook/use-deep-animal-exploration.ts`:

```ts
"use client";

import { useEffect, useRef } from "react";

import { useUserStore } from "@/store/userStore";

export function useDeepAnimalExploration(animalSlug: string, enabled = true) {
  const trackedRef = useRef(false);
  const trackAnimalExplored = useUserStore((state) => state.trackAnimalExplored);

  useEffect(() => {
    if (!enabled || trackedRef.current) return;

    const onScroll = () => {
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0) return;
      const progress = window.scrollY / scrollable;
      if (progress < 0.65) return;
      trackedRef.current = true;
      trackAnimalExplored(animalSlug);
      window.removeEventListener("scroll", onScroll);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => window.removeEventListener("scroll", onScroll);
  }, [animalSlug, enabled, trackAnimalExplored]);
}
```

- [ ] **Step 2: Track static detail exploration and share**

In `src/components/features/details/AnimalStaticDetail.tsx`, add imports:

```ts
import { useDeepAnimalExploration } from "@/hook/use-deep-animal-exploration";
import { useUserStore } from "@/store/userStore";
```

Inside `AnimalStaticDetail`:

```ts
const trackAnimalShared = useUserStore((state) => state.trackAnimalShared);
useDeepAnimalExploration(animal.slug);
```

At the end of `handleShare`, after share/copy succeeds:

```ts
trackAnimalShared(animal.slug);
```

Ensure the `navigator.share` branch no longer returns before tracking. Use:

```ts
if (navigator.share) {
  await navigator.share({ url, title: name });
} else {
  await navigator.clipboard.writeText(url);
}
trackAnimalShared(animal.slug);
```

- [ ] **Step 3: Track scrollytelling exploration and share**

In `src/components/features/details/AnimalScrollytelling.tsx`, add:

```ts
import { useUserStore } from "@/store/userStore";
```

Inside `AnimalScrollytelling`:

```ts
const trackAnimalExplored = useUserStore((state) => state.trackAnimalExplored);
const trackAnimalShared = useUserStore((state) => state.trackAnimalShared);
const exploredRef = useRef(false);
```

In the existing `useMotionValueEvent` callback, after `setActiveIndex(idx);`:

```ts
if (!exploredRef.current && v >= 0.65) {
  exploredRef.current = true;
  trackAnimalExplored(animal.slug);
}
```

At the end of `handleShare`, after share/copy succeeds:

```ts
trackAnimalShared(animal.slug);
```

- [ ] **Step 4: Track sponsorship only after record creation**

Modify `SponsorshipModalProps` in `src/components/animal/SponsorshipModal.tsx`:

```ts
onSponsored?: (animalSlug: string) => void;
```

Destructure it:

```ts
onSponsored,
```

In `handleConfirmPayment`, track success only after `addDoc` succeeds:

```ts
let sponsorshipRecorded = false;

const db = getDb();
if (db) {
  try {
    await addDoc(collection(db, "sponsorships"), {
      userName: userName || "Anonymous",
      animalSlug: animal.slug,
      amount,
      certificateCode: code,
      message: message || null,
      createdAt: serverTimestamp(),
    });
    sponsorshipRecorded = true;
  } catch {
    // dev: continue even if Firestore write fails
  }
}

if (sponsorshipRecorded) {
  onSponsored?.(animal.slug);
}
```

- [ ] **Step 5: Pass sponsorship tracker from detail view**

In `src/components/features/details/AnimalDetailView.tsx`, add:

```ts
import { useUserStore } from "@/store/userStore";
```

Inside `AnimalDetailView`:

```ts
const trackAnimalSponsored = useUserStore((state) => state.trackAnimalSponsored);
```

On `SponsorshipModal`, add:

```tsx
onSponsored={trackAnimalSponsored}
```

- [ ] **Step 6: Track region exploration from animal CTA**

In `src/components/features/map/RegionSheet.tsx`, add:

```ts
import { useUserStore } from "@/store/userStore";
```

Inside `RegionSheet`:

```ts
const trackRegionExplored = useUserStore((state) => state.trackRegionExplored);
```

In `handleAnimalNavigate`, before `clearSelection()`:

```ts
if (selectedRegionSlug) {
  trackRegionExplored(selectedRegionSlug);
}
```

- [ ] **Step 7: Track partner park visit**

In `src/components/features/map/ParkSheet.tsx`, add:

```ts
import { useUserStore } from "@/store/userStore";
```

Inside `ParkSheet`:

```ts
const trackPartnerParkVisited = useUserStore((state) => state.trackPartnerParkVisited);
```

In `handleViewParkMap`, before `clearSelection()`:

```ts
trackPartnerParkVisited(park.slug);
```

- [ ] **Step 8: Run verification**

Run:

```powershell
npm run typecheck
npm run lint
npm test
```

Expected: PASS.

- [ ] **Step 9: Commit Task 7**

Run:

```powershell
git add src/hook/use-deep-animal-exploration.ts src/components/features/details/AnimalStaticDetail.tsx src/components/features/details/AnimalScrollytelling.tsx src/components/animal/SponsorshipModal.tsx src/components/features/details/AnimalDetailView.tsx src/components/features/map/RegionSheet.tsx src/components/features/map/ParkSheet.tsx
git commit -m "Track Passport exploration and conservation actions" -m "Constraint: Deep exploration should require meaningful interaction rather than page load alone." -m "Confidence: medium" -m "Scope-risk: moderate" -m "Tested: npm run typecheck; npm run lint; npm test"
```

Expected: commit succeeds.

---

### Task 8: Final Verification And Cleanup

**Files:**
- Review: `docs/superpowers/specs/2026-07-09-gamification-passport-design.md`
- Review: all files changed in Tasks 1-7
- Review: `firestore.rules`

- [ ] **Step 1: Check Firestore rules**

Run:

```powershell
Select-String -Path firestore.rules -Pattern "match /users/\\{uid\\}|request.auth.uid == uid|isAdmin" -Context 2,2
```

Expected: output includes:

```txt
match /users/{uid} {
  allow read, write: if request.auth != null && request.auth.uid == uid;
  allow read, write: if isAdmin();
}
```

If the existing rule is present, do not change `firestore.rules`.

- [ ] **Step 2: Run full static verification**

Run:

```powershell
npm run typecheck
npm run lint
npm test
```

Expected: PASS for all commands.

- [ ] **Step 3: Build the app**

Run:

```powershell
npm run build
```

Expected: PASS. If Firebase env is missing, the build should still pass because Firebase access is guarded by `isFirebaseConfigured()`.

- [ ] **Step 4: Start local dev server**

Run:

```powershell
npm run dev
```

Expected: dev server starts and prints a local URL, usually `http://localhost:3000`.

- [ ] **Step 5: Manual smoke test**

In the browser:

```txt
1. Open /vi/passport and confirm it renders with zero local progress.
2. Open an animal game route and complete a passing quiz.
3. Return to /vi/passport and confirm the stamp count and learning achievement progress changed.
4. Open /vi/quiz-personality, finish the quiz, and confirm unlock feedback appears.
5. Open /vi/map, click a region, click an animal, and confirm region exploration can progress.
6. Open a partner park from the map and confirm partner park achievement can progress.
7. If Firebase env and Google auth are configured, sign in from Passport and confirm sync state changes to synced.
```

Expected: no runtime error overlays, Passport remains usable while signed out, and sync CTA remains visible.

- [ ] **Step 6: Final status**

Run:

```powershell
git status --short
```

Expected: no tracked app/spec/plan changes remain. The `.superpowers/` visual companion directory may remain untracked if it was not intentionally added to `.gitignore`.
