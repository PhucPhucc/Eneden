import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { CHAPTER_1 } from "@/data/so-tay/chuong-1";
import { NOTEBOOK, PHOTO_TIERS } from "@/data/so-tay/notebook";
import { AREAS, CHAPTER_1_BEATS, FLOCKS, THINGS } from "@/data/so-tay/world";
import en from "@/messages/en";
import vi from "@/messages/vi";
import type { Speaker } from "@/types/so-tay";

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

for (const [locale, messages] of Object.entries({ vi, en })) {
  // next-intl only reports a missing key at runtime, on the screen that uses it.
  test(`${locale}: every literal soTay key used by the dialogue UI exists`, () => {
    const dir = fileURLToPath(new URL("./", import.meta.url));
    const missing: string[] = [];
    for (const file of readdirSync(dir).filter((name) =>
      name.endsWith(".tsx"),
    )) {
      // Components in one file use different namespaces: check each function.
      const chunks = readFileSync(join(dir, file), "utf8").split(
        /\n(?=(?:export )?function )/,
      );
      for (const source of chunks) {
        const scopes = [
          ...source.matchAll(
            /const (\w+) = useTranslations\(\s*"([^"]+)"\s*\)/g,
          ),
        ];
        for (const [, name, namespace] of scopes)
          for (const match of source.matchAll(
            new RegExp(`\\b${name}\\(\\s*"([^"]+)"`, "g"),
          )) {
            const path = `${namespace}.${match[1]}`;
            if (typeof resolve(messages, path) !== "string")
              missing.push(`${file}: ${path}`);
          }
      }
    }
    assert.deepEqual(missing, []);
  });

  test(`${locale}: every speaker in the script has a name`, () => {
    const speakers = new Set<string>();
    for (const steps of Object.values(CHAPTER_1.scenes))
      for (const step of steps)
        if (
          "line" in step &&
          !["notebook", "narration", "fact"].includes(step.by)
        )
          speakers.add(step.by as Speaker);
    for (const speaker of speakers)
      assert.equal(
        typeof resolve(messages, `soTay.speakers.${speaker}`),
        "string",
        speaker,
      );
  });

  test(`${locale}: every goal, area, thing and prompt in the world has copy`, () => {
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
      ].map((key) => `soTay.world.${key}`),
      ...PHOTO_TIERS.map((tier) => `soTay.notebook.tiers.${tier}`),
      ...NOTEBOOK.filter(({ species }) => species).flatMap(({ id }) =>
        PHOTO_TIERS.map((tier) => `soTay.notebook.hints.${id}.${tier}`),
      ),
      "soTay.world.hold",
      "soTay.world.press",
      "soTay.world.keys.keyboard",
      "soTay.world.keys.touch",
    ];
    assert.deepEqual(
      keys.filter((key) => typeof resolve(messages, key) !== "string"),
      [],
    );
  });
}
