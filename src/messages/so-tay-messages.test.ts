import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import en from "@/messages/en";
import vi from "@/messages/vi";

const leaves = (node: unknown, prefix = ""): string[] =>
  node && typeof node === "object"
    ? Object.entries(node).flatMap(([key, value]) =>
        leaves(value, prefix ? `${prefix}.${key}` : key),
      )
    : [prefix];

/** Line ids of the chapter 1 script: `- \`c1.q3.A2\`` and choices `▸ \`c1.q3.cA\``. */
const scriptIds = (): string[] => {
  const doc = readFileSync(
    new URL("../../docs/so-tay-cua-ngoai-chuong-1.md", import.meta.url),
    "utf8",
  );
  return [...doc.matchAll(/^\s*(?:-|▸)\s*`(c1\.[A-Za-z0-9.]+)`/gm)].map(
    (match) => match[1],
  );
};

test("soTay has the same keys in both locales", () => {
  assert.deepEqual(leaves(en.soTay).sort(), leaves(vi.soTay).sort());
});

test("every chapter 1 line in the script has copy, and nothing else does", () => {
  const ids = scriptIds();
  assert.equal(new Set(ids).size, ids.length, "line ids are unique");
  const keys = leaves(vi.soTay.c1).map((key) => `c1.${key}`);
  assert.deepEqual([...keys].sort(), [...ids].sort());
  for (const messages of [vi, en]) {
    const empty = leaves(messages.soTay).filter((path) => {
      const value = path
        .split(".")
        .reduce<unknown>(
          (node, key) => (node as Record<string, unknown>)[key],
          messages.soTay,
        );
      return typeof value !== "string" || !value.trim();
    });
    assert.deepEqual(empty, []);
  }
});
