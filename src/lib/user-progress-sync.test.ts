import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { createEmptyTrackedActions } from "@/lib/gamification";
import {
  buildUserProgressWritePayload,
  type FirestoreTimestampValue,
  mergeRemoteUserProgressForSave,
} from "@/lib/user-progress-sync";

const timestamp = (label: string): FirestoreTimestampValue =>
  ({ __timestamp: label }) as unknown as FirestoreTimestampValue;

test("user progress saves use Firestore transactions for concurrent remote merges", () => {
  const source = readFileSync(
    new URL("./user-progress-sync.ts", import.meta.url),
    "utf8",
  );

  assert.match(source, /runTransaction/);
  assert.doesNotMatch(source, /saveUserProgress[\s\S]+getDoc\(userRef\)/);
});

test("buildUserProgressWritePayload preserves discount codes and only sets createdAt for new users", () => {
  const serverTimestamp = timestamp("server");
  const existingCreatedAt = timestamp("existing");
  const payload = buildUserProgressWritePayload(
    {
      uid: "user-123",
      email: "user@example.com",
      displayName: "Explorer",
      photoURL: "https://example.com/avatar.png",
    },
    {
      stamps: ["quiz_seu-dau-do"],
      achievements: ["first_lesson"],
      discountCodes: ["LOCAL10", "REMOTE10"],
      trackedActions: {
        ...createEmptyTrackedActions(),
        completedGameIds: ["quiz_seu-dau-do"],
      },
    },
    {
      isNewUser: true,
      serverTimestamp,
      createdAt: existingCreatedAt,
    },
  );

  assert.deepEqual(payload, {
    uid: "user-123",
    email: "user@example.com",
    displayName: "Explorer",
    photoURL: "https://example.com/avatar.png",
    stamps: ["quiz_seu-dau-do"],
    achievements: ["first_deep_observation", "first_lesson"],
    discountCodes: ["LOCAL10", "REMOTE10"],
    trackedActions: {
      completedGameIds: ["quiz_seu-dau-do"],
      exploredAnimalSlugs: ["seu-dau-do"],
      exploredRegionSlugs: [],
      visitedParkSlugs: [],
      sharedAnimalSlugs: [],
      sponsoredAnimalSlugs: [],
      completedPersonalityQuiz: false,
      syncedPassport: false,
    },
    updatedAt: serverTimestamp,
    createdAt: serverTimestamp,
  });

  const existingPayload = buildUserProgressWritePayload(
    {
      uid: "user-123",
      email: null,
      displayName: null,
      photoURL: null,
    },
    {
      stamps: [],
      achievements: ["passport_synced"],
      discountCodes: ["KEEP10"],
      trackedActions: {
        ...createEmptyTrackedActions(),
        syncedPassport: true,
      },
    },
    {
      isNewUser: false,
      serverTimestamp,
      createdAt: existingCreatedAt,
    },
  );

  assert.equal("createdAt" in existingPayload, false);
  assert.deepEqual(existingPayload.discountCodes, ["KEEP10"]);
  assert.deepEqual(existingPayload.trackedActions, {
    completedGameIds: [],
    exploredAnimalSlugs: [],
    exploredRegionSlugs: [],
    visitedParkSlugs: [],
    sharedAnimalSlugs: [],
    sponsoredAnimalSlugs: [],
    completedPersonalityQuiz: false,
    syncedPassport: true,
  });
});

test("mergeRemoteUserProgressForSave preserves remote progress before writing local saves", () => {
  const merged = mergeRemoteUserProgressForSave(
    {
      stamps: ["quiz_seu-dau-do"],
      achievements: [],
      discountCodes: ["LOCAL10"],
      trackedActions: {
        ...createEmptyTrackedActions(),
        completedGameIds: ["quiz_seu-dau-do"],
      },
    },
    {
      stamps: ["share_ca-cat"],
      achievements: [],
      discountCodes: ["REMOTE10"],
      trackedActions: {
        ...createEmptyTrackedActions(),
        sharedAnimalSlugs: ["ca-cat"],
      },
    },
  );

  assert.deepEqual(merged.stamps, ["quiz_seu-dau-do", "share_ca-cat"]);
  assert.deepEqual(merged.discountCodes, ["LOCAL10", "REMOTE10"]);
  assert.deepEqual(merged.trackedActions.completedGameIds, ["quiz_seu-dau-do"]);
  assert.deepEqual(merged.trackedActions.sharedAnimalSlugs, ["ca-cat"]);
  assert.deepEqual(merged.achievements, [
    "first_deep_observation",
    "first_lesson",
    "first_signal_boost",
  ]);
});
