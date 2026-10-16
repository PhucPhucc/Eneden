import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, before, beforeEach, test } from "node:test";

import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
  collection,
  connectFirestoreEmulator,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  terminate,
  Timestamp,
  updateDoc,
  where,
} from "firebase/firestore";

let env: RulesTestEnvironment;
const now = Timestamp.fromMillis(Date.now() - 5000);
const content = JSON.stringify({
  version: 1,
  doc: {
    type: "doc",
    content: [
      { type: "paragraph", content: [{ type: "text", text: "News content" }] },
    ],
  },
});
function article(slug: string, status = "draft") {
  return {
    slug,
    kind: "news",
    issue: null as number | null,
    status,
    titleVi: "Tin mới",
    excerptVi: "Mô tả",
    contentVi: content,
    coverImage: "https://res.cloudinary.com/demo/image/upload/test.jpg",
    coverAltVi: "Cánh rừng",
    author: "Eneden",
    createdAt: now,
    updatedAt: now,
    publishedAt: status === "published" ? now : null,
  };
}
before(async () => {
  const [host, port] = (
    process.env.FIRESTORE_EMULATOR_HOST ?? "127.0.0.1:8085"
  ).split(":");
  env = await initializeTestEnvironment({
    projectId: "demo-eneden-news",
    firestore: {
      host,
      port: Number(port),
      rules: readFileSync("firestore.rules", "utf8"),
    },
  });
});
beforeEach(async () => {
  await env.clearFirestore();
});
after(async () => {
  await env?.cleanup();
});

test("media can save incomplete drafts, publish, edit, unpublish and delete", async () => {
  const db = env.authenticatedContext("media", { media: true }).firestore();
  const ref = doc(db, "news", "story");
  await assertSucceeds(
    setDoc(ref, {
      slug: "story",
      status: "draft",
      createdAt: now,
      updatedAt: now,
      publishedAt: null,
    }),
  );
  await assertFails(updateDoc(ref, { status: "published", publishedAt: now }));
  await assertSucceeds(setDoc(ref, article("story", "published")));
  await assertSucceeds(updateDoc(ref, { titleVi: "Bản cập nhật" }));
  await assertFails(
    updateDoc(ref, {
      publishedAt: Timestamp.fromMillis(now.toMillis() - 1000),
    }),
  );
  await assertFails(updateDoc(ref, { slug: "changed" }));
  await assertSucceeds(updateDoc(ref, { status: "draft" }));
  await assertSucceeds(getDoc(ref));
  await assertSucceeds(deleteDoc(ref));
});

test("public can only query published stories; admin access does not affect public filters", async () => {
  const admin = env.authenticatedContext("admin", { admin: true }).firestore();
  await setDoc(doc(admin, "news", "draft"), article("draft"));
  await setDoc(
    doc(admin, "news", "published"),
    article("published", "published"),
  );
  const guest = env.unauthenticatedContext().firestore();
  await assertFails(getDoc(doc(guest, "news", "draft")));
  await assertFails(getDocs(collection(guest, "news")));
  const result = await assertSucceeds(
    getDocs(
      query(collection(guest, "news"), where("status", "==", "published")),
    ),
  );
  assert.deepEqual(
    result.docs.map((row) => row.id),
    ["published"],
  );
  await assertSucceeds(getDoc(doc(admin, "news", "draft")));
  await updateDoc(doc(admin, "news", "published"), { status: "draft" });
  assert.equal(
    (
      await getDocs(
        query(collection(guest, "news"), where("status", "==", "published")),
      )
    ).empty,
    true,
  );
});

test("media cannot modify other collections; partners and visitors cannot write news", async () => {
  const media = env.authenticatedContext("media", { media: true }).firestore();
  for (const path of [
    "animals",
    "regions",
    "parks",
    "parkAnimalRecords",
    "contactSubmissions",
  ]) {
    await assertFails(
      setDoc(doc(media, path, "example"), {
        title: "Forbidden",
        parkSlug: "example",
      }),
    );
  }
  const partner = env
    .authenticatedContext("partner", { partnerParkSlug: "park" })
    .firestore();
  await assertFails(setDoc(doc(partner, "news", "story"), article("story")));
  await assertSucceeds(
    setDoc(doc(partner, "parks", "park"), { title: "Own park" }),
  );
  await assertFails(
    setDoc(
      doc(env.unauthenticatedContext().firestore(), "news", "story"),
      article("story"),
    ),
  );
});

test("publication enforces cover image, dates, slug and complete translations", async () => {
  const db = env.authenticatedContext("media", { media: true }).firestore();
  const ref = doc(db, "news", "story");
  const data = article("story", "published");
  for (const changes of [
    { author: "" },
    { coverImage: "https://example.com/image.jpg" },
    { titleEn: "Partial" },
    { publishedAt: null },
    { slug: "other" },
    { status: "scheduled" },
    { createdAt: "invalid" },
  ]) {
    await assertFails(setDoc(ref, { ...data, ...changes }));
  }
  await assertSucceeds(
    setDoc(ref, {
      ...data,
      titleEn: "Story",
      excerptEn: "Summary",
      contentEn: content,
      coverAltEn: "Forest",
    }),
  );
});

test("bulletins need a whole issue number to publish; news carries none", async () => {
  const db = env.authenticatedContext("media", { media: true }).firestore();
  const ref = doc(db, "news", "ban-tin-ky-1");
  const bulletin = {
    ...article("ban-tin-ky-1", "published"),
    kind: "bulletin",
  };
  for (const changes of [
    { issue: null },
    { issue: 0 },
    { issue: 1.5 },
    { issue: "1" },
    { kind: "weekly", issue: 1 },
  ]) {
    await assertFails(setDoc(ref, { ...bulletin, ...changes }));
  }
  await assertSucceeds(
    setDoc(ref, { ...bulletin, status: "draft", publishedAt: null }),
  );
  await assertSucceeds(setDoc(ref, { ...bulletin, issue: 1 }));
  await assertFails(
    setDoc(doc(db, "news", "story"), { ...article("story"), issue: 3 }),
  );
});

test("actual public queries paginate tied dates without duplicates and return null after unpublishing", async () => {
  const admin = env.authenticatedContext("admin", { admin: true }).firestore();
  for (let i = 0; i < 21; i++) {
    const slug = `story-${String(i).padStart(2, "0")}`;
    await setDoc(doc(admin, "news", slug), article(slug, "published"));
  }
  await setDoc(doc(admin, "news", "hidden"), article("hidden"));
  process.env.NEXT_PUBLIC_FIREBASE_API_KEY = "demo-api-key";
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID = "demo-eneden-news";
  const { getDb } = await import("../src/lib/firebase");
  const db = getDb()!;
  const [host, port] = (
    process.env.FIRESTORE_EMULATOR_HOST ?? "127.0.0.1:8085"
  ).split(":");
  connectFirestoreEmulator(db, host, Number(port));
  try {
    const { getPublishedNews, getPublishedNewsBySlug } =
      await import("../src/lib/news");
    await setDoc(doc(admin, "news", "ban-tin-ky-1"), {
      ...article("ban-tin-ky-1", "published"),
      kind: "bulletin",
      issue: 1,
    });
    const first = await getPublishedNews("news");
    const second = await getPublishedNews("news", first.nextCursor);
    const third = await getPublishedNews("news", second.nextCursor);
    assert.deepEqual(
      [first.articles.length, second.articles.length, third.articles.length],
      [10, 9, 2],
    );
    assert.equal(third.nextCursor, null);
    const all = [...first.articles, ...second.articles, ...third.articles];
    assert.equal(new Set(all.map((row) => row.slug)).size, 21);
    assert.equal(first.articles[0].slug, "story-20");
    const bulletins = await getPublishedNews("bulletin");
    assert.deepEqual(
      bulletins.articles.map((row) => [row.slug, row.issue]),
      [["ban-tin-ky-1", 1]],
    );
    assert.equal(await getPublishedNewsBySlug("hidden"), null);
    assert.equal(await getPublishedNewsBySlug("absent"), null);
    assert.equal((await getPublishedNewsBySlug("story-20"))?.slug, "story-20");
    await updateDoc(doc(admin, "news", "story-20"), { status: "draft" });
    assert.equal(await getPublishedNewsBySlug("story-20"), null);
  } finally {
    await terminate(db);
  }
});
