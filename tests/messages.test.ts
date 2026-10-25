import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import { ACHIEVEMENTS, PASSPORT_RANKS, STAMP_SLOTS } from "@/data/gamification";
import { CHAPTER_1 } from "@/data/so-tay/chuong-1";
import { NOTEBOOK, PHOTO_TIERS } from "@/data/so-tay/notebook";
import { AREAS, CHAPTER_1_BEATS, FLOCKS, THINGS } from "@/data/so-tay/world";
import { PASSPORT_TABS, SPECIES_FILTERS } from "@/lib/passport-dashboard";
import en from "@/messages/en";
import vi from "@/messages/vi";
import type { StampKind } from "@/types/gamification";
import type { Speaker } from "@/types/so-tay";

/**
 * Translation checks for every namespace. next-intl only reports a missing
 * key at runtime, on the screen that uses it, so they are caught here.
 */

const LOCALES = { vi, en };

const leaves = (node: unknown, prefix = ""): string[] =>
  node && typeof node === "object"
    ? Object.entries(node).flatMap(([key, value]) =>
        leaves(value, prefix ? `${prefix}.${key}` : key),
      )
    : [prefix];

const resolve = (messages: unknown, path: string): unknown =>
  path
    .split(".")
    .reduce<unknown>(
      (node, key) =>
        node && typeof node === "object"
          ? (node as Record<string, unknown>)[key]
          : undefined,
      messages,
    );

const missingKeys = (messages: unknown, keys: readonly string[]) =>
  keys.filter((key) => typeof resolve(messages, key) !== "string");

const sourceFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return path.endsWith(".tsx") ? [path] : [];
  });

/**
 * Every `t("literal")` in the app, as a full message path. Each function is
 * read on its own, since components in one file use different namespaces.
 */
function literalKeys() {
  const keys: { file: string; path: string }[] = [];
  for (const file of sourceFiles("src")) {
    const functions = readFileSync(file, "utf8").split(
      /\n(?=(?:export )?(?:default )?(?:async )?function )/,
    );
    for (const source of functions) {
      const scopes = source.matchAll(
        /const (\w+) = (?:await )?(?:useTranslations|getTranslations)\(\s*(?:"([^"]*)")?\s*\)/g,
      );
      for (const [, name, namespace] of scopes) {
        const calls = source.matchAll(
          new RegExp(`\\b${name}\\(\\s*"([^"$]+)"`, "g"),
        );
        for (const [, key] of calls) {
          keys.push({ file, path: namespace ? `${namespace}.${key}` : key });
        }
      }
    }
  }
  return keys;
}

test("every namespace has the same keys in both locales", () => {
  assert.deepEqual(leaves(en).sort(), leaves(vi).sort());
});

test("chapter 1 copy matches the script, line for line", () => {
  const doc = readFileSync("docs/so-tay-cua-ngoai-chuong-1.md", "utf8");
  // Lines `- \`c1.q3.A2\`` and choices `▸ \`c1.q3.cA\``.
  const ids = [...doc.matchAll(/^\s*(?:-|▸)\s*`(c1\.[A-Za-z0-9.]+)`/gm)].map(
    (match) => match[1],
  );
  assert.equal(new Set(ids).size, ids.length, "line ids are unique");
  const keys = leaves(vi.soTay.c1).map((key) => `c1.${key}`);
  assert.deepEqual([...keys].sort(), [...ids].sort());
});

for (const [locale, messages] of Object.entries(LOCALES)) {
  test(`${locale}: every literal key used by the components exists`, () => {
    const keys = literalKeys();
    // The scan itself still finds the app's keys.
    assert.ok(keys.length > 500, `only ${keys.length} keys found`);
    assert.deepEqual(
      keys
        .filter(({ path }) => typeof resolve(messages, path) !== "string")
        .map(({ file, path }) => `${file}: ${path}`),
      [],
    );
  });

  test(`${locale}: no story copy is left empty`, () => {
    assert.deepEqual(
      leaves(messages.soTay).filter((path) => {
        const value = resolve(messages.soTay, path);
        return typeof value !== "string" || !value.trim();
      }),
      [],
    );
  });

  test(`${locale}: every speaker in the story has a name`, () => {
    const speakers = new Set<Speaker>();
    for (const steps of Object.values(CHAPTER_1.scenes)) {
      for (const step of steps) {
        if (
          "line" in step &&
          !["notebook", "narration", "fact"].includes(step.by)
        ) {
          speakers.add(step.by as Speaker);
        }
      }
    }
    assert.deepEqual(
      missingKeys(
        messages,
        [...speakers].map((speaker) => `soTay.speakers.${speaker}`),
      ),
      [],
    );
  });

  test(`${locale}: every goal, area, thing and prompt in the story world has copy`, () => {
    const keys = [
      ...CHAPTER_1_BEATS.map(({ id }) => `soTay.objectives.${id}`),
      "soTay.objectives.more",
      ...Object.keys(AREAS).map((id) => `soTay.world.areas.${id}`),
      ...THINGS.flatMap(({ id, verb, note }) => [
        `soTay.world.things.${id}`,
        `soTay.world.prompt.${verb}`,
        ...(note ? [`soTay.world.notes.${id}`] : []),
      ]),
      ...FLOCKS.flatMap(({ id }) => [
        `soTay.world.photo.${id}`,
        `soTay.world.startled.${id}`,
      ]),
      ...[
        "picked",
        "planted",
        "noSeedling",
        "untangled",
        "nest",
        "carrying",
        "waiting",
        "hold",
        "press",
        "keys.keyboard",
        "keys.touch",
      ].map((key) => `soTay.world.${key}`),
      ...PHOTO_TIERS.map((tier) => `soTay.notebook.tiers.${tier}`),
      ...NOTEBOOK.filter(({ species }) => species).flatMap(({ id }) =>
        PHOTO_TIERS.map((tier) => `soTay.notebook.hints.${id}.${tier}`),
      ),
    ];
    assert.deepEqual(missingKeys(messages, keys), []);
  });

  test(`${locale}: every passport definition has its copy`, () => {
    const stamps: StampKind[] = [...STAMP_SLOTS, "park", "region"];
    const keys = [
      ...ACHIEVEMENTS.flatMap(({ id }) => [
        `gamification.achievements.${id}.title`,
        `gamification.achievements.${id}.description`,
      ]),
      ...stamps.flatMap((kind) => [
        `gamification.stamps.${kind}.title`,
        `gamification.stamps.${kind}.description`,
      ]),
      ...PASSPORT_RANKS.map(({ id }) => `passport.ranks.${id}`),
      ...STAMP_SLOTS.flatMap((slot) =>
        ["label", "earned", "pending", "cta"].map(
          (key) => `passport.slots.${slot}.${key}`,
        ),
      ),
      ...PASSPORT_TABS.map((tab) => `passport.tabs.${tab}`),
      ...SPECIES_FILTERS.map((filter) => `passport.species.filters.${filter}`),
    ];
    assert.deepEqual(missingKeys(messages, keys), []);
    // The shop discount was dropped from the Passport.
    assert.doesNotMatch(JSON.stringify(messages.passport), /discount/i);
  });

  test(`${locale}: the nav links to the shop and the landing has its door`, () => {
    assert.ok(messages.nav.links.some((link) => link.href === "shop"));
    assert.equal(typeof messages.landing.notebook.doors.shop.title, "string");
  });
}
