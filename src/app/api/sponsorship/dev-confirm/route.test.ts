import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const routeUrl = new URL("./route.ts", import.meta.url);
const modalUrl = new URL(
  "../../../../components/features/animal/SponsorshipModal.tsx",
  import.meta.url,
);

test("dev-confirm route is gated to development and mirrors the webhook update", () => {
  assert.equal(existsSync(routeUrl), true);

  const route = readFileSync(routeUrl, "utf8");

  assert.match(route, /process\.env\.NODE_ENV\s*!==\s*"development"/);
  assert.match(route, /status:\s*404/);
  assert.match(route, /collection\("sponsorships"\)/);
  assert.match(route, /status:\s*"paid"/);
});

test("SponsorshipModal wires the dev-confirm button and Firebase config warning", () => {
  const modal = readFileSync(modalUrl, "utf8");

  assert.match(modal, /isFirebaseConfigured/);
  assert.match(modal, /firebaseNotConfigured/);
  assert.match(modal, /\/api\/sponsorship\/dev-confirm/);
  assert.match(modal, /handleDevConfirm/);
  assert.match(modal, /isDev\s*&&/);
});
