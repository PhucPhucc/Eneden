import assert from "node:assert/strict";
import test from "node:test";

import {
  discountPercent,
  formatPrice,
  localizeProduct,
  parseProduct,
  sortProducts,
  validateProductDraft,
  variantCompareAtPrice,
  variantImage,
  variantPrice,
} from "@/lib/products";
import type { Product } from "@/types/product";

const IMAGE = "https://res.cloudinary.com/eneden/image/upload/v1/flashcard.jpg";

const doc = (overrides: Record<string, unknown> = {}) => ({
  status: "published",
  nameVi: "Bộ flashcard",
  taglineVi: "50 loài trong túi áo",
  descriptionVi: "Mỗi thẻ một loài.\n\n- Giấy dày\n- Bo góc",
  price: 120000,
  images: [IMAGE],
  inStock: true,
  sortOrder: 1,
  ...overrides,
});

test("parseProduct accepts a published document and trims copy", () => {
  const product = parseProduct(
    doc({
      nameEn: " Flashcard deck ",
      variantLabelVi: "Chọn con vật",
      variants: [
        { id: "seu", nameVi: "Sếu", priceDelta: 0 },
        { id: "rai-ca", nameVi: "Rái cá", image: IMAGE, priceDelta: 5000 },
      ],
    }),
    "flashcard",
  );
  assert.ok(product);
  assert.equal(product.slug, "flashcard");
  assert.equal(product.nameEn, "Flashcard deck");
  assert.equal(product.taglineEn, undefined);
  assert.deepEqual(product.variants, [
    { id: "seu", nameVi: "Sếu" },
    { id: "rai-ca", nameVi: "Rái cá", image: IMAGE, priceDelta: 5000 },
  ]);
  assert.equal(product.inStock, true);
});

test("parseProduct rejects drafts and malformed documents", () => {
  assert.equal(parseProduct(doc({ status: "draft" }), "flashcard"), null);
  assert.equal(parseProduct(doc(), "Not a slug"), null);
  assert.equal(parseProduct(doc({ images: [] }), "flashcard"), null);
  assert.equal(
    parseProduct(doc({ images: ["https://example.com/x.jpg"] }), "flashcard"),
    null,
  );
  assert.equal(parseProduct(doc({ price: -1 }), "flashcard"), null);
  assert.equal(parseProduct(doc({ price: "120000" }), "flashcard"), null);
  assert.equal(parseProduct(doc({ nameVi: "  " }), "flashcard"), null);
  assert.equal(
    parseProduct(
      doc({
        variants: [
          { id: "seu", nameVi: "Sếu" },
          { id: "seu", nameVi: "Sếu khác" },
        ],
      }),
      "flashcard",
    ),
    null,
  );
  assert.equal(
    parseProduct(doc({ variants: [{ id: "x", nameVi: "" }] }), "flashcard"),
    null,
  );
  assert.equal(parseProduct(null, "flashcard"), null);
});

test("compare-at prices only survive when they beat the sale price", () => {
  const sale = parseProduct(doc({ price: 45000, compareAtPrice: 50000 }), "k");
  assert.equal(sale?.compareAtPrice, 50000);
  const same = parseProduct(doc({ price: 45000, compareAtPrice: 45000 }), "k");
  assert.equal(same?.compareAtPrice, undefined);
  assert.equal(parseProduct(doc({ compareAtPrice: "50000" }), "k"), null);
  assert.equal(discountPercent(45000, 50000), 10);
  assert.equal(discountPercent(45000), 0);
  assert.equal(discountPercent(45000, 40000), 0);
  assert.ok(sale);
  assert.equal(
    variantCompareAtPrice(sale, { id: "a", nameVi: "A", priceDelta: 5000 }),
    55000,
  );
  assert.equal(variantCompareAtPrice(sale), 50000);
  assert.equal(
    variantCompareAtPrice({ ...sale, compareAtPrice: undefined }),
    undefined,
  );
  assert.throws(
    () =>
      validateProductDraft({
        status: "draft",
        price: 45000,
        compareAtPrice: 40000,
      }),
    /lớn hơn giá bán/,
  );
  assert.throws(
    () =>
      validateProductDraft({
        status: "draft",
        price: 45000,
        compareAtPrice: 1.5,
      }),
    /số nguyên/,
  );
});

test("parseProduct defaults stock and order when the CMS left them blank", () => {
  const product = parseProduct(
    doc({ inStock: undefined, sortOrder: undefined }),
    "flashcard",
  );
  assert.ok(product);
  assert.equal(product.inStock, true);
  assert.equal(product.sortOrder, 0);
  assert.equal(product.variants, undefined);
});

const product = (overrides: Partial<Product>): Product => ({
  slug: "flashcard",
  status: "published",
  nameVi: "Bộ flashcard",
  taglineVi: "50 loài",
  descriptionVi: "Mô tả",
  price: 120000,
  images: [IMAGE],
  inStock: true,
  sortOrder: 0,
  ...overrides,
});

test("sortProducts orders by sortOrder then Vietnamese name without mutating", () => {
  const items = [
    product({ slug: "c", nameVi: "Móc khoá", sortOrder: 2 }),
    product({ slug: "a", nameVi: "Keycap", sortOrder: 1 }),
    product({ slug: "b", nameVi: "Flashcard", sortOrder: 2 }),
  ];
  const sorted = sortProducts(items);
  assert.deepEqual(
    sorted.map((entry) => entry.slug),
    ["a", "b", "c"],
  );
  assert.equal(items[0].slug, "c");
});

test("localizeProduct only switches to English when the translation is complete", () => {
  const partial = product({ nameEn: "Flashcard deck" });
  const vi = localizeProduct(partial, "vi");
  assert.equal(vi.name, "Bộ flashcard");
  assert.equal(vi.fallback, false);

  const en = localizeProduct(partial, "en");
  assert.equal(en.name, "Bộ flashcard");
  assert.equal(en.language, "vi");
  assert.equal(en.fallback, true);

  const full = localizeProduct(
    product({
      nameEn: "Flashcard deck",
      taglineEn: "50 species",
      descriptionEn: "Description",
      variantLabelVi: "Chọn con vật",
    }),
    "en",
  );
  assert.equal(full.name, "Flashcard deck");
  assert.equal(full.language, "en");
  assert.equal(full.fallback, false);
  assert.equal(full.variantLabel, "Chọn con vật");
});

test("variant price never drops below zero and falls back to the product photo", () => {
  const item = product({ price: 10000 });
  assert.equal(
    variantPrice(item, { id: "a", nameVi: "A", priceDelta: 5000 }),
    15000,
  );
  assert.equal(
    variantPrice(item, { id: "a", nameVi: "A", priceDelta: -20000 }),
    0,
  );
  assert.equal(variantPrice(item), 10000);
  assert.equal(variantImage(item, { id: "a", nameVi: "A" }), IMAGE);
});

const digits = (value: string) => value.replace(/\s/g, "");

test("formatPrice renders VND per locale", () => {
  assert.ok(digits(formatPrice(120000, "vi")).includes("120.000"));
  assert.ok(formatPrice(120000, "vi").includes("₫"));
  assert.ok(digits(formatPrice(120000, "en")).includes("120,000"));
});

test("validateProductDraft guards what the rules cannot see", () => {
  assert.doesNotThrow(() =>
    validateProductDraft({ status: "draft", price: 0, images: [] }),
  );
  assert.throws(
    () => validateProductDraft({ status: "draft", price: -5 }),
    /không âm/,
  );
  assert.throws(
    () => validateProductDraft({ status: "draft", price: 10.5 }),
    /số nguyên/,
  );
  assert.throws(
    () =>
      validateProductDraft({
        status: "draft",
        price: 1,
        variants: [
          { id: "seu", nameVi: "Sếu" },
          { id: "seu", nameVi: "Sếu" },
        ],
      }),
    /bị trùng/,
  );
  assert.throws(
    () =>
      validateProductDraft({
        status: "draft",
        price: 1,
        variants: [{ id: "Sếu", nameVi: "Sếu" }],
      }),
    /slug/,
  );
  assert.throws(
    () => validateProductDraft({ status: "published", price: 1, images: [] }),
    /nameVi/,
  );
  assert.throws(
    () =>
      validateProductDraft({
        status: "published",
        price: 1,
        nameVi: "A",
        taglineVi: "B",
        descriptionVi: "C",
        images: [],
      }),
    /ít nhất một ảnh/,
  );
  assert.throws(
    () =>
      validateProductDraft({
        status: "published",
        price: 1,
        nameVi: "A",
        taglineVi: "B",
        descriptionVi: "C",
        nameEn: "A",
        images: [IMAGE],
      }),
    /tiếng Anh/,
  );
  assert.doesNotThrow(() =>
    validateProductDraft({
      status: "published",
      price: 1,
      nameVi: "A",
      taglineVi: "B",
      descriptionVi: "C",
      images: [IMAGE],
    }),
  );
});
