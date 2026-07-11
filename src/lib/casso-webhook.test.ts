import assert from "node:assert/strict";
import { test } from "node:test";

import { createHmac } from "crypto";

import {
  getTransactionDescription,
  normalizeCassoTransactions,
  sortObjectKeysByKey,
  verifyCassoV1SecureToken,
  verifyCassoV2Signature,
  verifyCassoV2SignatureRawBody,
} from "./casso-webhook";
import {
  certificateCodeLookupVariants,
  parseCertificateCode,
} from "./sponsorship-certificate";

const sampleSecret = "test-secret-key";

const sampleWebhookBody = {
  error: 0,
  data: {
    id: 218897,
    reference: "FT24364030863634",
    description: "ENEDEN END-2026-AB12 ung ho",
    amount: 5000,
    runningBalance: 16775000,
    transactionDateTime: "2024-12-23 07:00:00",
    accountNumber: "123456789",
    bankName: "MBBank",
  },
};

function buildValidV2Signature(
  body: typeof sampleWebhookBody,
  secret: string,
  timestamp = "1734924830020",
): string {
  const sorted = sortObjectKeysByKey(body);
  const message = `${timestamp}.${JSON.stringify(sorted)}`;
  return createHmac("sha512", secret).update(message).digest("hex");
}

test("sortObjectKeysByKey sorts nested keys alphabetically", () => {
  const sorted = sortObjectKeysByKey({ z: 1, a: { y: 2, b: 3 } }) as Record<
    string,
    unknown
  >;
  assert.deepEqual(Object.keys(sorted), ["a", "z"]);
  assert.deepEqual(Object.keys(sorted.a as Record<string, unknown>), [
    "b",
    "y",
  ]);
});

test("verifyCassoV2Signature accepts valid Casso V2 signature", () => {
  const timestamp = "1734924830020";
  const signature = buildValidV2Signature(
    sampleWebhookBody,
    sampleSecret,
    timestamp,
  );
  const header = `t=${timestamp},v1=${signature}`;

  assert.equal(
    verifyCassoV2Signature(header, sampleWebhookBody, sampleSecret),
    true,
  );
});

test("verifyCassoV2Signature rejects invalid signature", () => {
  const header = "t=1734924830020,v1=deadbeef";
  assert.equal(
    verifyCassoV2Signature(header, sampleWebhookBody, sampleSecret),
    false,
  );
});

test("verifyCassoV1SecureToken matches secure-token header", () => {
  assert.equal(verifyCassoV1SecureToken("my-token", "my-token"), true);
  assert.equal(verifyCassoV1SecureToken("wrong", "my-token"), false);
});

test("normalizeCassoTransactions supports object or array data", () => {
  assert.equal(normalizeCassoTransactions(sampleWebhookBody.data).length, 1);
  assert.equal(normalizeCassoTransactions([{ description: "x" }]).length, 1);
});

test("verifyCassoV2SignatureRawBody accepts raw-body signature fallback", () => {
  const timestamp = "1734924830020";
  const rawBody = JSON.stringify(sampleWebhookBody);
  const signature = createHmac("sha512", sampleSecret)
    .update(`${timestamp}.${rawBody}`)
    .digest("hex");
  const header = `t=${timestamp},v1=${signature}`;

  assert.equal(
    verifyCassoV2SignatureRawBody(header, rawBody, sampleSecret),
    true,
  );
});

test("getTransactionDescription reads alternate Casso fields", () => {
  assert.equal(
    getTransactionDescription({ content: "END-2026-AB12" }),
    "END-2026-AB12",
  );
});

test("parseCertificateCode handles bank-stripped hyphens", () => {
  assert.equal(
    parseCertificateCode("chuyen khoan ENEDEN END2026AB12"),
    "END2026AB12",
  );
  assert.equal(parseCertificateCode("ENEDEN END-2026-AB12"), "END2026AB12");
  assert.equal(parseCertificateCode("khong co ma"), null);
});

test("certificateCodeLookupVariants includes hyphenated legacy codes", () => {
  const variants = certificateCodeLookupVariants("END2026AB12");
  assert.ok(variants.includes("END2026AB12"));
  assert.ok(variants.includes("END-2026-AB12"));
});
