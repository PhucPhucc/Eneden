import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";

import {
  type CassoWebhookBody,
  getBankTransactionId,
  getTransactionDescription,
  normalizeCassoTransactions,
  verifyCassoV1SecureToken,
  verifyCassoV2Signature,
  verifyCassoV2SignatureRawBody,
} from "@/lib/casso-webhook";
import { logCassoWebhookEvent } from "@/lib/casso-webhook-log";
import { getAdminDb } from "@/lib/firebase-admin";
import { getFirebaseAdminDiagnostics } from "@/lib/firebase-admin-diagnostics";
import {
  certificateCodeLookupVariants,
  parseCertificateCode,
} from "@/lib/sponsorship-certificate";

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
  const skippedReasons: string[] = [];
  const descriptions: string[] = [];
  const matchedCodes: string[] = [];
  let confirmed = 0;
  let authMethod: string | undefined;
  let authorized = false;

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
    authorized = auth.ok;
    authMethod = auth.method;

    if (!auth.ok) {
      await logCassoWebhookEvent({
        authorized: false,
        transactionCount: normalizeCassoTransactions(parsedBody.data).length,
        descriptions: normalizeCassoTransactions(parsedBody.data).map(
          getTransactionDescription,
        ),
        matchedCodes: [],
        confirmed: 0,
        skippedReasons: ["unauthorized"],
        error: "Unauthorized",
      });
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.log(`[Casso Webhook] Auth OK (${auth.method ?? "unknown"}).`);

    const transactions = normalizeCassoTransactions(parsedBody.data);
    if (transactions.length === 0) {
      await logCassoWebhookEvent({
        authorized: true,
        authMethod,
        transactionCount: 0,
        descriptions: [],
        matchedCodes: [],
        confirmed: 0,
        skippedReasons: ["no-transactions"],
      });
      return NextResponse.json(
        { message: "No transaction data" },
        { status: 200 },
      );
    }

    console.log(
      `[Casso Webhook] Nhận ${transactions.length} giao dịch từ Casso.`,
    );

    const db = getAdminDb();

    for (const transaction of transactions) {
      const description = getTransactionDescription(transaction);
      descriptions.push(description);

      const matchedCode = parseCertificateCode(description);
      if (!matchedCode) {
        skippedReasons.push(`no-code:${description.slice(0, 80)}`);
        console.log(
          `[Casso Webhook] Bỏ qua (không có mã Eneden): "${description}"`,
        );
        continue;
      }

      matchedCodes.push(matchedCode);

      const paidAmount = transaction.amount ?? 0;
      const bankTransactionId = getBankTransactionId(transaction);
      if (!bankTransactionId) {
        skippedReasons.push(`no-bank-id:${matchedCode}`);
        console.warn(
          `[Casso Webhook] Bỏ qua ${matchedCode} — thiếu mã giao dịch ngân hàng.`,
        );
        continue;
      }

      const lookupCodes = certificateCodeLookupVariants(matchedCode);
      let docSnap = null;

      for (const code of lookupCodes) {
        const snapshot = await db
          .collection("sponsorships")
          .where("certificateCode", "==", code)
          .limit(1)
          .get();
        if (!snapshot.empty) {
          docSnap = snapshot.docs[0];
          break;
        }
      }

      if (!docSnap) {
        skippedReasons.push(`not-found:${matchedCode}`);
        console.warn(
          `[Casso Webhook] Không tìm thấy sponsorship: ${matchedCode}`,
        );
        continue;
      }

      const existing = docSnap.data();

      if (existing.status === "paid") {
        skippedReasons.push(`already-paid:${matchedCode}`);
        console.log(`[Casso Webhook] ${matchedCode} đã paid — bỏ qua.`);
        continue;
      }

      const expectedAmount = Number(existing.amount ?? 0);
      if (expectedAmount > 0 && paidAmount < expectedAmount) {
        skippedReasons.push(
          `amount-mismatch:${matchedCode}:${paidAmount}<${expectedAmount}`,
        );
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

    await logCassoWebhookEvent({
      authorized: true,
      authMethod,
      transactionCount: transactions.length,
      descriptions,
      matchedCodes,
      confirmed,
      skippedReasons,
    });

    return NextResponse.json({ success: true, confirmed }, { status: 200 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("[Casso Webhook Error]:", message);

    await logCassoWebhookEvent({
      authorized,
      authMethod,
      transactionCount: 0,
      descriptions,
      matchedCodes,
      confirmed,
      skippedReasons,
      error: message,
    });

    return NextResponse.json(
      { error: "Unable to process the webhook." },
      { status: 500 },
    );
  }
}

/** Health check + cấu hình (không lộ secret). */
export async function GET() {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const admin = getFirebaseAdminDiagnostics();
  const clientProjectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? null;

  let adminWriteOk = false;
  let adminWriteError: string | null = null;
  if (admin.configured) {
    try {
      getAdminDb();
      adminWriteOk = true;
    } catch (error: unknown) {
      adminWriteError = error instanceof Error ? error.message : String(error);
    }
  }

  return NextResponse.json({
    ok: true,
    endpoint: "https://eneden.id.vn/api/webhook/casso",
    config: {
      cassoSecretConfigured: Boolean(process.env.CASSO_WEBHOOK_SECRET),
      firebaseAdminConfigured: admin.configured,
      firebaseAdminProjectId: admin.projectId,
      firebaseClientProjectId: clientProjectId,
      projectsMatch:
        admin.projectId !== null &&
        clientProjectId !== null &&
        admin.projectId === clientProjectId,
      firebaseAdminSource: admin.source,
      firebaseAdminError: admin.error,
      firebaseAdminInitOk: adminWriteOk,
      firebaseAdminInitError: adminWriteError,
    },
  });
}
