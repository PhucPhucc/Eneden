/**
 * Cuts an AI-made sheet of poses into separate, clean sprites for
 * "Sổ Tay Của Ngoại" (docs/so-tay-cua-ngoai-chuong-1.md, section 8).
 *
 * Usage:
 *   npm run sprites -- <sheet.png> <out-dir> [--threshold 238] [--min-area 0.01] [--gap 1]
 *   npm run sprites -- <sheet.png> <out-dir> --boxes <boxes.json> [--mask]
 *
 * - A sheet on plain white gets its background keyed out from the border,
 *   so white inside an inked outline stays.
 * - A sheet that already has transparency only loses its faint haze.
 * - Each figure is written as `NN.png` in reading order with 8 px padding,
 *   plus `preview.jpg` (numbered contact sheet) and `boxes.json`. Rename
 *   the files to the naming scheme (`seu-dau-do_dung.png`, …) by hand.
 * - Figures drawn touching each other come out merged. Copy `boxes.json`,
 *   split the merged boxes by hand and run again with `--boxes`: each box
 *   is then cut as drawn (background still keyed out).
 * - For animation frames add `--mask`: give every box the same size and
 *   baseline; each keeps only the parts centred inside it (a jump's shadow,
 *   a tossed tuft of grass), not a neighbour's wing reaching in.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

import sharp from "sharp";

import {
  type Box,
  clearHaze,
  cropBoxByComponents,
  cropComponent,
  findComponents,
  hasTransparency,
  keyWhiteBackground,
  readingOrder,
  type RgbaImage,
} from "./sprite-sheet-core";

type NamedBox = Box & { file?: string };

function textOption(name: string): string | undefined {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

/** Copies a rectangle out of the sheet, clamped to its edges. */
function cropBox(image: RgbaImage, box: Box): RgbaImage {
  const x0 = Math.max(0, Math.round(box.x));
  const y0 = Math.max(0, Math.round(box.y));
  const width = Math.min(image.width, Math.round(box.x + box.width)) - x0;
  const height = Math.min(image.height, Math.round(box.y + box.height)) - y0;
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    const from = ((y0 + y) * image.width + x0) * 4;
    data.set(image.data.subarray(from, from + width * 4), y * width * 4);
  }
  return { width, height, data };
}

function option(name: string, fallback: number): number {
  const index = process.argv.indexOf(`--${name}`);
  const value = index >= 0 ? Number(process.argv[index + 1]) : NaN;
  return Number.isFinite(value) ? value : fallback;
}

async function load(path: string): Promise<RgbaImage> {
  const { data, info } = await sharp(path)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return {
    width: info.width,
    height: info.height,
    data: new Uint8ClampedArray(data.buffer, data.byteOffset, data.length),
  };
}

const png = (image: RgbaImage) =>
  sharp(
    Buffer.from(image.data.buffer, image.data.byteOffset, image.data.length),
    {
      raw: { width: image.width, height: image.height, channels: 4 },
    },
  ).png();

async function main() {
  const args = process.argv.slice(2);
  const [input, outDir] = args.filter(
    (arg, index) => !arg.startsWith("--") && !args[index - 1]?.startsWith("--"),
  );
  if (!input || !outDir) {
    console.error(
      "Usage: npm run sprites -- <sheet.png> <out-dir> [--threshold 238] [--min-area 0.01] [--gap 1] | --boxes <boxes.json>",
    );
    process.exit(1);
  }
  const image = await load(input);
  const keyed = !hasTransparency(image);
  if (keyed) keyWhiteBackground(image, option("threshold", 238));
  clearHaze(image);

  await mkdir(outDir, { recursive: true });
  const boxesFile = textOption("boxes");
  const boxes: NamedBox[] = [];
  let dropped = 0;
  if (boxesFile) {
    const given = JSON.parse(await readFile(boxesFile, "utf8")) as NamedBox[];
    const found = process.argv.includes("--mask")
      ? findComponents(image, { gap: option("gap", 1) })
      : null;
    for (const [index, box] of given.entries()) {
      const file = box.file ?? `${String(index + 1).padStart(2, "0")}.png`;
      const cut = found
        ? cropBoxByComponents(image, box, found)
        : cropBox(image, box);
      await png(cut).toFile(join(outDir, file));
      boxes.push({ ...box, file });
    }
  } else {
    const { components, labels, cols } = findComponents(image, {
      gap: option("gap", 1),
    });
    const total = components.reduce((sum, item) => sum + item.area, 0);
    const figures = readingOrder(
      components.filter(
        (item) => item.area >= total * option("min-area", 0.01),
      ),
    );
    dropped = components.length - figures.length;
    for (const [index, component] of figures.entries()) {
      const file = `${String(index + 1).padStart(2, "0")}.png`;
      await png(cropComponent(image, component, labels, cols)).toFile(
        join(outDir, file),
      );
      boxes.push({ file, ...component.box });
    }
  }
  await writeFile(
    join(outDir, "boxes.json"),
    `${JSON.stringify(boxes, null, 2)}\n`,
  );

  // Numbered preview on kraft paper, to match files to poses.
  const labelsSvg = boxes
    .map(
      (box, index) =>
        `<rect x="${box.x}" y="${box.y}" width="${box.width}" height="${box.height}" fill="none" stroke="#c0392b" stroke-width="3"/>` +
        `<circle cx="${box.x + 22}" cy="${box.y + 22}" r="20" fill="#c0392b"/>` +
        `<text x="${box.x + 22}" y="${box.y + 30}" font-size="22" font-family="sans-serif" font-weight="700" fill="#fff" text-anchor="middle">${index + 1}</text>`,
    )
    .join("");
  await sharp({
    create: {
      width: image.width,
      height: image.height,
      channels: 4,
      background: "#f4ecda",
    },
  })
    .composite([
      { input: await png(image).toBuffer() },
      {
        input: Buffer.from(
          `<svg width="${image.width}" height="${image.height}" xmlns="http://www.w3.org/2000/svg">${labelsSvg}</svg>`,
        ),
      },
    ])
    .jpeg({ quality: 85 })
    .toFile(join(outDir, "preview.jpg"));

  console.log(
    `${input}: ${keyed ? "white background keyed out" : "had transparency, haze cleared"}; ` +
      `${boxes.length} figures${boxesFile ? " from boxes" : ` (${dropped} specks dropped)`} → ${outDir}`,
  );
}

void main();
