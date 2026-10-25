import assert from "node:assert/strict";
import test from "node:test";

import { localize, localized, pickLocale } from "@/lib/locale-text";

test("localize reads the field for the locale", () => {
  const park = { nameVi: "Tràm Chim", nameEn: "Tram Chim" };
  assert.equal(localize(park, "name", "vi"), "Tràm Chim");
  assert.equal(localize(park, "name", "en"), "Tram Chim");
});

test("localize falls back to blank for missing fields", () => {
  const info: { ticketInfoVi?: string; ticketInfoEn?: string } = {};
  assert.equal(localize(info, "ticketInfo", "en"), "");
});

test("localized and pickLocale choose by locale", () => {
  assert.equal(localized("vi", "a", "b"), "a");
  assert.equal(localized("en", "a"), "");
  assert.equal(pickLocale({ vi: "Lào", en: "Laos" }, "en"), "Laos");
});
