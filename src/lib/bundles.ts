import type { CartLine } from "@/lib/cart";
import { isFiniteNumber, isRecord, isSlug, isText } from "@/lib/guards";
import { localize } from "@/lib/locale-text";
import type { Bundle } from "@/types/bundle";

export const MAX_BUNDLE_PRODUCTS = 5;

const optionalText = (value: unknown): string | undefined =>
  isText(value) ? value.trim() : undefined;

/** Maps a Firestore document to a published bundle, or `null` when unusable. */
export function parseBundle(data: unknown, slug: string): Bundle | null {
  if (!isRecord(data) || !isSlug(slug)) return null;
  if (data.status !== "published") return null;
  if (!isText(data.nameVi)) return null;
  if (!isFiniteNumber(data.price) || data.price < 0) return null;
  if (!Array.isArray(data.productSlugs)) return null;
  const productSlugs = data.productSlugs.filter(isSlug);
  if (
    productSlugs.length !== data.productSlugs.length ||
    productSlugs.length < 2 ||
    productSlugs.length > MAX_BUNDLE_PRODUCTS ||
    new Set(productSlugs).size !== productSlugs.length
  )
    return null;
  const bundle: Bundle = {
    slug,
    status: "published",
    nameVi: data.nameVi.trim(),
    productSlugs,
    sameVariant: data.sameVariant !== false,
    price: Math.round(data.price),
    sortOrder: isFiniteNumber(data.sortOrder) ? data.sortOrder : 0,
  };
  const nameEn = optionalText(data.nameEn);
  if (nameEn) bundle.nameEn = nameEn;
  return bundle;
}

export function sortBundles(bundles: readonly Bundle[]): Bundle[] {
  return [...bundles].sort(
    (a, b) =>
      a.sortOrder - b.sortOrder || a.nameVi.localeCompare(b.nameVi, "vi"),
  );
}

export function localizeBundleName(bundle: Bundle, locale: string): string {
  return localize(bundle, "name", locale) || bundle.nameVi;
}

/** CMS-side checks, thrown as readable Vietnamese messages. */
export function validateBundleDraft(values: Partial<Bundle>): void {
  if (values.status !== "draft" && values.status !== "published")
    throw new Error("Trạng thái combo không hợp lệ.");
  if (
    !isFiniteNumber(values.price) ||
    values.price < 0 ||
    !Number.isInteger(values.price)
  )
    throw new Error("Giá combo phải là số nguyên không âm (VND).");
  const slugs = values.productSlugs ?? [];
  if (slugs.some((slug) => !isSlug(slug)))
    throw new Error("Mỗi sản phẩm trong combo phải là slug (Document ID).");
  if (new Set(slugs).size !== slugs.length)
    throw new Error("Một sản phẩm chỉ được xuất hiện một lần trong combo.");
  if (values.status !== "published") return;
  if (!values.nameVi?.trim())
    throw new Error("Cần nhập tên combo (VI) trước khi xuất bản.");
  if (slugs.length < 2 || slugs.length > MAX_BUNDLE_PRODUCTS)
    throw new Error(
      `Combo cần từ 2 đến ${MAX_BUNDLE_PRODUCTS} sản phẩm trước khi xuất bản.`,
    );
}

/** One matched combo: `count` sets of the bundle for one variant key. */
export interface BundleDiscount {
  bundle: Bundle;
  /** The shared variant when the bundle needs one; undefined otherwise. */
  variantId?: string;
  variantNameVi?: string;
  variantNameEn?: string;
  count: number;
  /** Sum of the unit prices one set would cost without the combo. */
  regularPrice: number;
  /** Total saved across `count` sets. */
  saving: number;
}

/**
 * Finds every combo the cart qualifies for. A line can only pair with lines
 * of the other products for the same variant (or any line when the product
 * has no variants); each set saves the difference to the regular prices.
 */
export function applyBundles(
  lines: readonly CartLine[],
  bundles: readonly Bundle[],
): BundleDiscount[] {
  const discounts: BundleDiscount[] = [];
  for (const bundle of bundles) {
    const perProduct = bundle.productSlugs.map((slug) =>
      lines.filter((line) => line.product.slug === slug && line.available),
    );
    if (perProduct.some((group) => group.length === 0)) continue;

    // Keys that can match: variant ids of products that have variants; a
    // product without variants contributes its single line to every key.
    const keys = new Set<string>();
    let needsKey = false;
    for (const group of perProduct) {
      if (!bundle.sameVariant) continue;
      for (const line of group)
        if (line.variant) {
          needsKey = true;
          keys.add(line.variant.id);
        }
    }
    if (!needsKey) keys.add("");

    for (const key of keys) {
      const picked: CartLine[] = [];
      for (const group of perProduct) {
        const line = group.find((entry) =>
          entry.variant && bundle.sameVariant ? entry.variant.id === key : true,
        );
        if (!line) break;
        picked.push(line);
      }
      if (picked.length !== perProduct.length) continue;
      const count = Math.min(...picked.map((line) => line.quantity));
      const regularPrice = picked.reduce(
        (sum, line) => sum + line.unitPrice,
        0,
      );
      const saving = (regularPrice - bundle.price) * count;
      if (count < 1 || saving <= 0) continue;
      const variant = picked.find((line) => line.variant)?.variant;
      const discount: BundleDiscount = {
        bundle,
        count,
        regularPrice,
        saving,
      };
      if (key && variant) {
        discount.variantId = variant.id;
        discount.variantNameVi = variant.nameVi;
        if (variant.nameEn) discount.variantNameEn = variant.nameEn;
      }
      discounts.push(discount);
    }
  }
  return discounts;
}
