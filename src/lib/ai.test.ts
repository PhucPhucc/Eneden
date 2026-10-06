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

test("adds research fields and Vietnam status to the species context", () => {
  const studied: Animal = {
    ...crane,
    redListStatus: "LC",
    taxonomy: { class: { scientific: "Aves", vi: "Chim", en: "Birds" } },
    subspecies: { scientific: "Grus testus sharpii" },
    reproduction: [
      {
        labelVi: "Số trứng",
        labelEn: "Clutch",
        valueVi: "1–2 trứng",
        valueEn: "1–2 eggs",
      },
    ],
    mekongDistribution: [
      {
        regionSlug: "dong-thap",
        provinceVi: "Đồng Tháp",
        provinceEn: "Dong Thap",
        siteVi: "Tràm Chim",
        siteEn: "Tram Chim National Park",
      },
    ],
    protection: {
      vnRedBook: "CR",
      vnRedBookEdition: 2024,
      decreeGroup: "IB",
      cites: "I",
      noteEn: "Rare in Vietnam.",
    },
  };
  const context = buildPageContextPrompt(
    { kind: "animal", slug: "test-crane" },
    { animals: [studied], parks: [] },
    "en",
  );
  assert.match(
    context,
    /In Vietnam: Vietnam Red Data Book 2024: CR · Decree 84\/2021 group IB · CITES I/,
  );
  assert.match(context, /In Vietnam: Rare in Vietnam\./);
  assert.match(context, /Classification: Aves \(Birds\)/);
  assert.match(context, /Subspecies: Grus testus sharpii/);
  assert.match(context, /Breeding:\n {2}- Clutch: 1–2 eggs/);
  assert.match(
    context,
    /Mekong Delta sites: Dong Thap \(Tram Chim National Park\)/,
  );
});

test("lists the Vietnam status in the Red List entry", () => {
  const prompt = buildSystemPrompt(
    {
      animals: [{ ...crane, protection: { vnRedBook: "EN" } }],
      parks: [],
    },
    "vi",
  );
  assert.match(prompt, /- Tại Việt Nam: Sách Đỏ VN: EN/);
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
