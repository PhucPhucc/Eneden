import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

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

test("shop messages have the same keys in both locales", () => {
  assert.deepEqual(leaves(en.shop).sort(), leaves(vi.shop).sort());
});

test("the shop nav link and landing door exist in both locales", () => {
  assert.deepEqual(leaves(en.nav).sort(), leaves(vi.nav).sort());
  for (const messages of [en, vi]) {
    assert.ok(messages.nav.links.some((link) => link.href === "shop"));
    assert.equal(typeof messages.landing.notebook.doors.shop.title, "string");
  }
});

// next-intl only reports a missing key at runtime, on the screen that uses it.
const dir = fileURLToPath(new URL("./", import.meta.url));
for (const [locale, messages] of Object.entries({ vi, en }))
  test(`${locale}: every literal shop key used by the components exists`, () => {
    const missing: string[] = [];
    for (const file of readdirSync(dir).filter((name) =>
      name.endsWith(".tsx"),
    )) {
      const source = readFileSync(join(dir, file), "utf8");
      const scopes = new Map(
        [
          ...source.matchAll(
            /const (\w+) = useTranslations\(\s*"([^"]+)"\s*\)/g,
          ),
        ].map((match) => [match[1], match[2]]),
      );
      for (const [name, namespace] of scopes)
        for (const match of source.matchAll(
          new RegExp(`\\b${name}\\(\\s*"([^"]+)"`, "g"),
        )) {
          const path = `${namespace}.${match[1]}`;
          if (typeof resolve(messages, path) !== "string")
            missing.push(`${file}: ${path}`);
        }
    }
    assert.deepEqual(missing, []);
  });
