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

test("Firestore user progress rules enumerate Passport tracked action fields", () => {
  const rules = rulesSource();

  for (const field of [
    "completedGameIds",
    "exploredAnimalSlugs",
    "exploredRegionSlugs",
    "visitedParkSlugs",
    "sharedAnimalSlugs",
    "sponsoredAnimalSlugs",
    "completedPersonalityQuiz",
    "syncedPassport",
  ]) {
    assert.match(rules, new RegExp(`"${field}"`));
  }

  assert.match(rules, /request\.resource\.data\.trackedActions\.keys\(\)/);
  assert.match(
    rules,
    /request\.resource\.data\.trackedActions\.completedPersonalityQuiz is bool/,
  );
  assert.match(
    rules,
    /request\.resource\.data\.trackedActions\.syncedPassport is bool/,
  );
});

test("Contact submissions are server-created and admin-only in Firestore", () => {
  const rules = rulesSource();
  const marker = "match /contactSubmissions/{id} {";
  const start = rules.indexOf(marker);

  assert.notEqual(start, -1);

  const afterMarker = start + marker.length;
  const end = rules.indexOf("\n    }", afterMarker);
  assert.notEqual(end, -1);

  const contactBlock = rules.slice(afterMarker, end);
  assert.match(contactBlock, /allow read, delete: if isAdmin\(\);/);
  assert.match(contactBlock, /allow update: if isAdmin\(\) &&/);
  assert.match(
    contactBlock,
    /affectedKeys\(\)\.hasOnly\(\["status"\]\)/,
  );
  assert.match(
    contactBlock,
    /status in \["new", "in_progress", "resolved"\]/,
  );
  assert.match(contactBlock, /allow create: if false;/);
  assert.doesNotMatch(contactBlock, /allow (read|write|create): if true;/);
});
