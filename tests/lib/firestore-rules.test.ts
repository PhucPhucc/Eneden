import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const rulesSource = (): string =>
  readFileSync(new URL("../../firestore.rules", import.meta.url), "utf8");

const getUsersMatchBlock = (rules: string): string => {
  const marker = "match /users/{uid} {";
  const start = rules.indexOf(marker);

  assert.notEqual(start, -1);

  const afterMarker = start + marker.length;
  const end = rules.indexOf("\n    }", afterMarker);

  assert.notEqual(end, -1);

  return rules.slice(afterMarker, end);
};

test("Firestore user progress writes are owner-scoped and schema-validated", () => {
  const rules = rulesSource();
  const usersBlock = getUsersMatchBlock(rules);

  assert.match(rules, /function isOwner\(uid\)/);
  assert.match(rules, /function isUserProgressDoc\(uid\)/);
  assert.match(rules, /request\.resource\.data\.uid\s*==\s*uid/);
  assert.match(rules, /request\.resource\.data\.keys\(\)\.hasOnly\(\[/);
  assert.match(usersBlock, /allow read: if isOwner\(uid\) \|\| isAdmin\(\);/);
  assert.match(
    usersBlock,
    /allow create, update: if isOwner\(uid\) && isUserProgressDoc\(uid\);/,
  );
  assert.match(usersBlock, /allow delete: if isOwner\(uid\) \|\| isAdmin\(\);/);
  assert.match(usersBlock, /allow write: if isAdmin\(\);/);
  assert.doesNotMatch(
    usersBlock,
    /allow read, write: if request\.auth != null && request\.auth\.uid == uid;/,
  );
});

const getUserProgressFunction = (rules: string): string => {
  const start = rules.indexOf("function isUserProgressDoc(uid) {");

  assert.notEqual(start, -1);

  return rules.slice(start, rules.indexOf("\n    }", start));
};

const V3_USER_KEYS = [
  "uid",
  "email",
  "displayName",
  "photoURL",
  "schemaVersion",
  "events",
  "createdAt",
  "updatedAt",
];

test("Firestore user progress rules accept exactly the v3 passport doc", () => {
  const body = getUserProgressFunction(rulesSource());

  for (const clause of ["hasAll", "hasOnly"]) {
    const keys = body.match(
      new RegExp(`keys\\(\\)\\.${clause}\\(\\[([\\s\\S]*?)\\]\\)`),
    );
    assert.ok(keys, clause);
    assert.deepEqual(
      [...keys[1].matchAll(/"([^"]+)"/g)].map((match) => match[1]),
      V3_USER_KEYS,
    );
  }

  assert.match(body, /request\.resource\.data\.schemaVersion == 3/);
  assert.match(body, /request\.resource\.data\.events is list/);
  assert.match(body, /request\.resource\.data\.events\.size\(\) <= 5000/);
  assert.match(body, /request\.resource\.data\.createdAt is timestamp &&/);
  assert.match(body, /request\.resource\.data\.updatedAt is timestamp;/);
});

test("Firestore rules drop pre-v3 progress fields and sponsorship data", () => {
  const rules = rulesSource();

  for (const retired of [
    "trackedActions",
    "stamps",
    "achievements",
    "achievementIds",
    "discountCodes",
    "sponsoredAnimalSlugs",
  ]) {
    assert.doesNotMatch(rules, new RegExp(`"${retired}"`));
  }

  assert.doesNotMatch(rules, /isTrackedActionsMap/);
  assert.doesNotMatch(rules, /match \/sponsorships\//);
  assert.doesNotMatch(rules, /match \/cassoWebhookLogs\//);
});

test("bus trip completions and ticket counter are server-only", () => {
  const rules = rulesSource();
  const start = rules.indexOf("match /busTrip/{eventCode} {");
  assert.notEqual(start, -1);
  const block = rules.slice(start, rules.indexOf("\n    }\n", start));
  assert.match(block, /allow read: if true;\n\s+allow write: if isAdmin\(\);/);
  const child = (name: string) => {
    const at = block.indexOf(`match /${name} {`);
    assert.notEqual(at, -1, name);
    return block.slice(at, block.indexOf("\n      }", at));
  };
  // Only the API creates completions; admins may delete test runs.
  assert.match(
    child("completions/{ticketId}"),
    /allow read: if true;[\s\S]*allow create, update: if false;\s+allow delete: if isAdmin\(\);/,
  );
  assert.match(
    child("stats/{document}"),
    /allow read: if true;\s+allow write: if false;/,
  );
  assert.match(
    block.slice(block.indexOf("match /species/{slug} {")),
    /allow write: if isAdmin\(\);/,
  );
});

const PRODUCT_KEYS = [
  "slug",
  "status",
  "nameVi",
  "nameEn",
  "taglineVi",
  "taglineEn",
  "descriptionVi",
  "descriptionEn",
  "price",
  "compareAtPrice",
  "images",
  "variantLabelVi",
  "variantLabelEn",
  "variants",
  "inStock",
  "sortOrder",
  "createdAt",
  "updatedAt",
];

test("shop combos follow the product rules", () => {
  const rules = rulesSource();
  const start = rules.indexOf("match /bundles/{slug} {");
  assert.notEqual(start, -1);
  const block = rules.slice(start, rules.indexOf("\n    }", start));
  assert.match(
    block,
    /allow read: if resource\.data\.status == "published" \|\| isAdmin\(\);/,
  );
  assert.match(block, /allow create: if isAdmin\(\) && validBundle\(slug\);/);
  const fn = rules.indexOf("function validBundle(slug) {");
  const body = rules.slice(fn, rules.indexOf("\n    }", fn));
  assert.match(
    body,
    /data\.productSlugs is list && data\.productSlugs\.size\(\) <= 5/,
  );
  assert.match(body, /data\.price is number && data\.price >= 0/);
});

test("shop products are public when published and admin-only to write", () => {
  const rules = rulesSource();
  const marker = "match /products/{slug} {";
  const start = rules.indexOf(marker);
  assert.notEqual(start, -1);
  const block = rules.slice(start, rules.indexOf("\n    }", start));
  assert.match(
    block,
    /allow read: if resource\.data\.status == "published" \|\| isAdmin\(\);/,
  );
  assert.match(block, /allow create: if isAdmin\(\) && validProduct\(slug\);/);
  assert.match(
    block,
    /allow update: if isAdmin\(\) && validProduct\(slug\) &&\s+request\.resource\.data\.createdAt == resource\.data\.createdAt;/,
  );
  assert.match(block, /allow delete: if isAdmin\(\);/);
  assert.doesNotMatch(block, /isMedia\(\)/);

  const fn = rules.indexOf("function validProduct(slug) {");
  assert.notEqual(fn, -1);
  const body = rules.slice(fn, rules.indexOf("\n    }", fn));
  const keys = body.match(/keys\(\)\.hasOnly\(\[([\s\S]*?)\]\)/);
  assert.ok(keys);
  assert.deepEqual(
    [...keys[1].matchAll(/"([^"]+)"/g)].map((match) => match[1]),
    PRODUCT_KEYS,
  );
  assert.match(body, /data\.price is number && data\.price >= 0/);
  assert.match(body, /data\.status in \["draft", "published"\]/);
  assert.match(
    body,
    /data\.images\[0\]\.matches\('https:\/\/res\[\.\]cloudinary\[\.\]com\/\.\*'\)/,
  );
});
