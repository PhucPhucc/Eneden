import type { User } from "firebase/auth";
import {
  doc,
  type DocumentData,
  getDoc,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";

import { getDb } from "@/lib/firebase";
import { mergeUserProgress, normalizeUserProgress } from "@/lib/gamification";
import type { UserGamificationProgress } from "@/types/gamification";

const USERS_COLLECTION = "users";

export type FirestoreTimestampValue = ReturnType<typeof serverTimestamp>;

interface UserProgressIdentity {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

interface BuildUserProgressWritePayloadOptions {
  isNewUser: boolean;
  serverTimestamp: FirestoreTimestampValue;
  createdAt?: unknown;
}

interface UserProgressWritePayload {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  stamps: string[];
  achievements: string[];
  discountCodes: string[];
  trackedActions: UserGamificationProgress["trackedActions"];
  updatedAt: FirestoreTimestampValue;
  createdAt?: FirestoreTimestampValue;
}

export interface SyncedUserProgress {
  progress: UserGamificationProgress;
  existed: boolean;
}

const toUserDocIdentity = (user: User): UserProgressIdentity => ({
  uid: user.uid,
  email: user.email,
  displayName: user.displayName,
  photoURL: user.photoURL,
});

export const buildUserProgressWritePayload = (
  user: UserProgressIdentity,
  progress: UserGamificationProgress,
  options: BuildUserProgressWritePayloadOptions,
): UserProgressWritePayload => {
  const normalized = normalizeUserProgress(progress);
  const payload: UserProgressWritePayload = {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
    stamps: normalized.stamps,
    achievements: normalized.achievements,
    discountCodes: normalized.discountCodes,
    trackedActions: normalized.trackedActions,
    updatedAt: options.serverTimestamp,
  };

  if (options.isNewUser) {
    payload.createdAt = options.serverTimestamp;
  }

  return payload;
};

const getUserProgressDocRef = (uid: string) => {
  const db = getDb();

  if (!db) {
    throw new Error("Firestore is not configured");
  }

  return doc(db, USERS_COLLECTION, uid);
};

const normalizeUserProgressDoc = (value: DocumentData | undefined) =>
  normalizeUserProgress(value ?? {});

export const mergeRemoteUserProgressForSave = (
  localProgress: UserGamificationProgress,
  remoteProgress: unknown,
): UserGamificationProgress =>
  mergeUserProgress(localProgress, normalizeUserProgress(remoteProgress));

export async function mergeAndSaveUserProgress(
  user: User,
  localProgress: UserGamificationProgress,
): Promise<SyncedUserProgress> {
  const userRef = getUserProgressDocRef(user.uid);
  const snapshot = await getDoc(userRef);
  const existed = snapshot.exists();
  const remoteProgress = snapshot.exists()
    ? normalizeUserProgressDoc(snapshot.data())
    : normalizeUserProgress({});
  const mergedProgress = mergeUserProgress(localProgress, remoteProgress);

  await setDoc(
    userRef,
    buildUserProgressWritePayload(toUserDocIdentity(user), mergedProgress, {
      isNewUser: !snapshot.exists(),
      serverTimestamp: serverTimestamp(),
      createdAt: snapshot.data()?.createdAt,
    }),
    { merge: true },
  );

  return { progress: mergedProgress, existed };
}

export async function saveUserProgress(
  user: User,
  progress: UserGamificationProgress,
): Promise<UserGamificationProgress> {
  const userRef = getUserProgressDocRef(user.uid);
  const snapshot = await getDoc(userRef);
  const progressToSave = snapshot.exists()
    ? mergeRemoteUserProgressForSave(progress, snapshot.data())
    : normalizeUserProgress(progress);

  await setDoc(
    userRef,
    buildUserProgressWritePayload(toUserDocIdentity(user), progressToSave, {
      isNewUser: false,
      serverTimestamp: serverTimestamp(),
    }),
    { merge: true },
  );

  return progressToSave;
}
