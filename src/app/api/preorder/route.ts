import { NextResponse } from "next/server";

import { parseBundle, sortBundles } from "@/lib/bundles";
import { cartSummary } from "@/lib/cart";
import { getClientKey } from "@/lib/client-key";
import { createContactRateLimiter } from "@/lib/contact-rate-limit";
import { getAdminDb } from "@/lib/firebase-admin";
import {
  appendSheetRows,
  getPreorderSheet,
  sheetIsEmpty,
  SheetsApiError,
  SheetsConfigError,
} from "@/lib/google-sheets";
import {
  createOrderCode,
  PREORDER_REQUEST_MAX_BYTES,
  PREORDER_SHEET_HEADER,
  preorderSheetRow,
  validatePreorder,
} from "@/lib/preorder";
import { parseProduct } from "@/lib/products";
import type { Bundle } from "@/types/bundle";
import type { Product } from "@/types/product";

export const runtime = "nodejs";

/** A handful of orders per visitor per hour is plenty for a showroom. */
const rateLimiter = createContactRateLimiter({
  maxRequests: 5,
  windowMs: 60 * 60 * 1000,
  maxTrackedClients: 5_000,
});

function json(body: unknown, status: number, headers?: HeadersInit) {
  const merged = new Headers(headers);
  merged.set("Cache-Control", "no-store");
  return NextResponse.json(body, { status, headers: merged });
}

function fail(
  code: string,
  status: number,
  extra?: { fieldErrors?: unknown; headers?: HeadersInit },
) {
  return json(
    {
      success: false,
      error: {
        code,
        ...(extra?.fieldErrors ? { fieldErrors: extra.fieldErrors } : {}),
      },
    },
    status,
    extra?.headers,
  );
}

async function readJson(request: Request): Promise<unknown> {
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > PREORDER_REQUEST_MAX_BYTES) throw new RangeError();
  const raw = await request.text();
  if (Buffer.byteLength(raw) > PREORDER_REQUEST_MAX_BYTES)
    throw new RangeError();
  return JSON.parse(raw) as unknown;
}

/** Published products, read with the admin SDK so prices come from Firestore. */
async function loadProducts(slugs: string[]): Promise<Product[]> {
  const db = getAdminDb();
  const snapshots = await db.getAll(
    ...slugs.map((slug) => db.collection("products").doc(slug)),
  );
  const products: Product[] = [];
  for (const snapshot of snapshots) {
    if (!snapshot.exists) continue;
    const product = parseProduct(snapshot.data(), snapshot.id);
    if (product) products.push(product);
  }
  return products;
}

/** Published combos, so the sheet shows the same total the visitor saw. */
async function loadBundles(): Promise<Bundle[]> {
  const snapshot = await getAdminDb()
    .collection("bundles")
    .where("status", "==", "published")
    .get();
  const bundles: Bundle[] = [];
  for (const entry of snapshot.docs) {
    const bundle = parseBundle(entry.data(), entry.id);
    if (bundle) bundles.push(bundle);
  }
  return sortBundles(bundles);
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await readJson(request);
  } catch (error) {
    return error instanceof RangeError
      ? fail("PAYLOAD_TOO_LARGE", 413)
      : fail("INVALID_JSON", 400);
  }

  const validation = validatePreorder(payload);
  // Bots get the same shape as a real order; nothing is written.
  if (!validation.ok && validation.reason === "spam")
    return json({ success: true, code: createOrderCode(new Date()) }, 201);
  if (!validation.ok)
    return fail("VALIDATION_ERROR", 400, {
      fieldErrors: validation.fieldErrors,
    });

  const clientKey = getClientKey(request);
  if (clientKey) {
    const limit = rateLimiter.consume(clientKey);
    if (!limit.allowed)
      return fail("RATE_LIMITED", 429, {
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      });
  }

  const order = validation.value;
  let sheet;
  try {
    sheet = getPreorderSheet();
  } catch (error) {
    if (error instanceof SheetsConfigError) {
      console.error("[Preorder] " + error.message);
      return fail("NOT_CONFIGURED", 503);
    }
    throw error;
  }

  try {
    const slugs = [...new Set(order.items.map((item) => item.productSlug))];
    const [products, bundles] = await Promise.all([
      loadProducts(slugs),
      loadBundles(),
    ]);
    const summary = cartSummary(order.items, products, bundles);
    // The cart was built against an older catalog: let the visitor review it.
    if (summary.dropped > 0 || !summary.lines.length)
      return fail("CART_CHANGED", 409);
    if (summary.lines.some((line) => !line.available))
      return fail("OUT_OF_STOCK", 409);

    const code = createOrderCode(new Date());
    const row = preorderSheetRow({
      code,
      submittedAt: new Date(),
      order,
      summary,
    });
    const rows = (await sheetIsEmpty(sheet))
      ? [PREORDER_SHEET_HEADER, row]
      : [row];
    await appendSheetRows(sheet, rows);
    return json({ success: true, code }, 201);
  } catch (error) {
    console.error("[Preorder Error]", error);
    // Sheet not shared / API disabled / wrong id: a setup gap, not a bug.
    if (error instanceof SheetsApiError && error.isSetupProblem)
      return fail("NOT_CONFIGURED", 503);
    return fail("SUBMISSION_FAILED", 500);
  }
}
