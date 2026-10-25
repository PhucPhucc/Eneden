import assert from "node:assert/strict";
import test from "node:test";

import { cartSummary } from "@/lib/cart";
import {
  addSavedOrder,
  buildSavedOrder,
  MAX_SAVED_ORDERS,
  normalizeSavedContact,
  normalizeSavedOrders,
  type SavedOrder,
} from "@/lib/order-history";
import type { Product } from "@/types/product";

const IMAGE = "https://res.cloudinary.com/eneden/image/upload/v1/a.jpg";
const VARIANT_IMAGE = "https://res.cloudinary.com/eneden/image/upload/v1/b.jpg";

const keychain: Product = {
  slug: "moc-khoa-con-vat",
  status: "published",
  nameVi: "Móc khoá con vật",
  nameEn: "Animal keychain",
  taglineVi: "x",
  descriptionVi: "x",
  price: 45000,
  images: [IMAGE],
  inStock: true,
  sortOrder: 1,
  variants: [
    {
      id: "seu-dau-do",
      nameVi: "Sếu đầu đỏ",
      image: VARIANT_IMAGE,
      priceDelta: 5000,
    },
  ],
};

const contact = {
  name: "Nguyễn Văn A",
  phone: "0901234567",
  email: "",
  address: "Cần Thơ",
  note: "",
};

const order = (code: string, submittedAt: string): SavedOrder => ({
  code,
  submittedAt,
  locale: "vi",
  lines: [
    {
      productSlug: "moc-khoa-con-vat",
      nameVi: "Móc khoá",
      image: IMAGE,
      quantity: 1,
      unitPrice: 45000,
      lineTotal: 45000,
    },
  ],
  count: 1,
  subtotal: 45000,
  discounts: [],
  total: 45000,
  contact,
});

test("buildSavedOrder snapshots names, variant photo and prices", () => {
  const summary = cartSummary(
    [{ productSlug: "moc-khoa-con-vat", variantId: "seu-dau-do", quantity: 2 }],
    [keychain],
  );
  const saved = buildSavedOrder({
    code: "EN-261014-AAAA",
    submittedAt: new Date("2026-10-14T03:00:00Z"),
    locale: "en",
    summary,
    contact,
  });
  assert.equal(saved.submittedAt, "2026-10-14T03:00:00.000Z");
  assert.equal(saved.locale, "en");
  assert.deepEqual(saved.lines, [
    {
      productSlug: "moc-khoa-con-vat",
      nameVi: "Móc khoá con vật",
      nameEn: "Animal keychain",
      image: VARIANT_IMAGE,
      quantity: 2,
      unitPrice: 50000,
      lineTotal: 100000,
      variantId: "seu-dau-do",
      variantNameVi: "Sếu đầu đỏ",
    },
  ]);
  assert.equal(saved.subtotal, 100000);
});

test("normalizeSavedOrders drops garbage, dedupes, sorts newest first and caps", () => {
  const many = Array.from({ length: MAX_SAVED_ORDERS + 5 }, (_, i) =>
    order(
      `EN-2610${String(i % 30).padStart(2, "0")}-AAA${String.fromCharCode(65 + (i % 26))}`,
      `2026-10-${String((i % 28) + 1).padStart(2, "0")}T00:00:00.000Z`,
    ),
  );
  const normalized = normalizeSavedOrders([
    ...many,
    many[0],
    { code: "bad", submittedAt: "x", lines: [] },
    null,
    { ...many[1], lines: [{ productSlug: "x", quantity: "1" }] },
  ]);
  assert.equal(normalized.length, MAX_SAVED_ORDERS);
  assert.ok(normalized[0].submittedAt >= normalized[1].submittedAt);
  assert.equal(
    new Set(normalized.map((entry) => entry.code)).size,
    normalized.length,
  );
});

test("addSavedOrder puts the new order first and replaces a duplicate code", () => {
  const first = order("EN-261013-AAAA", "2026-10-13T00:00:00.000Z");
  const second = order("EN-261014-BBBB", "2026-10-14T00:00:00.000Z");
  const orders = addSavedOrder([first], second);
  assert.deepEqual(
    orders.map((entry) => entry.code),
    ["EN-261014-BBBB", "EN-261013-AAAA"],
  );
  const replaced = addSavedOrder(orders, { ...second, subtotal: 1 });
  assert.equal(replaced.length, 2);
  assert.equal(replaced[0].subtotal, 1);
});

test("normalizeSavedContact keeps only text fields and rejects blanks", () => {
  assert.deepEqual(normalizeSavedContact({ name: "A", phone: 1, extra: "x" }), {
    name: "A",
    phone: "",
    email: "",
    address: "",
  });
  assert.equal(normalizeSavedContact({ name: "  " }), null);
  assert.equal(normalizeSavedContact("nope"), null);
});
