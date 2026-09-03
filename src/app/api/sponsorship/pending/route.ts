import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";

import { getAdminDb } from "@/lib/firebase-admin";
import { generateCertificateCode } from "@/lib/sponsorship-certificate";

export const runtime = "nodejs";

const ALLOWED_AMOUNTS = new Set([5000, 10000, 50000, 100000]);

interface CreatePendingBody {
  userName?: string;
  animalSlug?: string;
  amount?: number;
  message?: string | null;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreatePendingBody;
    const animalSlug = body.animalSlug?.trim();
    const amount = Number(body.amount);

    if (!animalSlug) {
      return NextResponse.json(
        { error: "Missing animalSlug" },
        { status: 400 },
      );
    }

    if (!ALLOWED_AMOUNTS.has(amount)) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
    }

    const certificateCode = generateCertificateCode();
    const db = getAdminDb();

    const docRef = await db.collection("sponsorships").add({
      userName: body.userName?.trim() || "Anonymous",
      animalSlug,
      amount,
      certificateCode,
      message: body.message?.trim() || null,
      status: "pending",
      createdAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({
      id: docRef.id,
      certificateCode,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("[Sponsorship Pending Error]:", message);
    return NextResponse.json(
      { error: "Unable to create the sponsorship request." },
      { status: 500 },
    );
  }
}
