import {
  type CartItem,
  type CartSummary,
  normalizeCartItems,
} from "@/lib/cart";
import { isRecord } from "@/lib/guards";
import {
  formatPrice,
  localizeProduct,
  localizeVariantName,
} from "@/lib/products";

export const PREORDER_REQUEST_MAX_BYTES = 16 * 1024;
export const MAX_PREORDER_LINES = 50;

export const PREORDER_FIELD_LIMITS = {
  name: 100,
  phone: 30,
  email: 254,
  address: 300,
  note: 1_000,
} as const;

export type PreorderField = keyof typeof PREORDER_FIELD_LIMITS | "items";
export type PreorderFieldErrorCode = "required" | "invalid" | "too_long";
export type PreorderFieldErrors = Partial<
  Record<PreorderField, PreorderFieldErrorCode>
>;

export interface PreorderInput {
  name: string;
  phone: string;
  email: string;
  address: string;
  note: string | null;
  locale: "vi" | "en";
  items: CartItem[];
}

export type PreorderValidation =
  | { ok: true; value: PreorderInput }
  | { ok: false; reason: "spam" }
  | { ok: false; reason: "invalid_payload"; fieldErrors: PreorderFieldErrors };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^\+?[0-9][0-9 ().-]{6,}$/;

const text = (value: unknown) =>
  typeof value === "string" ? value.trim() : "";

function checkText(
  value: unknown,
  field: keyof typeof PREORDER_FIELD_LIMITS,
  required: boolean,
  errors: PreorderFieldErrors,
): string | null {
  if (value != null && typeof value !== "string") {
    errors[field] = "invalid";
    return null;
  }
  const trimmed = text(value);
  if (!trimmed) {
    if (required) errors[field] = "required";
    return null;
  }
  if (trimmed.length > PREORDER_FIELD_LIMITS[field]) {
    errors[field] = "too_long";
    return null;
  }
  return trimmed;
}

/** Validates an untrusted request body. `website` is a honeypot: bots fill it. */
export function validatePreorder(payload: unknown): PreorderValidation {
  if (!isRecord(payload))
    return {
      ok: false,
      reason: "invalid_payload",
      fieldErrors: { name: "required" },
    };
  if (text(payload.website)) return { ok: false, reason: "spam" };

  const errors: PreorderFieldErrors = {};
  const name = checkText(payload.name, "name", true, errors);
  const phone = checkText(payload.phone, "phone", true, errors);
  const email = checkText(payload.email, "email", true, errors);
  const address = checkText(payload.address, "address", true, errors);
  const note = checkText(payload.note, "note", false, errors);
  if (phone && !PHONE_PATTERN.test(phone)) errors.phone = "invalid";
  if (email && !EMAIL_PATTERN.test(email)) errors.email = "invalid";
  if (phone && phone.replace(/\D/g, "").length < 8) errors.phone = "invalid";

  const rawItems = Array.isArray(payload.items) ? payload.items : [];
  const items = normalizeCartItems(rawItems);
  if (
    !items.length ||
    items.length !== rawItems.length ||
    items.length > MAX_PREORDER_LINES
  )
    errors.items = items.length ? "invalid" : "required";

  if (Object.keys(errors).length)
    return { ok: false, reason: "invalid_payload", fieldErrors: errors };

  return {
    ok: true,
    value: {
      name: name ?? "",
      phone: phone ?? "",
      email: email ?? "",
      address: address ?? "",
      note,
      locale: payload.locale === "en" ? "en" : "vi",
      items,
    },
  };
}

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Short order reference the team can quote back, e.g. `EN-261014-K7Q2`. */
export function createOrderCode(now: Date, random: () => number = Math.random) {
  const date = now.toISOString().slice(2, 10).replace(/-/g, "");
  let suffix = "";
  for (let i = 0; i < 4; i += 1)
    suffix += CODE_ALPHABET[Math.floor(random() * CODE_ALPHABET.length)];
  return `EN-${date}-${suffix}`;
}

export const PREORDER_SHEET_HEADER = [
  "Thời gian",
  "Mã đơn",
  "Họ tên",
  "Điện thoại",
  "Email",
  "Địa chỉ",
  "Ghi chú",
  "Sản phẩm",
  "Số món",
  "Thành tiền (VND)",
  "Ngôn ngữ",
  "Trạng thái",
] as const;

/**
 * One line per cart line plus one per combo discount, in Vietnamese so the
 * sheet reads the same for everyone.
 */
export function describeOrderLines(summary: CartSummary): string {
  const lines = summary.lines.map((line) => {
    const name = localizeProduct(line.product, "vi").name;
    const variant = line.variant
      ? ` (${localizeVariantName(line.variant, "vi")})`
      : "";
    return `${line.quantity} × ${name}${variant} — ${formatPrice(line.lineTotal, "vi")}`;
  });
  const discounts = summary.discounts.map((entry) => {
    const variant = entry.variantNameVi ? ` (${entry.variantNameVi})` : "";
    return `Combo ${entry.bundle.nameVi}${variant} ×${entry.count} — -${formatPrice(entry.saving, "vi")}`;
  });
  return [...lines, ...discounts].join("\n");
}

/** Cells for the sheet, in `PREORDER_SHEET_HEADER` order. */
export function preorderSheetRow(input: {
  code: string;
  submittedAt: Date;
  order: PreorderInput;
  summary: CartSummary;
}): string[] {
  const { code, submittedAt, order, summary } = input;
  return [
    submittedAt.toISOString(),
    code,
    order.name,
    order.phone,
    order.email,
    order.address,
    order.note ?? "",
    describeOrderLines(summary),
    String(summary.count),
    String(summary.total),
    order.locale,
    "new",
  ];
}
