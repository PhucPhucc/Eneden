import assert from "node:assert/strict";
import test from "node:test";

import { cartSummary } from "@/lib/cart";
import {
  createOrderCode,
  describeOrderLines,
  PREORDER_SHEET_HEADER,
  preorderSheetRow,
  validatePreorder,
} from "@/lib/preorder";
import type { Product } from "@/types/product";

const IMAGE = "https://res.cloudinary.com/eneden/image/upload/v1/a.jpg";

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
  variants: [{ id: "seu-dau-do", nameVi: "Sếu đầu đỏ", nameEn: "Sarus crane" }],
};

const valid = {
  name: " Nguyễn Văn A ",
  phone: "0901 234 567",
  email: "a@example.com",
  address: "12 Lê Lợi, Cần Thơ",
  note: "Giao giờ hành chính",
  locale: "en",
  items: [
    { productSlug: "moc-khoa-con-vat", variantId: "seu-dau-do", quantity: 2 },
  ],
};

test("validatePreorder trims fields and keeps optional ones null", () => {
  const result = validatePreorder(valid);
  assert.ok(result.ok);
  assert.equal(result.value.name, "Nguyễn Văn A");
  assert.equal(result.value.email, "a@example.com");
  assert.equal(result.value.note, "Giao giờ hành chính");
  assert.equal(result.value.locale, "en");
  assert.deepEqual(result.value.items, valid.items);
});

test("validatePreorder reports each bad field", () => {
  const result = validatePreorder({
    ...valid,
    name: "",
    phone: "12",
    email: "not-an-email",
    address: "a".repeat(301),
    items: [],
  });
  assert.ok(!result.ok && result.reason === "invalid_payload");
  assert.deepEqual(result.fieldErrors, {
    name: "required",
    phone: "invalid",
    email: "invalid",
    address: "too_long",
    items: "required",
  });
});

test("validatePreorder rejects tampered items and honeypot submissions", () => {
  const tampered = validatePreorder({
    ...valid,
    items: [{ productSlug: "Bad Slug", quantity: 1 }],
  });
  assert.ok(!tampered.ok && tampered.reason === "invalid_payload");
  assert.equal(tampered.fieldErrors.items, "required");

  const noEmail = validatePreorder({ ...valid, email: " " });
  assert.ok(!noEmail.ok && noEmail.reason === "invalid_payload");
  assert.equal(noEmail.fieldErrors.email, "required");

  const spam = validatePreorder({ ...valid, website: "http://spam" });
  assert.deepEqual(spam, { ok: false, reason: "spam" });
  assert.equal(validatePreorder("nope").ok, false);
});

test("order codes carry the date and a readable suffix", () => {
  const code = createOrderCode(new Date("2026-10-14T03:00:00Z"), () => 0);
  assert.equal(code, "EN-261014-AAAA");
  assert.match(createOrderCode(new Date()), /^EN-\d{6}-[A-Z2-9]{4}$/);
});

test("sheet rows follow the header and describe lines in Vietnamese", () => {
  const validation = validatePreorder(valid);
  assert.ok(validation.ok);
  const summary = cartSummary(validation.value.items, [keychain]);
  assert.equal(
    describeOrderLines(summary).replace(/\s/g, " "),
    "2 × Móc khoá con vật (Sếu đầu đỏ) — 90.000 ₫",
  );
  const row = preorderSheetRow({
    code: "EN-261014-AAAA",
    submittedAt: new Date("2026-10-14T03:00:00Z"),
    order: validation.value,
    summary,
  });
  assert.equal(row.length, PREORDER_SHEET_HEADER.length);
  assert.equal(row[0], "2026-10-14T03:00:00.000Z");
  assert.equal(row[1], "EN-261014-AAAA");
  assert.equal(row[4], "a@example.com");
  assert.equal(row[8], "2");
  assert.equal(row[9], "90000");
  assert.equal(PREORDER_SHEET_HEADER[9], "Thành tiền (VND)");
  assert.equal(row[11], "new");
});
