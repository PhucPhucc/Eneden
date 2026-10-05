import assert from "node:assert/strict";
import test from "node:test";

import { animal, park } from "../../tests/fixtures/catalog";
import type { Animal } from "../types/animal";
import { buildPageContextPrompt, buildSystemPrompt } from "./ai";

const crane: Animal = {
  ...animal,
  slug: "test-crane",
  nameVi: "Sếu thử",
  nameEn: "Test crane",
  scientificName: "Grus testus",
  redListStatus: "VU",
  descriptionVi: "Mô tả tiếng Việt",
  descriptionEn: "English description",
  facts: [
    {
      titleVi: "Chiều cao",
      titleEn: "Height",
      contentVi: "Cao nhất",
      contentEn: "Tallest",
    },
  ],
  profile: { habitatVi: "Đồng cỏ ngập nước", habitatEn: "Flooded grassland" },
  threatCards: [
    {
      kind: "habitat-loss",
      titleVi: "Mất đồng cỏ",
      titleEn: "Grassland loss",
      actionVi: "Ủng hộ khu bảo tồn",
      actionEn: "Support the reserve",
    },
  ],
};
const catalog = { animals: [animal, crane], parks: [park] };

test("builds the English prompt from English catalog fields", () => {
  const prompt = buildSystemPrompt(catalog, "en");
  assert.match(prompt, /## Test crane \(Grus testus\)/);
  assert.match(prompt, /English description/);
  assert.match(prompt, /Height: Tallest/);
  assert.match(prompt, /Grassland loss/);
  assert.doesNotMatch(prompt, /Mô tả tiếng Việt/);
});

test("builds the Vietnamese prompt from Vietnamese catalog fields", () => {
  const prompt = buildSystemPrompt(catalog, "vi");
  assert.match(prompt, /## Sếu thử \(Grus testus\)/);
  assert.match(prompt, /Chiều cao: Cao nhất/);
  assert.doesNotMatch(prompt, /English description/);
});

test("indexes every species and park by slug, detailing only the Red List", () => {
  const prompt = buildSystemPrompt(catalog, "en");
  assert.match(
    prompt,
    /Test bird \| Test species \| slug: test-bird \| IUCN: LC/,
  );
  assert.match(prompt, /Test park \| slug: test-park/);
  assert.doesNotMatch(prompt, /## Test bird/);
});

test("says so when the catalog is empty", () => {
  assert.match(
    buildSystemPrompt({ animals: [], parks: [] }, "vi"),
    /HIỆN CHƯA CÓ DỮ LIỆU LOÀI NÀO/,
  );
});

test("describes the species page the visitor is on", () => {
  const context = buildPageContextPrompt(
    { kind: "animal", slug: "test-crane" },
    catalog,
    "en",
  );
  assert.match(context, /VIEWING THE SPECIES PAGE FOR: Test crane/);
  assert.match(context, /Habitat: Flooded grassland/);
  assert.match(context, /What you can do: Support the reserve/);
});

test("describes the park page with its species and zones", () => {
  const context = buildPageContextPrompt(
    { kind: "park", slug: "test-park" },
    catalog,
    "vi",
  );
  assert.match(context, /ĐANG XEM TRANG VƯỜN: Vườn kiểm thử/);
  assert.match(context, /Loài trong vườn: Chim kiểm thử/);
  assert.match(context, /Khu thử/);
});

test("adds no page context for no page or an unknown slug", () => {
  assert.equal(buildPageContextPrompt(null, catalog, "vi"), "");
  assert.equal(
    buildPageContextPrompt({ kind: "animal", slug: "missing" }, catalog, "vi"),
    "",
  );
  assert.equal(
    buildPageContextPrompt({ kind: "park", slug: "missing" }, catalog, "en"),
    "",
  );
});
