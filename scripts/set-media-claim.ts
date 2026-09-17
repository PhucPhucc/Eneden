/** Usage: npm run cms:set-media -- email@example.com [--revoke] */
import { config as loadEnv } from "dotenv";
import { getAuth } from "firebase-admin/auth";

import { getAdminDb } from "../src/lib/firebase-admin";

loadEnv({ path: ".env.local" });
async function main() {
  const email = process.argv[2]?.trim();
  const option = process.argv[3];
  if (!email || (option && option !== "--revoke"))
    throw new Error(
      "Usage: npm run cms:set-media -- email@example.com [--revoke]",
    );
  // Initialise the same server-side Firebase Admin app used by the application.
  getAdminDb();
  const auth = getAuth();
  const user = await auth.getUserByEmail(email);
  const claims = { ...user.customClaims };
  if (option === "--revoke") delete claims.media;
  else claims.media = true;
  await auth.setCustomUserClaims(user.uid, claims);
  if (option === "--revoke") await auth.revokeRefreshTokens(user.uid);
  console.log(
    `${option === "--revoke" ? "Removed" : "Granted"} media access: ${email}. Đăng xuất và đăng nhập lại CMS để cập nhật token. Token cũ có thể còn hiệu lực tối đa khoảng một giờ.`,
  );
}
main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
