/** Mã canonical không gạch ngang — khớp nội dung CK thực tế từ VietQR/ngân hàng. */
export function generateCertificateCode(): string {
  const year = new Date().getFullYear();
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `END${year}${suffix}`;
}

/**
 * Trích mã ENDYYYYXXXX từ nội dung CK.
 * Ngân hàng thường bỏ gạch ngang → luôn trả canonical không gạch.
 */
export function parseCertificateCode(description: string): string | null {
  const normalized = description.toUpperCase().replace(/\s+/g, "");
  const match = normalized.match(/END[\s-]*(\d{4})[\s-]*([A-Z0-9]{4})/);
  if (!match) return null;
  return `END${match[1]}${match[2]}`;
}

/** Các biến thể để tra Firestore (doc cũ có thể lưu END-YYYY-XXXX). */
export function certificateCodeLookupVariants(code: string): string[] {
  const parsed = parseCertificateCode(code);
  if (!parsed) return [code];

  const year = parsed.slice(3, 7);
  const suffix = parsed.slice(7);
  const hyphenated = `END-${year}-${suffix}`;

  return [...new Set([parsed, hyphenated, code])];
}
