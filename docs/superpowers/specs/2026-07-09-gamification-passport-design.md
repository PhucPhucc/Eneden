# Gamification Passport Design

Date: 2026-07-09
Status: Approved design draft, pending user review
Project: Eneden

## Goal

Build the first real Passport gamification system for Eneden. The system should let guests collect local stamps immediately, let signed-in users sync Passport progress with Firebase, and expose achievements as collection/progress badges rather than monetary rewards.

The MVP should feel meaningful without turning the app into a full game platform. It will extend the existing local `userStore`, game quiz flows, personality quiz, sponsorship modal, map interactions, and future Passport page.

## Confirmed Product Decisions

- Storage model: hybrid.
- Anonymous users: progress is saved locally with Zustand persistence.
- Signed-in users: progress is merged into Firestore `users/{uid}`.
- Stamp vs achievement: stamps are collectible activity marks; achievements are larger progress milestones.
- Achievement rewards: no real rewards in this MVP.
- Achievement source: static typed config in code, not FireCMS.
- Exploration tracking: only deep interaction counts, not page views alone.
- Rarity: `common`, `rare`, `epic`.
- Passport UI: dashboard layout with stamps, achievements, and sync status visible together.
- Login UX: Passport works without login, but shows a prominent Google sync CTA.
- Sponsorship achievements: unlock after a `sponsorships` record is successfully created.
- Implementation approach: Lean Hybrid.

## Scope

In scope:

- Add `/[locale]/passport`.
- Add static gamification definitions in `src/data/gamification.ts`.
- Add typed user gamification state and helpers.
- Extend local Zustand state to track stamps, achievements, and tracked actions.
- Add Google login/logout CTA in Passport.
- Merge local progress with Firestore `users/{uid}` after login.
- Sync future local unlocks to Firestore while signed in.
- Add unlock feedback with queued toast/overlay behavior.
- Track existing game completion, personality quiz completion, share actions, sponsorship success, and deep exploration signals where the current UI exposes reliable hooks.
- Update Firestore user schema expectations and rules where needed.
- Add focused tests for merge logic and achievement calculation.

Out of scope:

- Level system.
- Reward coupons from achievements.
- Shop integration.
- Mini profile in navigation.
- Full event ledger.
- Admin/CMS management for achievements.
- Payment confirmation workflow for sponsorships.
- Analytics-grade audit logs.

## Data Model

### Static Definitions

Create `src/data/gamification.ts` with typed definitions.

Core types:

```ts
export type StampCategory = "learning" | "exploration" | "conservation";

export type AchievementCategory =
  | "learning"
  | "exploration"
  | "conservation"
  | "community";

export type AchievementRarity = "common" | "rare" | "epic";

export interface StampDefinition {
  id: string;
  category: StampCategory;
  titleVi: string;
  titleEn: string;
  descriptionVi: string;
  descriptionEn: string;
  sourceType: "animal_game" | "personality_quiz" | "exploration" | "share" | "sponsorship";
  animalSlug?: string;
}

export interface AchievementDefinition {
  id: string;
  category: AchievementCategory;
  rarity: AchievementRarity;
  titleVi: string;
  titleEn: string;
  descriptionVi: string;
  descriptionEn: string;
  target: number;
  metric:
    | "completed_games"
    | "completed_personality_quiz"
    | "explored_animals"
    | "explored_regions"
    | "visited_partner_parks"
    | "shared_animals"
    | "sponsored_animals"
    | "synced_passport"
    | "stamps_collected";
}
```

Achievement progress is derived from tracked user actions. It should not be stored as a separate mutable Firestore number.

Animal-specific stamps should not make the app brittle when CMS content changes. For the MVP, static config may include known special stamps and generic stamp templates, while game/share/sponsorship/exploration stamps for animals can be derived from the current animal data plus stable stamp ID rules. Achievement definitions remain static and typed.

### User Progress State

Extend the user state around this shape:

```ts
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

export interface UserGamificationState {
  stamps: string[];
  achievements: string[];
  trackedActions: TrackedActions;
}
```

Firestore `users/{uid}` should include:

```ts
{
  uid: string,
  email: string,
  displayName: string,
  photoURL?: string,
  stamps: string[],
  achievements: string[],
  trackedActions: TrackedActions,
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

Existing `discountCodes` may remain for backward compatibility, but this MVP must not mint new discount codes from achievements.

## Achievement Set

Initial target: 12 achievements.

Learning:

- `first_lesson`: complete any animal game, common.
- `field_scholar`: complete 3 animal games, rare.
- `spirit_animal`: complete the personality quiz, common.

Exploration:

- `first_deep_observation`: deeply explore 1 animal page, common.
- `wetland_pathfinder`: deeply explore 5 animal pages, rare.
- `delta_cartographer`: deeply explore 3 regions, rare.
- `partner_park_visitor`: interact with a partner park entry/detail, common.

Conservation:

- `first_signal_boost`: share 1 animal, common.
- `community_signal`: share 3 animals, rare.
- `first_sponsor_record`: create 1 sponsorship record, rare.

Community:

- `passport_synced`: sign in and sync Passport with Google, common.
- `stamp_collector`: collect 5 stamps, epic.

These IDs should be stable. UI copy can be refined during implementation, but logic thresholds should stay as above for the MVP.

## Unlock Flow

Existing components should stop thinking directly in terms of only `addStamp(stampId)` and instead call intent-level actions:

- `completeAnimalGame({ animalSlug, gameType })`
- `completePersonalityQuiz()`
- `trackAnimalExplored(animalSlug)`
- `trackRegionExplored(regionSlug)`
- `trackPartnerParkVisited(parkSlug)`
- `trackAnimalShared(animalSlug)`
- `trackAnimalSponsored(animalSlug)`
- `trackPassportSynced()`

The store receives the action, updates `trackedActions`, derives newly unlocked stamps, derives newly unlocked achievements, and returns/enqueues unlock notifications.

Stamp examples:

- Animal quiz: `quiz_${animalSlugWithUnderscores}`
- Matching game: `matching_${animalSlugWithUnderscores}`
- Personality quiz: `personality_quiz`
- Deep animal exploration: `explore_${animalSlugWithUnderscores}`
- Share: `share_${animalSlugWithUnderscores}`
- Sponsorship: `sponsor_${animalSlugWithUnderscores}`

Achievement unlocks are recalculated after every tracked action. The algorithm compares derived unlocks with `state.achievements` and appends only new IDs.

## Deep Exploration Rules

Animal detail counts as deep exploration when one of these occurs:

- User scrolls through roughly 65 percent of the animal detail content.
- User completes that animal's game.
- User successfully shares that animal.
- User successfully creates a sponsorship record for that animal.
- User uses an existing reliable primary interaction hook such as opening 3D/gallery, if that hook is already available without heavy refactor.

Region/map exploration counts when the user does more than just load the map:

- Opens a region and interacts with a clear CTA such as animal detail, tour, or park link.
- Opens a partner park quick view or detail from the map.

If a reliable hook does not exist in the current component, implementation should add the smallest local callback needed. It should not introduce a full analytics/event bus.

## UI Design

Add `/[locale]/passport` using the Dashboard Passport direction.

Top-level layout:

- Header: "Explorer Passport", total stamps, total achievements, sync status.
- Sync panel: Google login CTA when signed out, user identity and logout/sync status when signed in.
- Stamp collection: responsive grid of unlocked and locked stamps.
- Achievements: grouped by Learning, Exploration, Conservation, Community.
- Achievement card: title, description, rarity, progress bar, locked/unlocked state.

No coupon or discount UI should be shown as an achievement reward in this MVP.

UI should follow the existing Tailwind v4, Next.js App Router, `next-intl`, and lucide icon patterns. No CSS modules or inline style should be added to product code.

## Unlock Feedback

Add a small client-side unlock feedback component mounted in the locale layout or a provider.

Behavior:

- Stamp unlocks show a small toast.
- Common achievement unlocks show a toast.
- Rare/epic achievements show a light overlay.
- Notifications are queued so multiple unlocks do not appear at once.
- Feedback should be dismissible and should not block the game result screen permanently.

## Auth And Firestore Sync

Use existing Firebase setup from `src/lib/firebase.ts`.

Add a lightweight auth hook/provider:

- Listen to Firebase auth state.
- Provide `user`, `isLoading`, `signInWithGoogle`, `signOut`.
- If Firebase is not configured, Passport still works locally and shows sync unavailable.

Merge flow after login:

1. Read local progress from Zustand.
2. Read remote `users/{uid}` if it exists.
3. Merge arrays by union.
4. Merge booleans with OR.
5. Recalculate achievements from merged tracked actions and stamps.
6. Write merged document to Firestore with `updatedAt`.
7. Update local store with merged result.
8. Mark `syncedPassport` and recalculate achievement unlocks.

While signed in, future progress writes should update local state immediately, then sync Firestore best-effort. A sync failure should not erase local progress.

## Firestore Rules

Existing rule shape is acceptable:

```txt
match /users/{uid} {
  allow read, write: if request.auth != null && request.auth.uid == uid;
  allow read, write: if isAdmin();
}
```

Implementation may keep this rule unless stricter field validation is added. If rules are changed, they must preserve the contract that only the user or admin can read/write that user's Passport progress.

## Error Handling

- Firebase unavailable: local Passport remains usable.
- Login popup cancelled: show non-blocking feedback and keep local state.
- Firestore write fails: keep local progress and show sync failure state.
- Remote document missing: create it from local state plus auth profile.
- Existing old local state missing `trackedActions`: migrate to defaults.
- Existing user doc missing `trackedActions`: treat missing fields as empty defaults.
- Duplicate unlock action: no duplicate stamps or achievements.

## Testing And Verification

Add focused tests for pure logic:

- Merge local and remote progress.
- Derive achievement progress from tracked actions.
- Unlock new achievements without duplicating old ones.
- Migrate old persisted state with only `stamps` and `discountCodes`.

Run verification after implementation:

- `npm run typecheck`
- `npm run lint`
- Existing test command, currently `npm test`, if available and stable.
- Targeted manual smoke test:
  - Complete a game while signed out.
  - Open Passport and see local stamp/progress.
  - Sign in with Google and verify merge/sync behavior.
  - Complete personality quiz and see unlock feedback.
  - Create sponsorship record and see conservation achievement progress.

## Implementation Notes

Keep the first implementation conservative:

- Reuse existing `userStore` instead of replacing it.
- Keep gamification logic in pure helper functions where possible.
- Keep Firebase sync behind small functions/hooks so Passport UI does not own merge details.
- Do not refactor unrelated map, animal detail, or sponsorship UI beyond adding narrow tracking callbacks.
- Keep FireCMS out of this MVP.

## Acceptance Criteria

- Guest users can collect stamps and achievements locally.
- Passport page displays stamp collection, achievement progress, and sync status.
- Google sign-in CTA merges local progress with Firestore `users/{uid}`.
- Existing quiz and matching game flows still award the right stamp.
- Personality quiz awards its stamp/action once.
- Sponsorship success tracks conservation progress after record creation.
- Share/deep exploration actions can unlock relevant achievements.
- No achievement produces a coupon or monetary reward.
- Typecheck and lint pass, or any verification gap is explicitly reported.
