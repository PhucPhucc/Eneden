import assert from "node:assert/strict";
import test from "node:test";

import {
  addToCart,
  cartSummary,
  countItems,
  lineKey,
  MAX_QUANTITY,
  normalizeCartItems,
  removeLine,
  setQuantity,
} from "@/lib/cart";
import type { Product } from "@/types/product";

const IMAGE = "https://res.cloudinary.com/eneden/image/upload/v1/a.jpg";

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

const keychain = product({
  slug: "keychain",
  price: 45000,
  variants: [
    { id: "seu", nameVi: "Sếu" },
    { id: "rai-ca", nameVi: "Rái cá", priceDelta: 5000 },
  ],
});

test("addToCart merges the same product and variant and caps the quantity", () => {
  let items = addToCart([], {
    productSlug: "keychain",
    variantId: "seu",
    quantity: 2,
  });
  items = addToCart(items, {
    productSlug: "keychain",
    variantId: "seu",
    quantity: 3,
  });
  items = addToCart(items, {
    productSlug: "keychain",
    variantId: "rai-ca",
    quantity: 1,
  });
  items = addToCart(items, { productSlug: "flashcard", quantity: 500 });
  assert.deepEqual(items, [
    { productSlug: "keychain", variantId: "seu", quantity: 5 },
    { productSlug: "keychain", variantId: "rai-ca", quantity: 1 },
    { productSlug: "flashcard", quantity: MAX_QUANTITY },
  ]);
  assert.equal(countItems(items), 6 + MAX_QUANTITY);
});

test("setQuantity clamps and removes at zero", () => {
  const items = [{ productSlug: "flashcard", quantity: 2 }];
  const key = lineKey(items[0]);
  assert.deepEqual(setQuantity(items, key, 7), [
    { productSlug: "flashcard", quantity: 7 },
  ]);
  assert.deepEqual(setQuantity(items, key, 1000), [
    { productSlug: "flashcard", quantity: MAX_QUANTITY },
  ]);
  assert.deepEqual(setQuantity(items, key, 0), []);
  assert.deepEqual(removeLine(items, key), []);
  assert.deepEqual(removeLine(items, "other::"), items);
});

test("normalizeCartItems drops garbage from storage and merges duplicates", () => {
  assert.deepEqual(
    normalizeCartItems([
      { productSlug: "flashcard", quantity: 1 },
      { productSlug: "flashcard", quantity: 2.7 },
      { productSlug: "Bad Slug", quantity: 1 },
      { productSlug: "keychain", variantId: "Bad", quantity: 1 },
      { productSlug: "keychain", variantId: "seu", quantity: 0 },
      { productSlug: "keychain", quantity: "3" },
      null,
      "x",
    ]),
    [{ productSlug: "flashcard", quantity: 3 }],
  );
  assert.deepEqual(normalizeCartItems("nope"), []);
  assert.deepEqual(normalizeCartItems(undefined), []);
});

test("cartSummary prices lines from the catalog and drops what is no longer sold", () => {
  const summary = cartSummary(
    [
      { productSlug: "flashcard", quantity: 2 },
      { productSlug: "keychain", variantId: "rai-ca", quantity: 3 },
      { productSlug: "keychain", variantId: "gone", quantity: 1 },
      { productSlug: "retired", quantity: 4 },
    ],
    [product({ inStock: false }), keychain],
  );
  assert.equal(summary.lines.length, 2);
  assert.equal(summary.dropped, 2);
  assert.equal(summary.count, 5);
  assert.equal(summary.subtotal, 2 * 120000 + 3 * 50000);
  assert.equal(summary.lines[0].available, false);
  assert.equal(summary.lines[0].key, "flashcard::");
  assert.equal(summary.lines[1].variant?.id, "rai-ca");
  assert.equal(summary.lines[1].unitPrice, 50000);
  assert.equal(summary.lines[1].available, true);
});
