import {
  collection,
  documentId,
  getDocsFromServer,
  limit,
  orderBy,
  query,
  type QueryDocumentSnapshot,
  startAfter,
  Timestamp,
  where,
} from "firebase/firestore";

import { getDb } from "@/lib/firebase";
import { isSlug } from "@/lib/guards";
import { validateNewsPublication } from "@/lib/news-content";
import type { NewsArticle } from "@/types/news";

function newsCollection() {
  const db = getDb();
  if (!db) throw new Error("Firebase is not configured");
  return collection(db, "news");
}

function mapNews(snapshot: QueryDocumentSnapshot): NewsArticle {
  const data = snapshot.data();
  const date = (value: unknown): Date => {
    if (!(value instanceof Timestamp))
      throw new Error("Invalid news timestamp");
    return value.toDate();
  };
  const text = (key: string) =>
    typeof data[key] === "string" ? data[key] : "";
  const article: NewsArticle = {
    slug: snapshot.id,
    kind: data.kind === "recap" ? "recap" : "news",
    titleVi: text("titleVi"),
    excerptVi: text("excerptVi"),
    contentVi: text("contentVi"),
    titleEn: text("titleEn"),
    excerptEn: text("excerptEn"),
    contentEn: text("contentEn"),
    coverImage: text("coverImage"),
    coverAltVi: text("coverAltVi"),
    coverAltEn: text("coverAltEn"),
    author: text("author"),
    status: "published",
    createdAt: date(data.createdAt),
    updatedAt: date(data.updatedAt),
    publishedAt: date(data.publishedAt),
  };
  validateNewsPublication(article);
  return article;
}

export type NewsCursor = QueryDocumentSnapshot | null;
export async function getPublishedNews(cursor: NewsCursor = null) {
  const size = cursor ? 9 : 10;
  const result = await getDocsFromServer(
    query(
      newsCollection(),
      where("status", "==", "published"),
      orderBy("publishedAt", "desc"),
      orderBy(documentId(), "desc"),
      ...(cursor ? [startAfter(cursor)] : []),
      limit(size + 1),
    ),
  );
  const page = result.docs.slice(0, size);
  return {
    articles: page.map(mapNews),
    nextCursor: result.size > size ? page[page.length - 1] : null,
  };
}

export async function getPublishedNewsBySlug(
  slug: string,
): Promise<NewsArticle | null> {
  if (!isSlug(slug)) return null;
  const result = await getDocsFromServer(
    query(
      newsCollection(),
      where("status", "==", "published"),
      where("slug", "==", slug),
      limit(1),
    ),
  );
  return result.empty ? null : mapNews(result.docs[0]);
}
