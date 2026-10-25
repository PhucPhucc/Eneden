import assert from "node:assert/strict";
import test from "node:test";

import {
  CONTACT_FIELD_LIMITS,
  CONTACT_MESSAGE_MIN_LENGTH,
  validateContactSubmission,
} from "@/lib/contact-submission";

const validPayload = {
  name: "  Nguyen An  ",
  email: "  AN@example.com ",
  phone: " 0909000000 ",
  organization: " Eneden ",
  topic: " partnership ",
  message: " Toi muon trao doi them. ",
  website: "",
};

test("normalizes a valid contact submission", () => {
  const result = validateContactSubmission(validPayload);

  assert.equal(result.ok, true);
  if (!result.ok) return;

  assert.deepEqual(result.value, {
    name: "Nguyen An",
    email: "an@example.com",
    phone: "0909000000",
    organization: "Eneden",
    topic: "partnership",
    message: "Toi muon trao doi them.",
  });
});

test("turns empty optional fields into null", () => {
  const result = validateContactSubmission({
    ...validPayload,
    phone: " ",
    organization: undefined,
  });

  assert.equal(result.ok, true);
  if (!result.ok) return;

  assert.equal(result.value.phone, null);
  assert.equal(result.value.organization, null);
});

test("reports required and malformed fields without accepting partial data", () => {
  const result = validateContactSubmission({
    name: "",
    email: "not-an-email",
    topic: null,
    message: 42,
    website: "",
  });

  assert.equal(result.ok, false);
  if (result.ok || result.reason !== "invalid_payload") return;

  assert.deepEqual(result.fieldErrors, {
    name: "required",
    email: "invalid_email",
    topic: "required",
    message: "invalid_type",
  });
});

test("rejects fields beyond their configured size limit", () => {
  const result = validateContactSubmission({
    ...validPayload,
    message: "x".repeat(CONTACT_FIELD_LIMITS.message + 1),
  });

  assert.equal(result.ok, false);
  if (result.ok || result.reason !== "invalid_payload") return;

  assert.equal(result.fieldErrors.message, "too_long");
});

test("rejects messages that are too short to contain useful details", () => {
  const result = validateContactSubmission({
    ...validPayload,
    message: "x".repeat(CONTACT_MESSAGE_MIN_LENGTH - 1),
  });

  assert.equal(result.ok, false);
  if (result.ok || result.reason !== "invalid_payload") return;

  assert.equal(result.fieldErrors.message, "too_short");
});

test("rejects topic values outside the supported contact reasons", () => {
  const result = validateContactSubmission({
    ...validPayload,
    topic: "sales",
  });

  assert.equal(result.ok, false);
  if (result.ok || result.reason !== "invalid_payload") return;

  assert.equal(result.fieldErrors.topic, "invalid_option");
});

test("silently identifies a filled honeypot as spam", () => {
  const result = validateContactSubmission({
    ...validPayload,
    website: "https://spam.example",
  });

  assert.deepEqual(result, { ok: false, reason: "spam" });
});

test("rejects arrays and other non-object payloads", () => {
  const result = validateContactSubmission([]);

  assert.equal(result.ok, false);
  if (result.ok || result.reason !== "invalid_payload") return;

  assert.equal(result.fieldErrors.name, "required");
  assert.equal(result.fieldErrors.email, "required");
  assert.equal(result.fieldErrors.topic, "required");
  assert.equal(result.fieldErrors.message, "required");
});
