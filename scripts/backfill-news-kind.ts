/**
 * Marks every news document saved before the weekly bulletin existed as
 * regular news (`kind: "news"`, `issue: null`), so the kind-filtered public
 * queries keep finding them. Safe to run again: documents with a kind are
 * left untouched.
 *
 * Usage: npm run news:backfill-kind
 */
import { config as loadEnv } from "dotenv";

import { getAdminDb } from "../src/lib/firebase-admin";

loadEnv({ path: ".env.local" });
async function main() {
  const db = getAdminDb();
  const snapshot = await db.collection("news").get();
  const missing = snapshot.docs.filter((row) => !row.get("kind"));
  for (let i = 0; i < missing.length; i += 400) {
    const batch = db.batch();
    for (const row of missing.slice(i, i + 400))
      batch.update(row.ref, { kind: "news", issue: null });
    await batch.commit();
  }
  console.log(
    `Đã gán kind = "news" cho ${missing.length}/${snapshot.size} bài viết.`,
  );
}
main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
