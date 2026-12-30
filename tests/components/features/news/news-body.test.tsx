import assert from "node:assert/strict";
import test from "node:test";

import { renderToStaticMarkup } from "react-dom/server";

import { NewsBody } from "@/components/features/news/NewsBody";

test("news renders editorial content safely and escapes text", () => {
  const content = JSON.stringify({
    version: 1,
    doc: {
      type: "doc",
      content: [
        {
          type: "heading",
          attrs: { level: 2 },
          content: [{ type: "text", text: "<script>alert(1)</script>" }],
        },
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: "Eneden",
              marks: [
                { type: "bold" },
                { type: "link", attrs: { href: "https://eneden.vn" } },
              ],
            },
          ],
        },
        {
          type: "image",
          attrs: {
            src: "https://res.cloudinary.com/demo/image/upload/test.jpg",
            alt: "Forest",
          },
        },
      ],
    },
  });
  const html = renderToStaticMarkup(<NewsBody content={content} />);
  assert.match(html, /<h2/);
  assert.match(html, /&lt;script&gt;/);
  assert.doesNotMatch(html, /<script/);
  assert.match(html, /<strong>Eneden<\/strong>/);
  assert.match(html, /alt="Forest"/);
});

test("unsupported or malicious content is not rendered", () => {
  const content = JSON.stringify({
    version: 1,
    doc: {
      type: "doc",
      content: [
        {
          type: "text",
          text: "bad",
          marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }],
        },
      ],
    },
  });
  assert.doesNotMatch(
    renderToStaticMarkup(<NewsBody content={content} />),
    /javascript|alert|bad/,
  );
});

test("consecutive images group into a polaroid gallery with optional label", () => {
  const content = JSON.stringify({
    version: 1,
    doc: {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [{ type: "text", text: "Hành trình cùng Eneden." }],
        },
        {
          type: "image",
          attrs: {
            src: "https://res.cloudinary.com/demo/image/upload/a.jpg",
            alt: "Photo 1",
          },
        },
        {
          type: "image",
          attrs: {
            src: "https://res.cloudinary.com/demo/image/upload/b.jpg",
            alt: "Photo 2",
          },
        },
      ],
    },
  });
  const html = renderToStaticMarkup(
    <NewsBody content={content} galleryLabel="Khoảnh khắc từ chuyến đi" />,
  );
  assert.match(html, /Khoảnh khắc từ chuyến đi/);
  assert.match(html, /grid gap-6/);
  assert.match(html, /alt="Photo 1"/);
  assert.match(html, /alt="Photo 2"/);
});

test("source attribution breaks onto its own line and renders as a source block", () => {
  const content = JSON.stringify({
    version: 1,
    doc: {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            { type: "text", text: "Câu chuyện bảo tồn. Nguồn: Báo Tuổi Trẻ" },
          ],
        },
        {
          type: "paragraph",
          content: [{ type: "text", text: "Nguồn: Báo Thanh Niên" }],
        },
      ],
    },
  });
  const html = renderToStaticMarkup(<NewsBody content={content} />);
  assert.match(html, /Câu chuyện bảo tồn\.<br\/>/);
  assert.match(html, /border-t border-ink\/15/);
});
