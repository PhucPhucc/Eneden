import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";

import {
  type CassoWebhookBody,
  getBankTransactionId,
  getTransactionDescription,
  normalizeCassoTransactions,
  parseCertificateCode,
  verifyCassoV1SecureToken,
  verifyCassoV2Signature,
  verifyCassoV2SignatureRawBody,
} from "@/lib/casso-webhook";
import { getAdminDb } from "@/lib/firebase-admin";

export const runtime = "nodejs";

function isAuthorized(
  request: Request,
  parsedBody: CassoWebhookBody,
  rawBody: string,
  secret: string | undefined,
  isDev: boolean,
): { ok: boolean; method?: string } {
  if (isDev) {
    console.log("[Casso Webhook] Dev mode — bỏ qua xác thực chữ ký.");
    return { ok: true, method: "dev" };
  }

  if (!secret) {
    console.warn("[Casso Webhook] CASSO_WEBHOOK_SECRET chưa cấu hình.");
    return { ok: false };
  }

  const v2Header = request.headers.get("x-casso-signature");
  if (v2Header && verifyCassoV2Signature(v2Header, parsedBody, secret)) {
    return { ok: true, method: "v2-sorted" };
  }
  if (v2Header && verifyCassoV2SignatureRawBody(v2Header, rawBody, secret)) {
    return { ok: true, method: "v2-raw" };
  }

  const v1Header = request.headers.get("secure-token");
  if (verifyCassoV1SecureToken(v1Header, secret)) {
    return { ok: true, method: "v1-secure-token" };
  }

  console.warn(
    "[Casso Webhook] Unauthorized — chữ ký / secure-token không hợp lệ.",
  );
  return { ok: false };
}

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const parsedBody = JSON.parse(rawBody) as CassoWebhookBody;
    const webhookSecret = process.env.CASSO_WEBHOOK_SECRET;
    const isDev = process.env.NODE_ENV === "development";

    const auth = isAuthorized(
      request,
      parsedBody,
      rawBody,
      webhookSecret,
      isDev,
    );
    if (!auth.ok) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.log(`[Casso Webhook] Auth OK (${auth.method ?? "unknown"}).`);

    const transactions = normalizeCassoTransactions(parsedBody.data);
    if (transactions.length === 0) {
      return NextResponse.json(
        { message: "No transaction data" },
        { status: 200 },
      );
    }

    console.log(
      `[Casso Webhook] Nhận ${transactions.length} giao dịch từ Casso.`,
    );

    const db = getAdminDb();
    let confirmed = 0;

    for (const transaction of transactions) {
      const description = getTransactionDescription(transaction);
      const matchedCode = parseCertificateCode(description);
      if (!matchedCode) {
        console.log(
          `[Casso Webhook] Bỏ qua (không có mã Eneden): "${description}"`,
        );
        continue;
      }

      const paidAmount = transaction.amount ?? 0;
      const bankTransactionId = getBankTransactionId(transaction);
      if (!bankTransactionId) {
        console.warn(
          `[Casso Webhook] Bỏ qua ${matchedCode} — thiếu mã giao dịch ngân hàng.`,
        );
        continue;
      }

      const snapshot = await db
        .collection("sponsorships")
        .where("certificateCode", "==", matchedCode)
        .limit(1)
        .get();

      if (snapshot.empty) {
        console.warn(
          `[Casso Webhook] Không tìm thấy sponsorship: ${matchedCode}`,
        );
        continue;
      }

      const docSnap = snapshot.docs[0];
      const existing = docSnap.data();

      if (existing.status === "paid") {
        console.log(`[Casso Webhook] ${matchedCode} đã paid — bỏ qua.`);
        continue;
      }

      const expectedAmount = Number(existing.amount ?? 0);
      if (expectedAmount > 0 && paidAmount < expectedAmount) {
        console.warn(
          `[Casso Webhook] ${matchedCode} số tiền không đủ: nhận ${paidAmount}, cần ${expectedAmount}.`,
        );
        continue;
      }

      await docSnap.ref.update({
        status: "paid",
        paidAmount,
        bankTransactionId,
        paidAt: FieldValue.serverTimestamp(),
      });

      confirmed += 1;
      console.log(
        `[Casso Webhook] Xác nhận thanh toán: ${matchedCode} (${paidAmount}đ)`,
      );
    }

    return NextResponse.json({ success: true, confirmed }, { status: 200 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("[Casso Webhook Error]:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/** Health check — dùng khi cấu hình webhook trên Casso dashboard. */
export async function GET() {
  return NextResponse.json({
    ok: true,
    endpoint: "https://eneden.id.vn/api/webhook/casso",
  });
}
