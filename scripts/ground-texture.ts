/**
 * Turns an AI-made ground texture into a game tile for "Sổ Tay Của Ngoại"
 * (docs/so-tay-cua-ngoai-chuong-1.md, section 8, "Nền và đạo cụ"): square,
 * resized, made seamless and saved as WebP.
 *
 * Usage:
 *   npm run textures -- <nen_x.png> <out.webp> [--size 768] [--feather 0.2]
 */
import sharp from "sharp";

import { makeTileable } from "./sprite-sheet-core";

function option(name: string, fallback: number): number {
  const index = process.argv.indexOf(`--${name}`);
  const value = index >= 0 ? Number(process.argv[index + 1]) : NaN;
  return Number.isFinite(value) ? value : fallback;
}

async function main() {
  const args = process.argv.slice(2);
  const [input, output] = args.filter(
    (arg, index) => !arg.startsWith("--") && !args[index - 1]?.startsWith("--"),
  );
  if (!input || !output) {
    console.error(
      "Usage: npm run textures -- <texture.png> <out.webp> [--size 768] [--feather 0.2]",
    );
    process.exit(1);
  }
  const size = option("size", 768);
  const { data, info } = await sharp(input)
    .resize(size, size, { fit: "cover" })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const tile = makeTileable(
    {
      width: info.width,
      height: info.height,
      data: new Uint8ClampedArray(data.buffer, data.byteOffset, data.length),
    },
    option("feather", 0.2),
  );
  await sharp(Buffer.from(tile.data.buffer), {
    raw: { width: tile.width, height: tile.height, channels: 4 },
  })
    .removeAlpha()
    .webp({ quality: 82 })
    .toFile(output);
  console.log(`${input} → ${output} (${size}×${size}, seamless)`);
}

void main();
