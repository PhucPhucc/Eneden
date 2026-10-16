import type { NewsArticle, NewsNode } from "@/types/news";

export const EMPTY_NEWS_CONTENT = JSON.stringify({
  version: 1,
  doc: { type: "doc", content: [{ type: "paragraph" }] },
});
const nodes = new Set([
  "doc",
  "paragraph",
  "text",
  "heading",
  "bulletList",
  "orderedList",
  "listItem",
  "blockquote",
  "hardBreak",
  "image",
]);
const marks = new Set(["bold", "italic", "strike", "link", "underline"]);

export function isSafeNewsLink(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    return ["https:", "http:", "mailto:"].includes(url.protocol);
  } catch {
    return false;
  }
}

export function isNewsImage(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "res.cloudinary.com";
  } catch {
    return false;
  }
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validNode(value: unknown, depth = 0): value is NewsNode {
  if (
    !record(value) ||
    depth > 30 ||
    typeof value.type !== "string" ||
    !nodes.has(value.type)
  )
    return false;
  if (value.text !== undefined && typeof value.text !== "string") return false;
  if (value.type === "text" && typeof value.text !== "string") return false;
  if (value.attrs !== undefined && !record(value.attrs)) return false;
  const attrs = record(value.attrs) ? value.attrs : {};
  if (value.type === "heading" && ![2, 3].includes(Number(attrs.level)))
    return false;
  if (
    value.type === "image" &&
    (!isNewsImage(attrs.src) ||
      typeof attrs.alt !== "string" ||
      !attrs.alt.trim())
  )
    return false;
  if (
    value.marks !== undefined &&
    (!Array.isArray(value.marks) ||
      !value.marks.every(
        (mark: unknown) =>
          record(mark) &&
          typeof mark.type === "string" &&
          marks.has(mark.type) &&
          (mark.type !== "link" ||
            (record(mark.attrs) && isSafeNewsLink(mark.attrs.href))),
      ))
  )
    return false;
  return (
    value.content === undefined ||
    (Array.isArray(value.content) &&
      value.content.every((child: unknown) => validNode(child, depth + 1)))
  );
}

export function parseNewsContent(value: unknown): NewsNode | null {
  if (
    typeof value !== "string" ||
    new TextEncoder().encode(value).length > 200_000
  )
    return null;
  try {
    const parsed: unknown = JSON.parse(value);
    return record(parsed) &&
      parsed.version === 1 &&
      validNode(parsed.doc) &&
      parsed.doc.type === "doc"
      ? parsed.doc
      : null;
  } catch {
    return null;
  }
}

export function newsText(node: NewsNode): string {
  return [node.text ?? "", ...(node.content ?? []).map(newsText)]
    .join(" ")
    .trim();
}

export function hasNewsContent(value: unknown): boolean {
  const doc = parseNewsContent(value);
  return !!doc && newsText(doc).length > 0;
}

export function hasEnglishNews(article: Partial<NewsArticle>): boolean {
  return !!(
    article.titleEn?.trim() &&
    article.excerptEn?.trim() &&
    article.coverAltEn?.trim() &&
    hasNewsContent(article.contentEn)
  );
}

export function localizeNews(article: NewsArticle, locale: string) {
  const english = locale === "en" && hasEnglishNews(article);
  return {
    title: english ? article.titleEn! : article.titleVi,
    excerpt: english ? article.excerptEn! : article.excerptVi,
    content: english ? article.contentEn! : article.contentVi,
    coverAlt: english ? article.coverAltEn! : article.coverAltVi,
    language: english ? "en" : "vi",
    fallback: locale === "en" && !english,
  };
}

/** Slugs taken by static routes under /news (the bulletin archive). */
export const RESERVED_NEWS_SLUGS: readonly string[] = ["weekly"];

export function isNewsIssue(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 1;
}

export function validateNewsPublication(values: Partial<NewsArticle>): void {
  if (values.status !== "published") return;
  if (values.kind === "bulletin" && !isNewsIssue(values.issue))
    throw new Error("Bản tin tuần cần số kỳ là số nguyên từ 1 trở lên.");
  for (const key of ["titleVi", "excerptVi", "coverAltVi", "author"] as const) {
    if (!values[key]?.trim())
      throw new Error(`Cần nhập ${key} trước khi xuất bản.`);
  }
  if (!isNewsImage(values.coverImage))
    throw new Error("Ảnh bìa phải được tải lên Cloudinary.");
  if (!hasNewsContent(values.contentVi))
    throw new Error("Nội dung tiếng Việt còn trống hoặc không hợp lệ.");
  const hasEnglish =
    [values.titleEn, values.excerptEn, values.coverAltEn].some((value) =>
      value?.trim(),
    ) || hasNewsContent(values.contentEn);
  if (hasEnglish && !hasEnglishNews(values))
    throw new Error(
      "Vui lòng hoàn tất bản tiếng Anh hoặc để trống toàn bộ bản dịch.",
    );
}
