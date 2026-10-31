import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { NextIntlClientProvider } from "next-intl";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import {
  chip,
  Fold,
  INK_SHADOW,
  paperCard,
  Polaroid,
  rail,
  RAIL_ITEM,
  stickerButton,
  stickerIconButton,
  tiltAt,
  TILTS,
} from "@/components/ui/journal";

const classes = (value: string) => new Set(value.split(/\s+/));

test("sticker buttons are raised by default and press flat", () => {
  const raised = classes(stickerButton({ tone: "primary" }));
  assert.ok(raised.has(INK_SHADOW.sm));
  assert.ok(raised.has("active:shadow-none"));
  assert.ok(raised.has("bg-primary"));

  const flat = classes(stickerButton({ raised: false }));
  assert.equal(flat.has(INK_SHADOW.sm), false);
  assert.ok(flat.has("bg-paper-card"));
});

test("block buttons override the pill size padding", () => {
  const block = classes(stickerButton({ shape: "block", size: "md" }));
  assert.ok(block.has("py-2.5"));
  assert.equal(block.has("py-2"), false);
  assert.ok(block.has("rounded-2xl"));
});

test("flat icon buttons spin instead of lifting", () => {
  assert.ok(
    classes(stickerIconButton({ raised: false })).has("hover:rotate-90"),
  );
  assert.ok(classes(stickerIconButton()).has(INK_SHADOW.sm));
});

test("cards and chips map variants to journal tokens", () => {
  assert.ok(classes(paperCard()).has(INK_SHADOW.lg));
  assert.ok(
    classes(paperCard({ variant: "dashed", shadow: "none" })).has(
      "border-dashed",
    ),
  );
  assert.ok(
    classes(chip({ variant: "toggle", selected: true })).has("bg-accent"),
  );
  assert.ok(
    classes(chip({ variant: "toggle", selected: false })).has(
      "hover:border-ink",
    ),
  );
});

test("rails swipe on phones and lay out as the given grid from md", () => {
  const track = classes(rail("md:grid-cols-2 lg:grid-cols-3"));
  assert.ok(track.has("snap-x"));
  assert.ok(track.has("overflow-x-auto"));
  assert.ok(track.has("md:grid"));
  assert.ok(track.has("md:grid-cols-2"));
  assert.ok(track.has("lg:grid-cols-3"));
  const item = classes(RAIL_ITEM);
  assert.ok(item.has("shrink-0"));
  assert.ok(item.has("md:w-auto"));
});

test("folds keep their content in the DOM and only show the button below md", () => {
  const body = "Nội dung dài";
  const markup = renderToStaticMarkup(
    <NextIntlClientProvider
      locale="vi"
      messages={{ details: { journal: { showLess: "Thu gọn" } } }}
      timeZone="Asia/Ho_Chi_Minh"
    >
      <Fold label="Xem thêm" peek>
        <p>{body}</p>
      </Fold>
    </NextIntlClientProvider>,
  );
  assert.match(markup, /Nội dung dài/);
  assert.match(markup, /aria-expanded="false"/);
  assert.match(markup, /<button[^>]*md:hidden/);
  assert.match(markup, /data-state="closed"/);
  assert.match(markup, /max-md:max-h-72/);
  assert.match(markup, />Xem thêm</);
});

test("tilts cycle through their set", () => {
  assert.equal(tiltAt(0), TILTS.gentle[0]);
  assert.equal(tiltAt(TILTS.gentle.length + 1), TILTS.gentle[1]);
  assert.equal(tiltAt(2, TILTS.scattered), TILTS.scattered[2]);
});

const JOURNAL_FEATURES = [
  "details",
  "share",
  "passport",
  "news",
  "gamification",
  "about",
  "chat",
  "landing/notebook",
  "bus-trip",
  "library",
  "shop",
  "so-tay",
];

const JOURNAL_FILES = [
  "landing/journal-footer.tsx",
  "landing/journal-site-shell.tsx",
];

const journalSources = () => {
  const sources: { path: string; source: string }[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.name.endsWith(".tsx") && !entry.name.includes(".test."))
        sources.push({ path, source: readFileSync(path, "utf8") });
    }
  };
  for (const feature of JOURNAL_FEATURES) {
    walk(
      fileURLToPath(
        new URL(
          `../../../../src/components/features/${feature}/`,
          import.meta.url,
        ),
      ),
    );
  }
  // Journal pieces that live beside the landing page's own components.
  for (const file of JOURNAL_FILES) {
    const path = fileURLToPath(
      new URL(`../../../../src/components/features/${file}`, import.meta.url),
    );
    sources.push({ path, source: readFileSync(path, "utf8") });
  }
  return sources;
};

test("journal pages use the design system instead of hand-rolled ink styles", () => {
  // Ink shadows and photo shadows come from INK_SHADOW / polaroid().
  const offenders = journalSources()
    .filter(({ source }) =>
      /shadow-\[\d+px_\d+px_0_0_var\(--ink\)\]|oklch\(0\.3_0\.05_60/.test(
        source,
      ),
    )
    .map(({ path }) => path);

  assert.deepEqual(offenders, []);
});

test("journal pages draw on paper and ink, not the shadcn surface tokens", () => {
  const offenders = journalSources()
    .filter(({ source }) =>
      /\b(bg-card|bg-background|text-foreground|text-muted-foreground|border-border)\b/.test(
        source,
      ),
    )
    .map(({ path }) => path);

  assert.deepEqual(offenders, []);
});

test("polaroid pins sit on the frame, outside the clipped photo window", () => {
  const html = renderToStaticMarkup(
    createElement(
      Polaroid,
      { pins: createElement("i", { id: "pin" }), caption: "Sếu đầu đỏ" },
      createElement("img", { alt: "" }),
    ),
  );
  const pin = html.indexOf('id="pin"');
  const photoWindow = html.indexOf("overflow-hidden");

  assert.ok(pin !== -1 && photoWindow !== -1);
  assert.ok(pin < photoWindow);
});
