import assert from "node:assert/strict";
import test from "node:test";

import {
  type HeaderAutoHideState,
  HIDE_DISTANCE,
  initialHeaderAutoHideState,
  nextHeaderAutoHideState,
  REVEAL_DISTANCE,
  TOP_ZONE,
} from "@/components/features/landing/nav/header-autohide";

const END_ZONE = 500;

function scrollThrough(positions: number[], distanceToEnd = 10_000) {
  return positions.reduce<HeaderAutoHideState>(
    (state, scrollY) =>
      nextHeaderAutoHideState(state, {
        scrollY,
        distanceToEnd,
        endZone: END_ZONE,
      }),
    initialHeaderAutoHideState,
  );
}

test("stays visible inside the top zone", () => {
  assert.equal(scrollThrough([0, 20, TOP_ZONE]).hidden, false);
});

test("hides after scrolling down past the hide distance", () => {
  const start = TOP_ZONE;
  assert.equal(scrollThrough([start, start + HIDE_DISTANCE - 1]).hidden, false);
  assert.equal(scrollThrough([start, start + HIDE_DISTANCE]).hidden, true);
});

test("reveals after scrolling up past the reveal distance", () => {
  const deep = 2000;
  assert.equal(scrollThrough([200, deep]).hidden, true);
  assert.equal(
    scrollThrough([200, deep, deep - REVEAL_DISTANCE + 1]).hidden,
    true,
  );
  assert.equal(
    scrollThrough([200, deep, deep - REVEAL_DISTANCE]).hidden,
    false,
  );
});

test("small jitter while hidden does not reveal the header", () => {
  const state = scrollThrough([200, 1000, 995, 1003, 998]);
  assert.equal(state.hidden, true);
});

test("reveal is measured from the deepest point reached", () => {
  // Scrolling further down moves the anchor, so the earlier position no
  // longer counts toward the reveal distance.
  const state = scrollThrough([200, 1000, 1500, 1500 - REVEAL_DISTANCE + 1]);
  assert.equal(state.hidden, true);
});

test("always visible near the end of the page", () => {
  const state = scrollThrough([200, 1000], END_ZONE);
  assert.equal(state.hidden, false);
});
