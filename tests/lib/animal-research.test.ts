import assert from "node:assert/strict";
import test from "node:test";

import {
  cleanUrl,
  parseAnimalResearch,
  validateAnimalResearch,
} from "@/lib/animal-research";

const row = {
  labelVi: " Mỏ ",
  labelEn: "Bill",
  valueVi: "Dài, cong xuống",
  valueEn: "Long, down-curved",
};

test("cleanUrl keeps https links and strips tracking parameters", () => {
  assert.equal(
    cleanUrl("https://ctnc.org.vn/rua/?utm_source=chatgpt.com&id=2"),
    "https://ctnc.org.vn/rua/?id=2",
  );
  assert.equal(cleanUrl("http://example.com"), undefined);
  assert.equal(cleanUrl("not a url"), undefined);
  assert.equal(cleanUrl(42), undefined);
});

test("parseAnimalResearch trims rows and drops half-translated ones", () => {
  const research = parseAnimalResearch({
    identification: [row, { ...row, valueEn: "" }, "junk"],
    dietDetails: [],
  });
  assert.deepEqual(research.identification, [{ ...row, labelVi: "Mỏ" }]);
  assert.equal(research.dietDetails, undefined);
});

test("parseAnimalResearch reads nested maps and enums", () => {
  const research = parseAnimalResearch({
    taxonomy: {
      class: { scientific: "Aves", vi: "Chim", en: "" },
      order: {},
    },
    subspecies: { scientific: "Antigone antigone sharpii" },
    protection: {
      vnRedBook: "EN",
      vnRedBookEdition: 2024,
      decreeGroup: "IIB",
      cites: "IV",
    },
    mekongDistribution: [
      {
        regionSlug: "ca-mau",
        provinceVi: "Cà Mau",
        provinceEn: "Ca Mau",
        siteVi: "Mũi Cà Mau",
        siteEn: "Mui Ca Mau",
      },
      {
        regionSlug: "Not A Slug",
        provinceVi: "x",
        provinceEn: "x",
        siteVi: "x",
        siteEn: "x",
      },
    ],
    sources: [
      { label: "CTNC", url: "https://ctnc.org.vn/?utm_source=chatgpt.com" },
      { label: "Bad", url: "ftp://x" },
    ],
    imageCredits: [{ author: "J.M.Garg" }, { author: "", imageUrl: "x" }],
  });
  assert.deepEqual(research.taxonomy, {
    class: { scientific: "Aves", vi: "Chim" },
  });
  assert.deepEqual(research.subspecies, {
    scientific: "Antigone antigone sharpii",
  });
  assert.deepEqual(research.protection, {
    vnRedBook: "EN",
    vnRedBookEdition: 2024,
    decreeGroup: "IIB",
  });
  assert.equal(research.mekongDistribution?.length, 1);
  assert.deepEqual(research.sources, [
    { label: "CTNC", url: "https://ctnc.org.vn/" },
  ]);
  assert.deepEqual(research.imageCredits, [{ author: "J.M.Garg" }]);
});

test("parseAnimalResearch tolerates the empty values FireCMS writes", () => {
  assert.deepEqual(parseAnimalResearch(null), {});
  assert.deepEqual(
    parseAnimalResearch({
      taxonomy: {},
      subspecies: null,
      protection: {},
      sources: null,
      reproduction: {},
    }),
    {},
  );
});

test("validateAnimalResearch names the field that would be dropped", () => {
  assert.doesNotThrow(() =>
    validateAnimalResearch({
      reproduction: [row],
      taxonomy: {},
      protection: { cites: "" },
    }),
  );
  assert.throws(
    () =>
      validateAnimalResearch({ reproduction: [row, { ...row, labelEn: "" }] }),
    /reproduction #2/,
  );
  assert.throws(
    () =>
      validateAnimalResearch({ sources: [{ label: "x", url: "http://x" }] }),
    /sources #1/,
  );
  assert.throws(
    () => validateAnimalResearch({ protection: { decreeGroup: "IIA" } }),
    /protection\.decreeGroup/,
  );
  assert.throws(
    () => validateAnimalResearch({ taxonomy: { family: { vi: "Hạc" } } }),
    /taxonomy\.family/,
  );
});
