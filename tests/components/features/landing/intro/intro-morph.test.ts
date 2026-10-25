import assert from "node:assert/strict";
import test from "node:test";

import {
  fitWordToLogo,
  LOGO_TEXT_BOX,
  logoTextBox,
} from "@/components/features/landing/intro/intro-morph";

const logo = { left: 40, top: 20, width: 200, height: 60 };

test("logoTextBox maps the wordmark fractions onto the logo", () => {
  const box = logoTextBox(logo);
  assert.equal(box.left, 40 + 200 * LOGO_TEXT_BOX.left);
  assert.equal(box.top, 20 + 60 * LOGO_TEXT_BOX.top);
  assert.ok(Math.abs(box.width - 115) < 1e-9);
});

test("fitWordToLogo centres the word on the wordmark at matching width", () => {
  const word = { left: 300, top: 400, width: 460, height: 100 };
  const fit = fitWordToLogo(word, logo);
  assert.ok(fit);

  const target = logoTextBox(logo);
  const centreX = word.left + word.width / 2 + fit.x;
  const centreY = word.top + word.height / 2 + fit.y;
  assert.ok(Math.abs(centreX - (target.left + target.width / 2)) < 1e-9);
  assert.ok(Math.abs(centreY - (target.top + target.height / 2)) < 1e-9);
  assert.ok(Math.abs(word.width * fit.scale - target.width) < 1e-9);
});

test("fitWordToLogo returns null for unmeasured boxes", () => {
  assert.equal(fitWordToLogo({ ...logo, width: 0 }, logo), null);
  assert.equal(fitWordToLogo(logo, { ...logo, width: 0 }), null);
});
