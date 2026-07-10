import { createHmac } from "crypto";
import { NextResponse } from "next/server";

import { getAdminDb } from "@/lib/firebase-admin";

// Cấu trúc dữ liệu body từ Casso gửi về
interface CassoTransaction {
  id: number;
  tid: string;
  description: string;
  amount: number;
  cusum_balance: number;
  when: string;
  subAccount: string;
  bankName: string;
}

interface CassoWebhookBody {
  error: number;
  messages: string;
  data: CassoTransaction[];
}

/**
 * Xác thực chữ ký HMAC-SHA256 từ Casso
 * Header: x-casso-signature: t={timestamp},v1={signature}
 * Signature = HMAC_SHA256(secret, `${timestamp}.${bodyString}`)
 */
async function verifyCassoSignature(
  request: Request,
  rawBody: string,
  secret: string,
): Promise<boolean> {
  const sigHeader = request.headers.get("x-casso-signature");
  if (!sigHeader) {
    console.warn("[Casso Webhook] Thiếu header x-casso-signature");
    return false;
  }

  // Parse header dạng: t=1783614833553,v1=77177...
  const parts = Object.fromEntries(
    sigHeader.split(",").map((p) => p.split("=") as [string, string]),
  );
  const timestamp = parts["t"];
  const v1 = parts["v1"];

  if (!timestamp || !v1) {
    console.warn(
      "[Casso Webhook] Header signature không đúng định dạng:",
      sigHeader,
    );
    return false;
  }

  // Tạo chữ ký để so sánh — Casso dùng HMAC-SHA512
  const payload = `${timestamp}.${rawBody}`;
  const expectedSig = createHmac("sha512", secret)
    .update(payload)
    .digest("hex");

  const isValid = expectedSig === v1;
  if (!isValid) {
    console.warn("[Casso Webhook] Chữ ký không khớp.");
    console.warn("  Expected:", expectedSig.slice(0, 20) + "...");
    console.warn("  Received:", v1.slice(0, 20) + "...");
  }
  return isValid;
}

export async function POST(request: Request) {
  try {
    // Đọc raw body trước (cần để verify signature)
    const rawBody = await request.text();

    const webhookSecret = process.env.CASSO_WEBHOOK_SECRET;
    const isDev = process.env.NODE_ENV === "development";

    if (webhookSecret && !isDev) {
      // Chỉ verify chữ ký trong production (Vercel)
      const valid = await verifyCassoSignature(request, rawBody, webhookSecret);
      if (!valid) {
        console.warn("[Casso Webhook] Unauthorized — chữ ký không hợp lệ.");
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    } else if (isDev) {
      console.log("[Casso Webhook] ℹ️ Dev mode — bỏ qua xác thực chữ ký.");
    } else {
      console.warn("[Casso Webhook] ⚠️ CASSO_WEBHOOK_SECRET chưa cấu hình!");
    }

    const body: CassoWebhookBody = JSON.parse(rawBody);
    console.log(
      "[Casso Webhook] ✅ Xác thực thành công. Data:",
      JSON.stringify(body?.data?.length),
      "giao dịch",
    );

    if (!body.data || body.data.length === 0) {
      return NextResponse.json(
        { message: "No transaction data" },
        { status: 200 },
      );
    }

    const db = getAdminDb();

    for (const transaction of body.data) {
      const desc = (transaction.description ?? "").toUpperCase();

      // Tìm mã chứng nhận trong nội dung chuyển khoản
      // Hỗ trợ cả 2 dạng: END-2026-NA1I (có gạch ngang) và END2026NA1I (ngân hàng tự bỏ gạch ngang)
      const codeMatch = desc.match(/END-?(\d{4})-?([A-Z0-9]{4})/);
      if (!codeMatch) {
        console.log(
          `[Casso Webhook] Bỏ qua giao dịch (không có mã Eneden): "${transaction.description}"`,
        );
        continue;
      }

      const matchedCode = `END-${codeMatch[1]}-${codeMatch[2]}`;
      console.log(
        `[Casso Webhook] Tìm thấy mã: ${matchedCode}, Số tiền: ${transaction.amount}đ`,
      );

      // Tìm document trong Firestore theo certificateCode
      const snapshot = await db
        .collection("sponsorships")
        .where("certificateCode", "==", matchedCode)
        .get();

      if (snapshot.empty) {
        console.warn(
          `[Casso Webhook] Không tìm thấy sponsorship với mã: ${matchedCode}`,
        );
        continue;
      }

      // Cập nhật trạng thái thành "paid" — dùng Admin SDK nên không bị chặn bởi Firestore rules
      for (const docSnap of snapshot.docs) {
        if (docSnap.data().status !== "paid") {
          await docSnap.ref.update({
            status: "paid",
            paidAmount: transaction.amount,
            bankTransactionId: transaction.tid,
            paidAt: new Date(),
          });
          console.log(
            `[Casso Webhook] ✅ Xác nhận thanh toán thành công: ${matchedCode}`,
          );
        }
      }
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("[Casso Webhook Error]:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
