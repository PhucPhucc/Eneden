import type { CartSummary } from "@/lib/cart";
import {
  isFiniteNumber,
  isOneOf,
  isRecord,
  isSlug,
  isText,
} from "@/lib/guards";
import { variantImage } from "@/lib/products";

/**
 * Orders and contact details remembered on the visitor's own device
 * (localStorage). The Google Sheet stays the team's source of truth; this is
 * only the visitor's receipt and a convenience for the next form.
 */
export const MAX_SAVED_ORDERS = 20;
export const ORDER_CODE_PATTERN = /^EN-\d{6}-[A-Z2-9]{4}$/;

export interface SavedContact {
  name: string;
  phone: string;
  email: string;
  address: string;
}

export interface SavedOrderLine {
  productSlug: string;
  nameVi: string;
  nameEn?: string;
  variantId?: string;
  variantNameVi?: string;
  variantNameEn?: string;
  image: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface SavedDiscount {
  nameVi: string;
  nameEn?: string;
  variantNameVi?: string;
  variantNameEn?: string;
  count: number;
  saving: number;
}

export interface SavedOrder {
  code: string;
  /** ISO timestamp. */
  submittedAt: string;
  locale: "vi" | "en";
  lines: SavedOrderLine[];
  count: number;
  /** Before combo discounts. */
  subtotal: number;
  discounts: SavedDiscount[];
  /** What the visitor will pay. */
  total: number;
  contact: SavedContact & { note: string };
}

const text = (value: unknown) => (typeof value === "string" ? value : "");

export function normalizeSavedContact(value: unknown): SavedContact | null {
  if (!isRecord(value)) return null;
  const contact: SavedContact = {
    name: text(value.name),
    phone: text(value.phone),
    email: text(value.email),
    address: text(value.address),
  };
  return Object.values(contact).some((entry) => entry.trim()) ? contact : null;
}

function normalizeLine(value: unknown): SavedOrderLine | null {
  if (!isRecord(value)) return null;
  if (!isSlug(value.productSlug) || !isText(value.nameVi)) return null;
  if (!isFiniteNumber(value.quantity) || value.quantity < 1) return null;
  if (!isFiniteNumber(value.unitPrice) || !isFiniteNumber(value.lineTotal))
    return null;
  const line: SavedOrderLine = {
    productSlug: value.productSlug,
    nameVi: value.nameVi,
    image: text(value.image),
    quantity: value.quantity,
    unitPrice: value.unitPrice,
    lineTotal: value.lineTotal,
  };
  if (isText(value.nameEn)) line.nameEn = value.nameEn;
  if (isSlug(value.variantId)) {
    line.variantId = value.variantId;
    if (isText(value.variantNameVi)) line.variantNameVi = value.variantNameVi;
    if (isText(value.variantNameEn)) line.variantNameEn = value.variantNameEn;
  }
  return line;
}

function normalizeDiscount(value: unknown): SavedDiscount | null {
  if (!isRecord(value) || !isText(value.nameVi)) return null;
  if (!isFiniteNumber(value.count) || !isFiniteNumber(value.saving))
    return null;
  const discount: SavedDiscount = {
    nameVi: value.nameVi,
    count: value.count,
    saving: value.saving,
  };
  if (isText(value.nameEn)) discount.nameEn = value.nameEn;
  if (isText(value.variantNameVi)) discount.variantNameVi = value.variantNameVi;
  if (isText(value.variantNameEn)) discount.variantNameEn = value.variantNameEn;
  return discount;
}

export function normalizeSavedOrder(value: unknown): SavedOrder | null {
  if (!isRecord(value)) return null;
  if (typeof value.code !== "string" || !ORDER_CODE_PATTERN.test(value.code))
    return null;
  if (!isText(value.submittedAt) || Number.isNaN(Date.parse(value.submittedAt)))
    return null;
  if (!Array.isArray(value.lines)) return null;
  const lines = value.lines.map(normalizeLine);
  if (!lines.length || lines.some((line) => line === null)) return null;
  const contact = normalizeSavedContact(value.contact);
  const discounts = Array.isArray(value.discounts)
    ? value.discounts.flatMap((entry) => {
        const discount = normalizeDiscount(entry);
        return discount ? [discount] : [];
      })
    : [];
  const subtotal = isFiniteNumber(value.subtotal) ? value.subtotal : 0;
  return {
    code: value.code,
    submittedAt: value.submittedAt,
    locale: isOneOf(["vi", "en"] as const, value.locale) ? value.locale : "vi",
    lines: lines as SavedOrderLine[],
    count: isFiniteNumber(value.count) ? value.count : 0,
    subtotal,
    discounts,
    // Orders saved before combos existed paid their subtotal.
    total: isFiniteNumber(value.total) ? value.total : subtotal,
    contact: {
      name: contact?.name ?? "",
      phone: contact?.phone ?? "",
      email: contact?.email ?? "",
      address: contact?.address ?? "",
      note: isRecord(value.contact) ? text(value.contact.note) : "",
    },
  };
}

/** Newest first, unique by code, capped. */
export function normalizeSavedOrders(value: unknown): SavedOrder[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const orders: SavedOrder[] = [];
  for (const entry of value) {
    const order = normalizeSavedOrder(entry);
    if (!order || seen.has(order.code)) continue;
    seen.add(order.code);
    orders.push(order);
  }
  return orders
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
    .slice(0, MAX_SAVED_ORDERS);
}

/** Snapshot of a cart at the moment it was sent, with the prices of that day. */
export function buildSavedOrder(input: {
  code: string;
  submittedAt: Date;
  locale: string;
  summary: CartSummary;
  contact: SavedContact & { note: string };
}): SavedOrder {
  const { code, submittedAt, locale, summary, contact } = input;
  return {
    code,
    submittedAt: submittedAt.toISOString(),
    locale: locale === "en" ? "en" : "vi",
    lines: summary.lines.map((line) => {
      const saved: SavedOrderLine = {
        productSlug: line.product.slug,
        nameVi: line.product.nameVi,
        image: variantImage(line.product, line.variant),
        quantity: line.quantity,
        unitPrice: line.unitPrice,
        lineTotal: line.lineTotal,
      };
      if (line.product.nameEn) saved.nameEn = line.product.nameEn;
      if (line.variant) {
        saved.variantId = line.variant.id;
        saved.variantNameVi = line.variant.nameVi;
        if (line.variant.nameEn) saved.variantNameEn = line.variant.nameEn;
      }
      return saved;
    }),
    count: summary.count,
    subtotal: summary.subtotal,
    discounts: summary.discounts.map((entry) => {
      const saved: SavedDiscount = {
        nameVi: entry.bundle.nameVi,
        count: entry.count,
        saving: entry.saving,
      };
      if (entry.bundle.nameEn) saved.nameEn = entry.bundle.nameEn;
      if (entry.variantNameVi) saved.variantNameVi = entry.variantNameVi;
      if (entry.variantNameEn) saved.variantNameEn = entry.variantNameEn;
      return saved;
    }),
    total: summary.total,
    contact,
  };
}

/** Adds an order at the front; the same code replaces its older copy. */
export function addSavedOrder(
  orders: readonly SavedOrder[],
  order: SavedOrder,
): SavedOrder[] {
  return normalizeSavedOrders([order, ...orders]);
}
