import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";

import { parseBundle, sortBundles } from "@/lib/bundles";
import { CatalogError } from "@/lib/catalog";
import { getDb } from "@/lib/firebase";
import { isRecord, isSlug } from "@/lib/guards";
import { parseProduct, sortProducts } from "@/lib/products";
import type { Bundle } from "@/types/bundle";
import type { Product } from "@/types/product";

function requireDb() {
  const db = getDb();
  if (!db) throw new CatalogError("not-configured");
  return db;
}

/**
 * Every published product in shop order. Sorting happens here so the query
 * needs no composite index.
 */
export async function getProducts(): Promise<Product[]> {
  const snapshot = await getDocs(
    query(
      collection(requireDb(), "products"),
      where("status", "==", "published"),
    ),
  );
  const products: Product[] = [];
  for (const entry of snapshot.docs) {
    const product = parseProduct(entry.data(), entry.id);
    if (product) products.push(product);
  }
  return sortProducts(products);
}

/** Every published combo, in display order. */
export async function getBundles(): Promise<Bundle[]> {
  const snapshot = await getDocs(
    query(
      collection(requireDb(), "bundles"),
      where("status", "==", "published"),
    ),
  );
  const bundles: Bundle[] = [];
  for (const entry of snapshot.docs) {
    const bundle = parseBundle(entry.data(), entry.id);
    if (bundle) bundles.push(bundle);
  }
  return sortBundles(bundles);
}

/**
 * Drafts and missing documents are unreadable to visitors, so the rules
 * answer `permission-denied`. Checked by code: the SDK's error class is not
 * reliably the same instance across bundles.
 */
const isDenied = (error: unknown) =>
  isRecord(error) && error.code === "permission-denied";

export async function getProductBySlug(slug: string): Promise<Product> {
  if (!isSlug(slug)) throw new CatalogError("not-found");
  const db = requireDb();
  let data: unknown;
  try {
    const snapshot = await getDoc(doc(db, "products", slug));
    if (!snapshot.exists()) throw new CatalogError("not-found");
    data = snapshot.data();
  } catch (error) {
    if (isDenied(error)) throw new CatalogError("not-found");
    throw error;
  }
  const product = parseProduct(data, slug);
  if (!product) throw new CatalogError("not-found");
  return product;
}
