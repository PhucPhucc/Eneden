/**
 * Set Firebase Auth custom claim `admin: true` for CMS access.
 *
 * Usage:
 *   npm run cms:set-admin -- tvphuc.11thd@gmail.com
 *
 * Requires in .env.local (one of):
 *   FIREBASE_SERVICE_ACCOUNT_PATH=./firebase-adminsdk.json
 *   FIREBASE_SERVICE_ACCOUNT_JSON={"type":"service_account",...}
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { config as loadEnv } from "dotenv";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

loadEnv({ path: ".env.local" });

function loadServiceAccount(): Record<string, unknown> {
  const inline = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (inline) {
    return JSON.parse(inline) as Record<string, unknown>;
  }

  const filePath = resolve(
    process.cwd(),
    process.env.FIREBASE_SERVICE_ACCOUNT_PATH ?? "./firebase-adminsdk.json",
  );

  return JSON.parse(readFileSync(filePath, "utf8")) as Record<string, unknown>;
}

function initAdmin() {
  if (getApps().length > 0) return;

  initializeApp({
    credential: cert(loadServiceAccount() as Parameters<typeof cert>[0]),
  });
}

async function main() {
  const email = process.argv[2]?.trim();

  if (!email) {
    console.error("Usage: npm run cms:set-admin -- your@gmail.com");
    process.exit(1);
  }

  initAdmin();

  const user = await getAuth().getUserByEmail(email);
  await getAuth().setCustomUserClaims(user.uid, { admin: true });

  console.log(`✓ Set admin claim for ${email} (uid: ${user.uid})`);
  console.log("  Đăng xuất CMS và đăng nhập lại để token mới có hiệu lực.");
}

main().catch((error: unknown) => {
  console.error("Failed to set admin claim:", error);
  process.exit(1);
});
