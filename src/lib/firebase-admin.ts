import { cert, getApp, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

function getAdminApp() {
  if (getApps().length > 0) return getApp();

  const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

  if (serviceAccountPath) {
    // Dùng file JSON service account (local dev & seed scripts)
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const serviceAccount = require(`${process.cwd()}/${serviceAccountPath}`);
    return initializeApp({ credential: cert(serviceAccount) });
  }

  if (projectId) {
    // Dùng Application Default Credentials (Vercel / Cloud Run)
    return initializeApp({ projectId });
  }

  throw new Error(
    "Firebase Admin: Thiếu cấu hình service account hoặc projectId.",
  );
}

export function getAdminDb() {
  return getFirestore(getAdminApp());
}
