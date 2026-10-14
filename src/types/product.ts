export type ProductStatus = "draft" | "published";

/** One option of a product, e.g. which animal is printed on the keychain. */
export interface ProductVariant {
  /** Slug, unique within the product. */
  id: string;
  nameVi: string;
  nameEn?: string;
  /** Cloudinary URL; falls back to the product's first image. */
  image?: string;
  /** VND added to the base price; may be negative. */
  priceDelta?: number;
}

/** A physical item in the shop (`products/{slug}` in Firestore). */
export interface Product {
  slug: string;
  /** Visitors only ever see published products. */
  status: ProductStatus;
  nameVi: string;
  nameEn?: string;
  taglineVi: string;
  taglineEn?: string;
  /** Light markdown: paragraphs, lists, bold. */
  descriptionVi: string;
  descriptionEn?: string;
  /** VND, a whole number >= 0: what the visitor pays. */
  price: number;
  /** Original VND price shown struck through; only kept when above `price`. */
  compareAtPrice?: number;
  /** Cloudinary URLs; at least one once published. */
  images: string[];
  /** Label of the variant picker, e.g. "Chọn con vật". */
  variantLabelVi?: string;
  variantLabelEn?: string;
  variants?: ProductVariant[];
  inStock: boolean;
  /** Ascending; ties break on the Vietnamese name. */
  sortOrder: number;
}
