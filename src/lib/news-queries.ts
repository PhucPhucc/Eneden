"use client";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

import type { NewsCursor } from "@/lib/news";

/** Loaded on the first query so Firestore stays out of the initial bundle. */
const loadNews = () => import("@/lib/news");

export function useNews() {
  return useInfiniteQuery({
    queryKey: ["news", "published"],
    initialPageParam: null as NewsCursor,
    queryFn: async ({ pageParam }) =>
      (await loadNews()).getPublishedNews(pageParam),
    getNextPageParam: (page) => page.nextCursor ?? undefined,
    staleTime: 0,
  });
}
export function useNewsArticle(slug: string) {
  return useQuery({
    queryKey: ["news", "published", slug],
    queryFn: async () => (await loadNews()).getPublishedNewsBySlug(slug),
    staleTime: 0,
  });
}
