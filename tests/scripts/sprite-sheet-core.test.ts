import assert from "node:assert/strict";
import test from "node:test";

import {
  clearHaze,
  cropBoxByComponents,
  cropComponent,
  findComponents,
  hasTransparency,
  keyWhiteBackground,
  makeTileable,
  readingOrder,
  type RgbaImage,
} from "../../scripts/sprite-sheet-core";

const WHITE = [255, 255, 255, 255];
const INK = [58, 42, 26, 255];

function sheet(width: number, height: number): RgbaImage {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < data.length; i += 4) data.set(WHITE, i);
  return { width, height, data };
}

function paint(
  image: RgbaImage,
  x0: number,
  y0: number,
  w: number,
  h: number,
  rgba: number[],
) {
  for (let y = y0; y < y0 + h; y += 1) {
    for (let x = x0; x < x0 + w; x += 1) {
      image.data.set(rgba, (y * image.width + x) * 4);
    }
  }
}

const alphaAt = (image: RgbaImage, x: number, y: number) =>
  image.data[(y * image.width + x) * 4 + 3];

test("white reachable from the border becomes transparent", () => {
  const image = sheet(40, 30);
  paint(image, 10, 10, 8, 8, INK);
  keyWhiteBackground(image);
  assert.equal(alphaAt(image, 0, 0), 0);
  assert.equal(alphaAt(image, 20, 5), 0);
  assert.equal(alphaAt(image, 12, 12), 255);
});

test("white enclosed by an ink outline stays, like a crane's neck band", () => {
  const image = sheet(40, 40);
  paint(image, 10, 10, 20, 20, INK);
  // Painted white has shading, unlike bare paper.
  paint(image, 13, 13, 14, 14, [246, 245, 240, 255]);
  keyWhiteBackground(image);
  assert.equal(alphaAt(image, 20, 20), 255, "inner white is kept");
  assert.equal(alphaAt(image, 2, 2), 0);
});

test("bare paper trapped between legs is removed, painted white is not", () => {
  const image = sheet(60, 40);
  // Two "legs" and a body enclose a pocket of bare paper.
  paint(image, 10, 5, 30, 4, INK);
  paint(image, 10, 5, 3, 30, INK);
  paint(image, 37, 5, 3, 30, INK);
  paint(image, 10, 32, 30, 3, INK);
  // A shaded white band, enclosed too, on the right.
  paint(image, 44, 5, 12, 30, INK);
  paint(image, 46, 7, 8, 26, [244, 244, 241, 255]);
  keyWhiteBackground(image);
  assert.equal(alphaAt(image, 25, 20), 0, "paper pocket keyed out");
  assert.equal(alphaAt(image, 50, 20), 255, "painted white kept");
});

test("light edge pixels fade instead of leaving a white fringe", () => {
  const image = sheet(20, 10);
  paint(image, 5, 0, 1, 10, [215, 215, 215, 255]);
  paint(image, 6, 0, 4, 10, INK);
  keyWhiteBackground(image);
  const edge = alphaAt(image, 5, 5);
  assert.ok(edge > 0 && edge < 255, `edge alpha ${edge}`);
  assert.ok(
    image.data[(5 * 20 + 5) * 4] < 215,
    "white taken out of the colour",
  );
});

test("faint haze is cleared and transparency is detected", () => {
  const image = sheet(4, 1);
  image.data[3] = 10;
  image.data[7] = 200;
  assert.equal(hasTransparency(image), true);
  clearHaze(image);
  assert.equal(image.data[3], 0);
  assert.equal(image.data[7], 200);
  assert.equal(hasTransparency(sheet(2, 2)), false);
});

test("separate figures are found, grouped with stray strands and read in order", () => {
  const image = sheet(120, 100);
  paint(image, 70, 10, 20, 30, INK); // top right
  paint(image, 10, 12, 20, 30, INK); // top left
  paint(image, 32, 20, 2, 2, INK); // strand near the top-left figure
  paint(image, 40, 60, 30, 30, INK); // bottom
  keyWhiteBackground(image);
  const { components, labels, cols } = findComponents(image);
  assert.equal(components.length, 3);
  const ordered = readingOrder(components);
  assert.deepEqual(
    ordered.map(({ box }) => box.x),
    [8, 68, 40],
  );

  const crop = cropComponent(image, ordered[0], labels, cols, { padding: 2 });
  assert.equal(crop.width, ordered[0].box.width + 4);
  // Nothing from the other figures leaks into the crop.
  let opaque = 0;
  for (let i = 3; i < crop.data.length; i += 4) if (crop.data[i]) opaque += 1;
  assert.equal(opaque, 20 * 30 + 2 * 2);
});

test("animation boxes keep a detached shadow and drop a neighbour's wing", () => {
  const image = sheet(100, 60);
  paint(image, 10, 5, 12, 30, INK); // jumping bird
  paint(image, 8, 48, 16, 3, [200, 200, 200, 255]); // its shadow, detached
  paint(image, 30, 10, 30, 30, INK); // the next bird, reaching into box 1
  keyWhiteBackground(image);
  const found = findComponents(image, { gap: 1 });
  const frame = cropBoxByComponents(
    image,
    { x: -10, y: 0, width: 50, height: 60 },
    found,
  );
  assert.equal(frame.width, 50, "same size even past the sheet edge");
  const opaqueAt = (x: number, y: number) => frame.data[(y * 50 + x) * 4 + 3];
  assert.equal(opaqueAt(25, 20), 255, "bird kept");
  assert.ok(opaqueAt(25, 49) > 0, "shadow kept");
  assert.equal(opaqueAt(45, 20), 0, "neighbour masked out");
});

test("a ground texture is made to wrap without a seam", () => {
  // A left-to-right ramp: a hard jump where the right edge meets the left.
  const size = 40;
  const ramp = sheet(size, size);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const v = Math.round((x / (size - 1)) * 255);
      ramp.data.set([v, v, v, 255], (y * size + x) * 4);
    }
  }
  const red = (image: RgbaImage, x: number, y: number) =>
    image.data[(y * image.width + x) * 4];
  const jump = (image: RgbaImage) =>
    Math.abs(red(image, size - 1, 20) - red(image, 0, 20));
  assert.ok(jump(ramp) > 200);
  const tile = makeTileable(ramp, 0.25);
  assert.ok(jump(tile) < 15, `wrap jump ${jump(tile)}`);
  // The middle is left as it was.
  assert.equal(red(tile, 20, 20), red(ramp, 20, 20));
});
