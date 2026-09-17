"use client";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

import {
  getPublishedNews,
  getPublishedNewsBySlug,
  type NewsCursor,
} from "@/lib/news";

export function useNews() {
  return useInfiniteQuery({
    queryKey: ["news", "published"],
    initialPageParam: null as NewsCursor,
    queryFn: ({ pageParam }) => getPublishedNews(pageParam),
    getNextPageParam: (page) => page.nextCursor ?? undefined,
    staleTime: 0,
  });
}
export function useNewsArticle(slug: string) {
  return useQuery({
    queryKey: ["news", "published", slug],
    queryFn: () => getPublishedNewsBySlug(slug),
    staleTime: 0,
  });
}
