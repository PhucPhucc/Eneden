/** `bulletin` is the weekly "Nhịp sống hoang dã" issue (docs/news.md). */
export type NewsKind = "news" | "bulletin";

export type NewsArticle = {
  slug: string;
  kind: NewsKind;
  /** Issue number of a bulletin; null for regular news. */
  issue: number | null;
  titleVi: string;
  excerptVi: string;
  contentVi: string;
  titleEn?: string;
  excerptEn?: string;
  contentEn?: string;
  coverImage: string;
  coverAltVi: string;
  coverAltEn?: string;
  author: string;
  status: "draft" | "published";
  createdAt: Date;
  updatedAt: Date;
  publishedAt: Date | null;
};

export type NewsNode = {
  type: string;
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: { type: string; attrs?: Record<string, unknown> }[];
  content?: NewsNode[];
};
