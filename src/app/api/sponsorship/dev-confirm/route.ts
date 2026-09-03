import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";

import { getAdminDb } from "@/lib/firebase-admin";

export const runtime = "nodejs";

interface DevConfirmBody {
  docId?: string;
}

// Chỉ dùng khi dev localhost — Casso không gọi được localhost nên endpoint này
// giả lập việc webhook cập nhật status=paid để test luồng UI đầy đủ.
export async function POST(request: Request) {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const body = (await request.json()) as DevConfirmBody;
    const docId = body.docId?.trim();

    if (!docId) {
      return NextResponse.json({ error: "Missing docId" }, { status: 400 });
    }

    const db = getAdminDb();
    const docRef = db.collection("sponsorships").doc(docId);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return NextResponse.json(
        { error: "Sponsorship not found" },
        { status: 404 },
      );
    }

    await docRef.update({
      status: "paid",
      paidAmount: docSnap.data()?.amount ?? 0,
      bankTransactionId: `DEV-${Date.now()}`,
      paidAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("[Sponsorship Dev Confirm Error]:", message);
    return NextResponse.json(
      { error: "Unable to confirm the sponsorship." },
      { status: 500 },
    );
  }
}
