import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  chip,
  INK_SHADOW,
  paperCard,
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

test("tilts cycle through their set", () => {
  assert.equal(tiltAt(0), TILTS.gentle[0]);
  assert.equal(tiltAt(TILTS.gentle.length + 1), TILTS.gentle[1]);
  assert.equal(tiltAt(2, TILTS.scattered), TILTS.scattered[2]);
});

test("journal pages use the design system instead of hand-rolled ink styles", () => {
  const roots = [
    fileURLToPath(new URL("../../features/details/", import.meta.url)),
    fileURLToPath(new URL("../../features/share/", import.meta.url)),
  ];
  const offenders: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.name.endsWith(".tsx")) {
        const source = readFileSync(path, "utf8");
        // Ink shadows and photo shadows come from INK_SHADOW / polaroid().
        if (
          /shadow-\[\d+px_\d+px_0_0_var\(--ink\)\]|oklch\(0\.3_0\.05_60/.test(
            source,
          )
        )
          offenders.push(path);
      }
    }
  };
  roots.forEach(walk);

  assert.deepEqual(offenders, []);
});
