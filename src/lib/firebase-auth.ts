import { type Auth, getAuth } from "firebase/auth";

import { initFirebase } from "@/lib/firebase";

let auth: Auth | null = null;

export function getFirebaseAuth(): Auth | null {
  const app = initFirebase();
  if (!app) return null;
  if (!auth) auth = getAuth(app);
  return auth;
}
