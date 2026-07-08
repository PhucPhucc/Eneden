/**
 * Set Firebase Auth custom claim `partnerParkSlug` cho tài khoản đối tác vườn
 * (Giai đoạn 3) — giới hạn quyền CMS chỉ với dữ liệu của vườn được gán.
 *
 * Usage:
 *   npm run cms:set-partner -- partner@tramchim.gov.vn tram-chim
 *
 * Requires in .env.local (một trong hai):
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
  const parkSlug = process.argv[3]?.trim();

  if (!email || !parkSlug) {
    console.error(
      "Usage: npm run cms:set-partner -- partner@example.com <park-slug>",
    );
    process.exit(1);
  }

  initAdmin();

  const user = await getAuth().getUserByEmail(email);
  await getAuth().setCustomUserClaims(user.uid, { partnerParkSlug: parkSlug });

  console.log(
    `✓ Set partnerParkSlug="${parkSlug}" cho ${email} (uid: ${user.uid})`,
  );
  console.log("  Đăng xuất CMS và đăng nhập lại để token mới có hiệu lực.");
}

main().catch((error: unknown) => {
  console.error("Failed to set partner claim:", error);
  process.exit(1);
});
