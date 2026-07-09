import assert from "node:assert/strict";
import test from "node:test";

import { createEmptyTrackedActions } from "@/lib/gamification";
import {
  buildUserProgressWritePayload,
  type FirestoreTimestampValue,
} from "@/lib/user-progress-sync";

const timestamp = (label: string): FirestoreTimestampValue =>
  ({ __timestamp: label }) as unknown as FirestoreTimestampValue;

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
