import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { Timestamp } from "firebase/firestore";

import {
  buildUserProgressWritePayload,
  type FirestoreTimestampValue,
  readRemoteUserProgress,
  USER_PROGRESS_SCHEMA_VERSION,
} from "@/lib/user-progress-sync";

const serverTimestamp = {
  __timestamp: "server",
} as unknown as FirestoreTimestampValue;
const identity = {
  uid: "user-123",
  email: "user@example.com",
  displayName: "Explorer",
  photoURL: null,
};

test("user progress saves replace the whole doc inside a transaction", () => {
  const source = readFileSync(
    new URL("../../src/lib/user-progress-sync.ts", import.meta.url),
    "utf8",
  );

  assert.match(source, /runTransaction/);
  // A merge would keep pre-v3 fields, which the v3 rules reject.
  assert.doesNotMatch(source, /merge: true/);
  assert.doesNotMatch(source, /mergeFields/);
});

test("readRemoteUserProgress ignores docs from before schema v3", () => {
  assert.deepEqual(
    readRemoteUserProgress({
      stamps: ["quiz_seu-dau-do"],
      trackedActions: { exploredAnimalSlugs: ["seu-dau-do"] },
      events: ["explore:seu-dau-do"],
    }),
    { events: [] },
  );
  assert.deepEqual(readRemoteUserProgress(undefined), { events: [] });
  assert.deepEqual(
    readRemoteUserProgress({
      schemaVersion: USER_PROGRESS_SCHEMA_VERSION,
      events: ["share:ca-cat", "explore:seu-dau-do", "tarot_done"],
    }),
    { events: ["explore:seu-dau-do", "share:ca-cat"] },
  );
});

test("buildUserProgressWritePayload writes exactly the v3 keys", () => {
  const payload = buildUserProgressWritePayload(
    identity,
    { events: ["share:ca-cat", "share:ca-cat", "sponsor_ca-cat"] },
    { serverTimestamp },
  );

  assert.deepEqual(payload, {
    ...identity,
    schemaVersion: 3,
    events: ["share:ca-cat"],
    createdAt: serverTimestamp,
    updatedAt: serverTimestamp,
  });
});

test("createdAt carries over only from an existing v3 doc", () => {
  const createdAt = Timestamp.fromMillis(1_700_000_000_000);
  const progress = { events: [] };

  assert.equal(
    buildUserProgressWritePayload(identity, progress, {
      serverTimestamp,
      remote: { schemaVersion: 3, events: [], createdAt },
    }).createdAt,
    createdAt,
  );
  assert.equal(
    buildUserProgressWritePayload(identity, progress, {
      serverTimestamp,
      remote: { stamps: [], createdAt },
    }).createdAt,
    serverTimestamp,
  );
});
