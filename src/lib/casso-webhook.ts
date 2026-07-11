import { createHmac, timingSafeEqual } from "crypto";

export interface CassoTransaction {
  id?: number;
  tid?: string;
  reference?: string;
  description?: string;
  content?: string;
  remark?: string;
  note?: string;
  amount?: number;
  cusum_balance?: number;
  runningBalance?: number;
  when?: string;
  transactionDateTime?: string;
  subAccount?: string;
  accountNumber?: string;
  bankName?: string;
}

export interface CassoWebhookBody {
  error?: number;
  messages?: string;
  data?: CassoTransaction | CassoTransaction[];
}

/** Sắp xếp key object theo thứ tự A→Z (đệ quy) — theo sample chính thức Casso V2. */
export function sortObjectKeysByKey(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => sortObjectKeysByKey(item));
  }

  if (value !== null && typeof value === "object") {
    const record = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(record).sort()) {
      sorted[key] = sortObjectKeysByKey(record[key]);
    }
    return sorted;
  }

  return value;
}

function parseSignatureHeader(header: string | null): {
  timestamp: string;
  signature: string;
} | null {
  if (!header) return null;

  const match = header.match(/t=(\d+),v1=([a-f0-9]+)/i);
  if (!match) return null;

  return { timestamp: match[1], signature: match[2] };
}

function safeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  try {
    return timingSafeEqual(Buffer.from(a, "hex"), Buffer.from(b, "hex"));
  } catch {
    return false;
  }
}

/**
 * Xác thực chữ ký Casso Webhook V2.
 * message = `${timestamp}.${JSON.stringify(sortKeys(parsedBody))}`
 * HMAC-SHA512(secret, message) → hex
 */
function buildV2SignatureMessage(
  timestamp: string,
  payload: string,
  secret: string,
): string {
  return createHmac("sha512", secret)
    .update(`${timestamp}.${payload}`)
    .digest("hex");
}

/** Casso Webhook V2 — ký trên body JSON đã sort key (chuẩn chính thức). */
export function verifyCassoV2Signature(
  signatureHeader: string | null,
  parsedBody: CassoWebhookBody,
  secret: string,
): boolean {
  const parsed = parseSignatureHeader(signatureHeader);
  if (!parsed) return false;

  const sortedBody = sortObjectKeysByKey(parsedBody);
  const expected = buildV2SignatureMessage(
    parsed.timestamp,
    JSON.stringify(sortedBody),
    secret,
  );

  return safeEqualHex(expected, parsed.signature);
}

/** Fallback — một số bản tích hợp cũ ký trên raw body string. */
export function verifyCassoV2SignatureRawBody(
  signatureHeader: string | null,
  rawBody: string,
  secret: string,
): boolean {
  const parsed = parseSignatureHeader(signatureHeader);
  if (!parsed) return false;

  const expected = buildV2SignatureMessage(parsed.timestamp, rawBody, secret);
  return safeEqualHex(expected, parsed.signature);
}

/** Casso V1 gửi secure-token trên header, khớp với secure_token khi đăng ký webhook. */
export function verifyCassoV1SecureToken(
  secureTokenHeader: string | null,
  secret: string,
): boolean {
  if (!secureTokenHeader || !secret) return false;
  return secureTokenHeader === secret;
}

export function normalizeCassoTransactions(
  data: CassoWebhookBody["data"],
): CassoTransaction[] {
  if (!data) return [];
  return Array.isArray(data) ? data : [data];
}

/** Trích mã chứng nhận END-YYYY-XXXX từ nội dung CK (ngân hàng có thể bỏ gạch ngang/khoảng trắng). */
export function parseCertificateCode(description: string): string | null {
  const normalized = description.toUpperCase().replace(/\s+/g, " ");
  const match = normalized.match(/END[\s-]*(\d{4})[\s-]*([A-Z0-9]{4})/);
  if (!match) return null;
  return `END-${match[1]}-${match[2]}`;
}

export function getTransactionDescription(
  transaction: CassoTransaction,
): string {
  const record = transaction as Record<string, unknown>;
  for (const key of ["description", "content", "remark", "note"]) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value;
  }
  return "";
}

export function getBankTransactionId(transaction: CassoTransaction): string {
  return (
    transaction.tid ?? transaction.reference ?? String(transaction.id ?? "")
  );
}
