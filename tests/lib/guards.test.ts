import assert from "node:assert/strict";
import test from "node:test";

import {
  isFiniteNumber,
  isOneOf,
  isPositive,
  isRecord,
  isSlug,
  isText,
} from "@/lib/guards";

test("isRecord accepts plain objects only", () => {
  assert.equal(isRecord({ a: 1 }), true);
  assert.equal(isRecord([]), false);
  assert.equal(isRecord(null), false);
  assert.equal(isRecord("x"), false);
});

test("isText rejects blank and non-string values", () => {
  assert.equal(isText("sếu"), true);
  assert.equal(isText("   "), false);
  assert.equal(isText(1), false);
});

test("number guards reject NaN and infinities", () => {
  assert.equal(isFiniteNumber(0), true);
  assert.equal(isFiniteNumber(Number.NaN), false);
  assert.equal(isPositive(0), false);
  assert.equal(isPositive(Number.POSITIVE_INFINITY), false);
  assert.equal(isPositive(2), true);
});

test("isSlug allows lowercase kebab-case only", () => {
  assert.equal(isSlug("sarus-crane-2"), true);
  assert.equal(isSlug("Sarus"), false);
  assert.equal(isSlug("a--b"), false);
  assert.equal(isSlug("-a"), false);
});

test("isOneOf narrows to list members", () => {
  const kinds = ["rain", "fog"] as const;
  assert.equal(isOneOf(kinds, "rain"), true);
  assert.equal(isOneOf(kinds, "snow"), false);
  assert.equal(isOneOf(kinds, 1), false);
});
