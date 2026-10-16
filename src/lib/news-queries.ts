"use client";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

import type { NewsCursor } from "@/lib/news";
import type { NewsKind } from "@/types/news";

/** Loaded on the first query so Firestore stays out of the initial bundle. */
const loadNews = () => import("@/lib/news");

export function useNews(kind: NewsKind) {
  return useInfiniteQuery({
    queryKey: ["news", "published", "list", kind],
    initialPageParam: null as NewsCursor,
    queryFn: async ({ pageParam }) =>
      (await loadNews()).getPublishedNews(kind, pageParam),
    getNextPageParam: (page) => page.nextCursor ?? undefined,
    staleTime: 0,
  });
}
export function useNewsArticle(slug: string) {
  return useQuery({
    queryKey: ["news", "published", "article", slug],
    queryFn: async () => (await loadNews()).getPublishedNewsBySlug(slug),
    staleTime: 0,
  });
}
