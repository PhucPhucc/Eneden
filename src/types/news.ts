export type NewsKind = "news" | "recap";

export type NewsArticle = {
  slug: string;
  kind?: NewsKind;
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
