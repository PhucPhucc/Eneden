import assert from "node:assert/strict";
import test from "node:test";

import {
  countNewsImages,
  EMPTY_NEWS_CONTENT,
  hasNewsContent,
  isNewsImage,
  isSafeNewsLink,
  localizeNews,
  parseNewsContent,
  validateNewsPublication,
} from "@/lib/news-content";
import type { NewsArticle } from "@/types/news";

const content = JSON.stringify({
  version: 1,
  doc: {
    type: "doc",
    content: [
      {
        type: "paragraph",
        content: [{ type: "text", text: "Một câu chuyện từ miền Tây." }],
      },
    ],
  },
});
const article: NewsArticle = {
  slug: "test-news",
  status: "published",
  titleVi: "Tin mới",
  excerptVi: "Mô tả",
  contentVi: content,
  coverImage: "https://res.cloudinary.com/demo/image/upload/test.jpg",
  coverAltVi: "Cánh rừng",
  author: "Eneden",
  createdAt: new Date(),
  updatedAt: new Date(),
  publishedAt: new Date(),
};

test("news supports incomplete drafts but rejects incomplete publication", () => {
  assert.doesNotThrow(() => validateNewsPublication({ status: "draft" }));
  assert.throws(() => validateNewsPublication({ status: "published" }));
  assert.doesNotThrow(() => validateNewsPublication(article));
  assert.throws(() => validateNewsPublication({ ...article, titleVi: "  " }));
  assert.throws(() =>
    validateNewsPublication({ ...article, contentVi: EMPTY_NEWS_CONTENT }),
  );
  assert.throws(() =>
    validateNewsPublication({
      ...article,
      coverImage: "https://example.com/image.jpg",
    }),
  );
});

test("English is optional but must be complete to publish; fallback uses the whole Vietnamese edition", () => {
  assert.throws(() =>
    validateNewsPublication({ ...article, titleEn: "New story" }),
  );
  const partial = localizeNews({ ...article, titleEn: "New story" }, "en");
  assert.equal(partial.title, article.titleVi);
  assert.equal(partial.content, article.contentVi);
  assert.equal(partial.fallback, true);
  const bilingual = {
    ...article,
    titleEn: "New story",
    excerptEn: "Summary",
    contentEn: content,
    coverAltEn: "Forest",
  };
  assert.doesNotThrow(() => validateNewsPublication(bilingual));
  assert.equal(localizeNews(bilingual, "en").title, "New story");
  assert.equal(localizeNews(bilingual, "vi").title, article.titleVi);
});

test("countNewsImages counts Cloudinary image nodes in valid content", () => {
  const withImages = JSON.stringify({
    version: 1,
    doc: {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [{ type: "text", text: "Recap" }],
        },
        {
          type: "image",
          attrs: {
            src: "https://res.cloudinary.com/demo/image/upload/1.jpg",
            alt: "One",
          },
        },
        {
          type: "image",
          attrs: {
            src: "https://res.cloudinary.com/demo/image/upload/2.jpg",
            alt: "Two",
          },
        },
      ],
    },
  });
  assert.equal(countNewsImages(withImages), 2);
  assert.equal(countNewsImages(content), 0);
  assert.equal(countNewsImages("invalid"), 0);
});

test("rich content rejects invalid JSON, versions, nodes, links and image sources", () => {
  assert.equal(hasNewsContent(content), true);
  assert.equal(
    parseNewsContent(
      JSON.stringify({
        version: 1,
        doc: {
          type: "doc",
          content: [{ type: "text", text: "ệ".repeat(100000) }],
        },
      }),
    ),
    null,
  );
  assert.equal(hasNewsContent(EMPTY_NEWS_CONTENT), false);
  assert.equal(parseNewsContent("<script>alert(1)</script>"), null);
  assert.equal(
    parseNewsContent(JSON.stringify({ version: 2, doc: { type: "doc" } })),
    null,
  );
  for (const node of [
    { type: "script" },
    { type: "image", attrs: { src: "data:image/png;base64,x", alt: "image" } },
    {
      type: "text",
      text: "link",
      marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }],
    },
  ]) {
    assert.equal(
      parseNewsContent(
        JSON.stringify({ version: 1, doc: { type: "doc", content: [node] } }),
      ),
      null,
    );
  }
  assert.equal(
    isNewsImage("https://res.cloudinary.com.evil.example/image.png"),
    false,
  );
  assert.equal(isSafeNewsLink("javascript:alert(1)"), false);
  assert.equal(isSafeNewsLink("https://eneden.vn"), true);
});
