import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import en from "@/messages/en";
import vi from "@/messages/vi";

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

const dir = fileURLToPath(new URL("./", import.meta.url));
const files = [
  ...readdirSync(dir).map((name) => join(dir, name)),
  ...readdirSync(join(dir, "sections")).map((name) =>
    join(dir, "sections", name),
  ),
].filter((path) => path.endsWith(".tsx"));

// Catches keys renamed by accident, which next-intl only reports at runtime.
for (const [locale, messages] of Object.entries({ vi, en })) {
  test(`${locale}: every literal message key on the animal page exists`, () => {
    const missing: string[] = [];

    for (const file of files) {
      const source = readFileSync(file, "utf8");
      const namespaces = [
        ...source.matchAll(/useTranslations\(\s*"([^"]+)"\s*\)/g),
      ].map((match) => match[1]);
      if (!namespaces.length) continue;

      for (const [, key] of source.matchAll(/\bt\(\s*"([^"$]+)"/g)) {
        const found = namespaces.some(
          (namespace) =>
            typeof resolve(messages, `${namespace}.${key}`) === "string",
        );
        if (!found) missing.push(`${file.slice(dir.length)}: ${key}`);
      }
    }

    assert.deepEqual(missing, []);
  });
}
