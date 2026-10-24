import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { RESCUE_CHOICES, TRAP_FOR_THREAT } from "@/data/ranger";
import en from "@/messages/en";
import vi from "@/messages/vi";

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

test("ranger messages have the same keys in both locales", () => {
  assert.deepEqual(leaves(en.ranger).sort(), leaves(vi.ranger).sort());
});

for (const [locale, messages] of Object.entries({ vi, en })) {
  test(`${locale}: every data-driven ranger key has copy`, () => {
    const missing: string[] = [];
    const need = (path: string) => {
      if (typeof resolve(messages.ranger, path) !== "string")
        missing.push(path);
    };
    for (const trap of Object.values(TRAP_FOR_THREAT)) need(`traps.${trap}`);
    for (const id of RESCUE_CHOICES) {
      need(`rescue.choices.${id}.label`);
      need(`rescue.choices.${id}.why`);
    }
    for (const diet of [
      "carnivore",
      "herbivore",
      "omnivore",
      "piscivore",
      "insectivore",
    ]) {
      need(`care.diets.${diet}`);
    }
    assert.deepEqual(missing, []);
  });

  // next-intl only reports a missing key at runtime, on the screen that uses it.
  test(`${locale}: every literal ranger key used by the UI exists`, () => {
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
}
