import type { User } from "firebase/auth";
import {
  doc,
  type Firestore,
  runTransaction,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";

import { getDb } from "@/lib/firebase";
import { mergeUserProgress, normalizeUserProgress } from "@/lib/gamification";
import type { UserProgress } from "@/types/gamification";

const USERS_COLLECTION = "users";

/** Docs without this version (every pre-redesign passport) are ignored. */
export const USER_PROGRESS_SCHEMA_VERSION = 3;

export type FirestoreTimestampValue = ReturnType<typeof serverTimestamp>;

interface UserProgressIdentity {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

interface BuildUserProgressWritePayloadOptions {
  serverTimestamp: FirestoreTimestampValue;
  /** The stored doc, used to carry `createdAt` forward from a v3 doc. */
  remote?: unknown;
}

export interface UserProgressWritePayload {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  schemaVersion: typeof USER_PROGRESS_SCHEMA_VERSION;
  events: string[];
  createdAt: unknown;
  updatedAt: FirestoreTimestampValue;
}

export interface SyncedUserProgress {
  progress: UserProgress;
  existed: boolean;
}

const isCurrentSchema = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" &&
  value !== null &&
  "schemaVersion" in value &&
  value.schemaVersion === USER_PROGRESS_SCHEMA_VERSION;

export const readRemoteUserProgress = (value: unknown): UserProgress =>
  isCurrentSchema(value)
    ? normalizeUserProgress(value)
    : normalizeUserProgress({});

const toUserDocIdentity = (user: User): UserProgressIdentity => ({
  uid: user.uid,
  email: user.email,
  displayName: user.displayName,
  photoURL: user.photoURL,
});

/**
 * The complete user doc. It is written with a plain `set` (no merge) so that
 * fields from older progress shapes are removed, which the rules require.
 */
export const buildUserProgressWritePayload = (
  user: UserProgressIdentity,
  progress: UserProgress,
  options: BuildUserProgressWritePayloadOptions,
): UserProgressWritePayload => {
  const createdAt =
    isCurrentSchema(options.remote) &&
    options.remote.createdAt instanceof Timestamp
      ? options.remote.createdAt
      : options.serverTimestamp;

  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
    schemaVersion: USER_PROGRESS_SCHEMA_VERSION,
    events: normalizeUserProgress(progress).events,
    createdAt,
    updatedAt: options.serverTimestamp,
  };
};

const getDbOrThrow = (): Firestore => {
  const db = getDb();

  if (!db) {
    throw new Error("Firestore is not configured");
  }

  return db;
};

const getUserProgressDocRef = (db: Firestore, uid: string) =>
  doc(db, USERS_COLLECTION, uid);

export async function mergeAndSaveUserProgress(
  user: User,
  localProgress: UserProgress,
): Promise<SyncedUserProgress> {
  const db = getDbOrThrow();
  const userRef = getUserProgressDocRef(db, user.uid);

  return runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(userRef);
    const remote = snapshot.data();
    const progress = mergeUserProgress(
      normalizeUserProgress(localProgress),
      readRemoteUserProgress(remote),
    );

    transaction.set(
      userRef,
      buildUserProgressWritePayload(toUserDocIdentity(user), progress, {
        serverTimestamp: serverTimestamp(),
        remote,
      }),
    );

    return { progress, existed: snapshot.exists() };
  });
}

export async function saveUserProgress(
  user: User,
  localProgress: UserProgress,
): Promise<UserProgress> {
  const { progress } = await mergeAndSaveUserProgress(user, localProgress);

  return progress;
}
