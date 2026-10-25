import assert from "node:assert/strict";
import test from "node:test";

import { applyBundles, parseBundle, validateBundleDraft } from "@/lib/bundles";
import { cartSummary } from "@/lib/cart";
import type { Bundle } from "@/types/bundle";
import type { Product } from "@/types/product";

const IMAGE = "https://res.cloudinary.com/eneden/image/upload/v1/a.jpg";
const ANIMALS = [
  { id: "seu-dau-do", nameVi: "Sếu đầu đỏ", nameEn: "Sarus crane" },
  { id: "rai-ca", nameVi: "Rái cá" },
];

const product = (
  slug: string,
  price: number,
  extra: Partial<Product> = {},
): Product => ({
  slug,
  status: "published",
  nameVi: slug,
  taglineVi: "x",
  descriptionVi: "x",
  price,
  images: [IMAGE],
  inStock: true,
  sortOrder: 0,
  ...extra,
});

const keychain = product("moc-khoa-con-vat", 15000, { variants: ANIMALS });
const keycap = product("moc-khoa-keycap", 45000, { variants: ANIMALS });
const flashcard = product("bo-flashcard", 120000);

const combo: Bundle = {
  slug: "combo-moc-khoa",
  status: "published",
  nameVi: "Combo móc khoá",
  nameEn: "Keychain combo",
  productSlugs: ["moc-khoa-con-vat", "moc-khoa-keycap"],
  sameVariant: true,
  price: 55000,
  sortOrder: 0,
};

test("parseBundle accepts a published combo and rejects bad ones", () => {
  const parsed = parseBundle(
    {
      status: "published",
      nameVi: " Combo ",
      productSlugs: ["a", "b"],
      price: 55000,
    },
    "combo",
  );
  assert.deepEqual(parsed, {
    slug: "combo",
    status: "published",
    nameVi: "Combo",
    productSlugs: ["a", "b"],
    sameVariant: true,
    price: 55000,
    sortOrder: 0,
  });
  assert.equal(parseBundle({ ...combo, status: "draft" }, "combo"), null);
  assert.equal(parseBundle({ ...combo, productSlugs: ["a"] }, "combo"), null);
  assert.equal(
    parseBundle({ ...combo, productSlugs: ["a", "a"] }, "combo"),
    null,
  );
  assert.equal(parseBundle({ ...combo, price: "55000" }, "combo"), null);
});

test("a keychain and a keycap of the same animal become one combo", () => {
  const summary = cartSummary(
    [
      { productSlug: "moc-khoa-con-vat", variantId: "seu-dau-do", quantity: 2 },
      { productSlug: "moc-khoa-keycap", variantId: "seu-dau-do", quantity: 1 },
      { productSlug: "moc-khoa-keycap", variantId: "rai-ca", quantity: 1 },
      { productSlug: "bo-flashcard", quantity: 1 },
    ],
    [keychain, keycap, flashcard],
    [combo],
  );
  assert.equal(summary.subtotal, 2 * 15000 + 45000 + 45000 + 120000);
  assert.equal(summary.discounts.length, 1);
  assert.equal(summary.discounts[0].variantId, "seu-dau-do");
  assert.equal(summary.discounts[0].count, 1);
  assert.equal(summary.discounts[0].regularPrice, 60000);
  assert.equal(summary.discounts[0].saving, 5000);
  assert.equal(summary.discountTotal, 5000);
  assert.equal(summary.total, summary.subtotal - 5000);
});

test("combos count sets per animal and skip sold-out or mismatched lines", () => {
  const lines = cartSummary(
    [
      { productSlug: "moc-khoa-con-vat", variantId: "seu-dau-do", quantity: 3 },
      { productSlug: "moc-khoa-keycap", variantId: "seu-dau-do", quantity: 2 },
      { productSlug: "moc-khoa-con-vat", variantId: "rai-ca", quantity: 1 },
      { productSlug: "moc-khoa-keycap", variantId: "rai-ca", quantity: 1 },
    ],
    [keychain, keycap],
  ).lines;
  const discounts = applyBundles(lines, [combo]);
  assert.deepEqual(
    discounts.map((entry) => [entry.variantId, entry.count, entry.saving]),
    [
      ["seu-dau-do", 2, 10000],
      ["rai-ca", 1, 5000],
    ],
  );

  const mismatched = cartSummary(
    [
      { productSlug: "moc-khoa-con-vat", variantId: "seu-dau-do", quantity: 1 },
      { productSlug: "moc-khoa-keycap", variantId: "rai-ca", quantity: 1 },
    ],
    [keychain, keycap],
    [combo],
  );
  assert.equal(mismatched.discountTotal, 0);

  const soldOut = cartSummary(
    [
      { productSlug: "moc-khoa-con-vat", variantId: "seu-dau-do", quantity: 1 },
      { productSlug: "moc-khoa-keycap", variantId: "seu-dau-do", quantity: 1 },
    ],
    [keychain, { ...keycap, inStock: false }],
    [combo],
  );
  assert.equal(soldOut.discountTotal, 0);
});

test("a combo never raises the price and ignores variants when told to", () => {
  const dearer = cartSummary(
    [
      { productSlug: "moc-khoa-con-vat", variantId: "seu-dau-do", quantity: 1 },
      { productSlug: "moc-khoa-keycap", variantId: "seu-dau-do", quantity: 1 },
    ],
    [keychain, keycap],
    [{ ...combo, price: 70000 }],
  );
  assert.equal(dearer.discountTotal, 0);

  const anyAnimal = cartSummary(
    [
      { productSlug: "moc-khoa-con-vat", variantId: "seu-dau-do", quantity: 1 },
      { productSlug: "moc-khoa-keycap", variantId: "rai-ca", quantity: 1 },
    ],
    [keychain, keycap],
    [{ ...combo, sameVariant: false }],
  );
  assert.equal(anyAnimal.discountTotal, 5000);
  assert.equal(anyAnimal.discounts[0].variantId, undefined);
});

test("validateBundleDraft guards the CMS form", () => {
  assert.doesNotThrow(() =>
    validateBundleDraft({ status: "draft", price: 0, productSlugs: [] }),
  );
  assert.throws(
    () =>
      validateBundleDraft({
        status: "published",
        price: 55000,
        nameVi: "C",
        productSlugs: ["a"],
      }),
    /từ 2 đến/,
  );
  assert.throws(
    () =>
      validateBundleDraft({
        status: "draft",
        price: 1,
        productSlugs: ["a", "a"],
      }),
    /một lần/,
  );
  assert.throws(
    () => validateBundleDraft({ status: "draft", price: -1 }),
    /không âm/,
  );
});
