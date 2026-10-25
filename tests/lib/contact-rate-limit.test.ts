import assert from "node:assert/strict";
import test from "node:test";

import { createContactRateLimiter } from "@/lib/contact-rate-limit";

test("limits repeated contact requests within one window", () => {
  const limiter = createContactRateLimiter({
    maxRequests: 2,
    windowMs: 60_000,
    maxTrackedClients: 10,
  });

  assert.deepEqual(limiter.consume("visitor", 1_000), {
    allowed: true,
    remaining: 1,
    retryAfterSeconds: 60,
  });
  assert.equal(limiter.consume("visitor", 2_000).allowed, true);

  const blocked = limiter.consume("visitor", 3_000);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.remaining, 0);
  assert.equal(blocked.retryAfterSeconds, 58);
});

test("starts a fresh contact request window after expiry", () => {
  const limiter = createContactRateLimiter({
    maxRequests: 1,
    windowMs: 1_000,
    maxTrackedClients: 10,
  });

  assert.equal(limiter.consume("visitor", 1_000).allowed, true);
  assert.equal(limiter.consume("visitor", 1_500).allowed, false);
  assert.equal(limiter.consume("visitor", 2_000).allowed, true);
});

test("tracks visitors independently", () => {
  const limiter = createContactRateLimiter({
    maxRequests: 1,
    windowMs: 1_000,
    maxTrackedClients: 10,
  });

  assert.equal(limiter.consume("visitor-a", 1_000).allowed, true);
  assert.equal(limiter.consume("visitor-b", 1_000).allowed, true);
});
