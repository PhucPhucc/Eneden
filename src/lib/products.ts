import {
  isFiniteNumber,
  isOneOf,
  isRecord,
  isSlug,
  isText,
} from "@/lib/guards";
import { localize } from "@/lib/locale-text";
import type { Product, ProductStatus, ProductVariant } from "@/types/product";

export const PRODUCT_STATUSES = ["draft", "published"] as const;
export const MAX_PRODUCT_IMAGES = 12;
export const MAX_PRODUCT_VARIANTS = 50;

/** Shop media lives on Cloudinary, like every other image in Firestore. */
export function isProductImage(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "res.cloudinary.com";
  } catch {
    return false;
  }
}

const optionalText = (value: unknown): string | undefined =>
  isText(value) ? value.trim() : undefined;

function parseVariant(value: unknown): ProductVariant | null {
  if (!isRecord(value)) return null;
  if (!isSlug(value.id) || !isText(value.nameVi)) return null;
  if (value.image != null && value.image !== "") {
    if (!isProductImage(value.image)) return null;
  }
  if (value.priceDelta != null && !isFiniteNumber(value.priceDelta))
    return null;
  const variant: ProductVariant = { id: value.id, nameVi: value.nameVi.trim() };
  const nameEn = optionalText(value.nameEn);
  if (nameEn) variant.nameEn = nameEn;
  if (isProductImage(value.image)) variant.image = value.image;
  if (isFiniteNumber(value.priceDelta) && value.priceDelta !== 0)
    variant.priceDelta = value.priceDelta;
  return variant;
}

function parseVariants(value: unknown): ProductVariant[] | null {
  if (value == null) return [];
  if (!Array.isArray(value) || value.length > MAX_PRODUCT_VARIANTS) return null;
  const variants: ProductVariant[] = [];
  const seen = new Set<string>();
  for (const entry of value) {
    const variant = parseVariant(entry);
    if (!variant || seen.has(variant.id)) return null;
    seen.add(variant.id);
    variants.push(variant);
  }
  return variants;
}

/**
 * Maps a Firestore document to a published product, or `null` when the
 * document is a draft or malformed (the shop simply leaves it out).
 */
export function parseProduct(data: unknown, slug: string): Product | null {
  if (!isRecord(data) || !isSlug(slug)) return null;
  if (data.status !== "published") return null;
  if (!isText(data.nameVi) || !isText(data.taglineVi)) return null;
  if (!isText(data.descriptionVi)) return null;
  if (!isFiniteNumber(data.price) || data.price < 0) return null;
  if (data.compareAtPrice != null && !isFiniteNumber(data.compareAtPrice))
    return null;
  if (!Array.isArray(data.images) || data.images.length === 0) return null;
  if (data.images.length > MAX_PRODUCT_IMAGES) return null;
  if (!data.images.every(isProductImage)) return null;
  const variants = parseVariants(data.variants);
  if (!variants) return null;

  const product: Product = {
    slug,
    status: "published",
    nameVi: data.nameVi.trim(),
    taglineVi: data.taglineVi.trim(),
    descriptionVi: data.descriptionVi.trim(),
    price: Math.round(data.price),
    images: data.images,
    inStock: data.inStock !== false,
    sortOrder: isFiniteNumber(data.sortOrder) ? data.sortOrder : 0,
  };
  if (
    isFiniteNumber(data.compareAtPrice) &&
    Math.round(data.compareAtPrice) > product.price
  )
    product.compareAtPrice = Math.round(data.compareAtPrice);
  const nameEn = optionalText(data.nameEn);
  const taglineEn = optionalText(data.taglineEn);
  const descriptionEn = optionalText(data.descriptionEn);
  if (nameEn) product.nameEn = nameEn;
  if (taglineEn) product.taglineEn = taglineEn;
  if (descriptionEn) product.descriptionEn = descriptionEn;
  const variantLabelVi = optionalText(data.variantLabelVi);
  const variantLabelEn = optionalText(data.variantLabelEn);
  if (variantLabelVi) product.variantLabelVi = variantLabelVi;
  if (variantLabelEn) product.variantLabelEn = variantLabelEn;
  if (variants.length) product.variants = variants;
  return product;
}

/** Shop order: `sortOrder` ascending, then by Vietnamese name. Returns a copy. */
export function sortProducts(products: readonly Product[]): Product[] {
  return [...products].sort(
    (a, b) =>
      a.sortOrder - b.sortOrder || a.nameVi.localeCompare(b.nameVi, "vi"),
  );
}

/** True when the English copy is complete enough to show on its own. */
export function hasEnglishProduct(product: Partial<Product>): boolean {
  return Boolean(
    product.nameEn?.trim() &&
    product.taglineEn?.trim() &&
    product.descriptionEn?.trim(),
  );
}

export interface LocalizedProduct {
  name: string;
  tagline: string;
  description: string;
  /** Empty when the CMS left the picker label blank. */
  variantLabel: string;
  language: "vi" | "en";
  /** True when an English visitor is reading the Vietnamese copy. */
  fallback: boolean;
}

/** English is all-or-nothing, so a half-translated product reads as Vietnamese. */
export function localizeProduct(
  product: Product,
  locale: string,
): LocalizedProduct {
  const english = locale === "en" && hasEnglishProduct(product);
  const language = english ? "en" : "vi";
  return {
    name: localize(product, "name", language),
    tagline: localize(product, "tagline", language),
    description: localize(product, "description", language),
    variantLabel:
      localize(product, "variantLabel", locale) || product.variantLabelVi || "",
    language,
    fallback: locale === "en" && !english,
  };
}

/** A variant's display name in the visitor's language, Vietnamese when missing. */
export function localizeVariantName(
  variant: ProductVariant,
  locale: string,
): string {
  return localize(variant, "name", locale) || variant.nameVi;
}

export function productVariant(
  product: Product,
  id?: string | null,
): ProductVariant | undefined {
  if (!id) return undefined;
  return product.variants?.find((variant) => variant.id === id);
}

/** Price of one unit, never below zero even with a negative delta. */
export function variantPrice(
  product: Product,
  variant?: ProductVariant,
): number {
  return Math.max(0, product.price + (variant?.priceDelta ?? 0));
}

/** The struck-through price for a variant, or undefined when nothing is off. */
export function variantCompareAtPrice(
  product: Product,
  variant?: ProductVariant,
): number | undefined {
  if (product.compareAtPrice == null) return undefined;
  const original = Math.max(
    0,
    product.compareAtPrice + (variant?.priceDelta ?? 0),
  );
  return original > variantPrice(product, variant) ? original : undefined;
}

/** Whole-number percentage off, e.g. 10 for 50.000 → 45.000; 0 when no discount. */
export function discountPercent(
  price: number,
  compareAtPrice?: number,
): number {
  if (compareAtPrice == null || compareAtPrice <= price || compareAtPrice <= 0)
    return 0;
  return Math.round((1 - price / compareAtPrice) * 100);
}

/** The variant's own photo when it has one, else the product's first photo. */
export function variantImage(
  product: Product,
  variant?: ProductVariant,
): string {
  return variant?.image ?? product.images[0];
}

export function formatPrice(amount: number, locale: string): string {
  return new Intl.NumberFormat(locale === "vi" ? "vi-VN" : "en-US", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(amount);
}

const hasAnyEnglish = (values: Partial<Product>) =>
  [values.nameEn, values.taglineEn, values.descriptionEn].some((value) =>
    value?.trim(),
  );

/**
 * CMS-side checks that Firestore rules cannot express (variant contents) or
 * that should fail with a readable message before the write.
 */
export function validateProductDraft(values: Partial<Product>): void {
  if (!isOneOf<ProductStatus>(PRODUCT_STATUSES, values.status))
    throw new Error("Trạng thái sản phẩm không hợp lệ.");
  if (!isFiniteNumber(values.price) || values.price < 0)
    throw new Error("Giá phải là số không âm (VND).");
  if (!Number.isInteger(values.price))
    throw new Error("Giá phải là số nguyên (VND).");
  if (values.compareAtPrice != null) {
    if (
      !isFiniteNumber(values.compareAtPrice) ||
      !Number.isInteger(values.compareAtPrice) ||
      values.compareAtPrice < 0
    )
      throw new Error("Giá gốc phải là số nguyên không âm (VND).");
    if (values.compareAtPrice <= values.price)
      throw new Error(
        "Giá gốc phải lớn hơn giá bán (hoặc để trống nếu không giảm giá).",
      );
  }
  const images = values.images ?? [];
  if (images.length > MAX_PRODUCT_IMAGES)
    throw new Error(`Tối đa ${MAX_PRODUCT_IMAGES} ảnh cho mỗi sản phẩm.`);
  if (!images.every(isProductImage))
    throw new Error("Ảnh sản phẩm phải được tải lên Cloudinary.");
  const variants = values.variants ?? [];
  if (variants.length > MAX_PRODUCT_VARIANTS)
    throw new Error(`Tối đa ${MAX_PRODUCT_VARIANTS} biến thể.`);
  const ids = new Set<string>();
  for (const variant of variants) {
    if (!isSlug(variant.id))
      throw new Error(
        "Mã biến thể phải là slug không dấu, chữ thường, số và dấu gạch ngang.",
      );
    if (ids.has(variant.id))
      throw new Error(`Mã biến thể "${variant.id}" bị trùng.`);
    ids.add(variant.id);
    if (!variant.nameVi?.trim())
      throw new Error(`Biến thể "${variant.id}" cần tên tiếng Việt.`);
    if (variant.image && !isProductImage(variant.image))
      throw new Error(
        `Ảnh của biến thể "${variant.id}" phải được tải lên Cloudinary.`,
      );
    if (variant.priceDelta != null && !isFiniteNumber(variant.priceDelta))
      throw new Error(
        `Chênh lệch giá của biến thể "${variant.id}" không hợp lệ.`,
      );
  }
  if (values.status !== "published") return;
  for (const key of ["nameVi", "taglineVi", "descriptionVi"] as const) {
    if (!values[key]?.trim())
      throw new Error(`Cần nhập ${key} trước khi xuất bản.`);
  }
  if (images.length === 0)
    throw new Error("Cần ít nhất một ảnh trước khi xuất bản.");
  if (hasAnyEnglish(values) && !hasEnglishProduct(values))
    throw new Error(
      "Vui lòng hoàn tất bản tiếng Anh (tên, mô tả ngắn, mô tả) hoặc để trống toàn bộ bản dịch.",
    );
}
