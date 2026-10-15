"use client";

import { useQuery } from "@tanstack/react-query";

/** Loaded on the first query so Firestore stays out of the initial bundle. */
const loadShop = () => import("@/lib/shop");

export const productKeys = {
  all: ["products"] as const,
  detail: (slug: string) => ["products", slug] as const,
};

export function useProducts() {
  return useQuery({
    queryKey: productKeys.all,
    queryFn: async () => (await loadShop()).getProducts(),
  });
}

export const bundleKeys = { all: ["bundles"] as const };

export function useBundles() {
  return useQuery({
    queryKey: bundleKeys.all,
    queryFn: async () => (await loadShop()).getBundles(),
  });
}

export function useProduct(slug: string) {
  return useQuery({
    queryKey: productKeys.detail(slug),
    queryFn: async () => (await loadShop()).getProductBySlug(slug),
    enabled: !!slug,
  });
}
