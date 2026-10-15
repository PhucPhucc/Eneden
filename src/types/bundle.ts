import type { ProductStatus } from "@/types/product";

/**
 * A combo price for buying several products together (`bundles/{slug}` in
 * Firestore). Applied automatically in the cart; nothing to pick.
 */
export interface Bundle {
  slug: string;
  status: ProductStatus;
  nameVi: string;
  nameEn?: string;
  /** Two or more product slugs; one unit of each makes one combo. */
  productSlugs: string[];
  /** Every product must be the same variant (e.g. the same animal). */
  sameVariant: boolean;
  /** VND for one combo, replacing the sum of the unit prices. */
  price: number;
  sortOrder: number;
}
