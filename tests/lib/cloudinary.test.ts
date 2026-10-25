import assert from "node:assert/strict";
import test from "node:test";

import {
  addCloudinaryTransform,
  cloudinaryImageUrl,
  cloudinaryLoader,
  isCloudinaryImageUrl,
} from "@/lib/cloudinary";

const BASE = "https://res.cloudinary.com/demo/image/upload";

test("isCloudinaryImageUrl accepts only https Cloudinary raster images", () => {
  assert.equal(isCloudinaryImageUrl(`${BASE}/v1/eneden/a.png`), true);
  assert.equal(isCloudinaryImageUrl(`${BASE}/v1/eneden/logo.svg`), false);
  assert.equal(
    isCloudinaryImageUrl("https://res.cloudinary.com/demo/video/upload/a.mp3"),
    false,
  );
  assert.equal(
    isCloudinaryImageUrl("http://res.cloudinary.com/x/image/upload/a.jpg"),
    false,
  );
  assert.equal(
    isCloudinaryImageUrl(
      "https://res.cloudinary.com.evil.example/image/upload/a.jpg",
    ),
    false,
  );
  assert.equal(isCloudinaryImageUrl("/local.jpg"), false);
});

test("cloudinaryImageUrl inserts the transformation before the version", () => {
  assert.equal(
    cloudinaryImageUrl(`${BASE}/v1712/eneden/animals/seu.jpg`, 640),
    `${BASE}/f_auto,q_auto,c_limit,w_640/v1712/eneden/animals/seu.jpg`,
  );
  assert.equal(
    cloudinaryImageUrl(`${BASE}/eneden/seu.png`, 384),
    `${BASE}/f_auto,q_auto,c_limit,w_384/eneden/seu.png`,
  );
});

test("addCloudinaryTransform chains after existing transformations", () => {
  assert.equal(
    addCloudinaryTransform(`${BASE}/c_crop,w_500/v3/a.jpg`, "w_100"),
    `${BASE}/c_crop,w_500/w_100/v3/a.jpg`,
  );
});

test("other hosts are left unchanged", () => {
  const other = "https://images.unsplash.com/photo.jpg";
  assert.equal(cloudinaryImageUrl(other, 640), other);
  assert.equal(cloudinaryLoader({ src: other, width: 640 }), other);
});
