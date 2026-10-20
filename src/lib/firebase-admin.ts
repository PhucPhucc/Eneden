import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { cert, getApp, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

/** The Firebase Admin service account; also used for Google Sheets. */
export function loadServiceAccount(): Record<string, unknown> {
  const inline = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (inline) {
    return JSON.parse(inline) as Record<string, unknown>;
  }

  const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
  if (serviceAccountPath) {
    const filePath = resolve(process.cwd(), serviceAccountPath);
    return JSON.parse(readFileSync(filePath, "utf8")) as Record<
      string,
      unknown
    >;
  }

  throw new Error(
    "Firebase Admin: Thiếu FIREBASE_SERVICE_ACCOUNT_JSON hoặc FIREBASE_SERVICE_ACCOUNT_PATH.",
  );
}

function getAdminApp() {
  if (getApps().length > 0) return getApp();

  return initializeApp({
    credential: cert(loadServiceAccount() as Parameters<typeof cert>[0]),
  });
}

export function getAdminDb() {
  return getFirestore(getAdminApp());
}

export function getAdminAuth() {
  return getAuth(getAdminApp());
}
