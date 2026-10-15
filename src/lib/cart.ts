import { applyBundles, type BundleDiscount } from "@/lib/bundles";
import { isFiniteNumber, isRecord, isSlug } from "@/lib/guards";
import { productVariant, variantPrice } from "@/lib/products";
import type { Bundle } from "@/types/bundle";
import type { Product, ProductVariant } from "@/types/product";

/** What the cart remembers: never a price, so CMS price changes apply at once. */
export interface CartItem {
  productSlug: string;
  variantId?: string;
  quantity: number;
}

export const MAX_QUANTITY = 99;

/** A cart item resolved against the catalog, ready to render. */
export interface CartLine {
  key: string;
  product: Product;
  variant?: ProductVariant;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  /** False when the product is out of stock; the line stays in the cart. */
  available: boolean;
}

export interface CartSummary {
  lines: CartLine[];
  /** Units across every line. */
  count: number;
  /** Before combo discounts. */
  subtotal: number;
  /** Combos the cart qualifies for, applied automatically. */
  discounts: BundleDiscount[];
  discountTotal: number;
  /** `subtotal` minus `discountTotal`: what the visitor pays. */
  total: number;
  /** Items whose product or variant is no longer sold; left out of `lines`. */
  dropped: number;
}

export const lineKey = (item: Pick<CartItem, "productSlug" | "variantId">) =>
  `${item.productSlug}::${item.variantId ?? ""}`;

const clampQuantity = (quantity: number) =>
  Math.min(MAX_QUANTITY, Math.max(1, Math.floor(quantity)));

/** Validates persisted or untrusted items, merging duplicates and clamping. */
export function normalizeCartItems(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return [];
  let items: CartItem[] = [];
  for (const entry of value) {
    if (!isRecord(entry) || !isSlug(entry.productSlug)) continue;
    if (!isFiniteNumber(entry.quantity) || entry.quantity < 1) continue;
    if (entry.variantId != null && !isSlug(entry.variantId)) continue;
    const item: CartItem = {
      productSlug: entry.productSlug,
      quantity: clampQuantity(entry.quantity),
    };
    if (isSlug(entry.variantId)) item.variantId = entry.variantId;
    items = addToCart(items, item);
  }
  return items;
}

/** Adds units to an existing line or appends a new one. Returns a copy. */
export function addToCart(items: readonly CartItem[], item: CartItem) {
  const key = lineKey(item);
  const existing = items.find((entry) => lineKey(entry) === key);
  if (!existing)
    return [...items, { ...item, quantity: clampQuantity(item.quantity) }];
  return items.map((entry) =>
    entry === existing
      ? { ...entry, quantity: clampQuantity(entry.quantity + item.quantity) }
      : entry,
  );
}

/** Sets a line's quantity; zero or less removes the line. */
export function setQuantity(
  items: readonly CartItem[],
  key: string,
  quantity: number,
) {
  if (quantity < 1) return removeLine(items, key);
  return items.map((entry) =>
    lineKey(entry) === key
      ? { ...entry, quantity: clampQuantity(quantity) }
      : entry,
  );
}

export function removeLine(items: readonly CartItem[], key: string) {
  return items.filter((entry) => lineKey(entry) !== key);
}

export const countItems = (items: readonly CartItem[]) =>
  items.reduce((total, item) => total + item.quantity, 0);

/** Resolves the cart against the published catalog and combos. */
export function cartSummary(
  items: readonly CartItem[],
  products: readonly Product[],
  bundles: readonly Bundle[] = [],
): CartSummary {
  const lines: CartLine[] = [];
  let dropped = 0;
  for (const item of items) {
    const product = products.find((entry) => entry.slug === item.productSlug);
    const variant = product
      ? productVariant(product, item.variantId)
      : undefined;
    if (!product || (item.variantId && !variant)) {
      dropped += 1;
      continue;
    }
    const unitPrice = variantPrice(product, variant);
    lines.push({
      key: lineKey(item),
      product,
      variant,
      quantity: item.quantity,
      unitPrice,
      lineTotal: unitPrice * item.quantity,
      available: product.inStock,
    });
  }
  const subtotal = lines.reduce((total, line) => total + line.lineTotal, 0);
  const discounts = applyBundles(lines, bundles);
  const discountTotal = discounts.reduce((sum, entry) => sum + entry.saving, 0);
  return {
    lines,
    count: lines.reduce((total, line) => total + line.quantity, 0),
    subtotal,
    discounts,
    discountTotal,
    total: Math.max(0, subtotal - discountTotal),
    dropped,
  };
}
