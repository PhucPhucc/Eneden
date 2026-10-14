/**
 * Creates the first shop products so the team can edit them in FireCMS.
 *
 * Usage:
 *   npm run shop:seed             # creates the missing sample products
 *   npm run shop:seed -- --force  # overwrites the samples (keeps createdAt)
 *
 * Placeholder photos come from `public/` and are uploaded to Cloudinary with
 * the same unsigned preset the CMS uses, so every URL passes the rules.
 *
 * Requires in .env.local: FIREBASE_SERVICE_ACCOUNT_PATH (or _JSON),
 * NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET.
 */
import { readFile } from "node:fs/promises";
import { basename, resolve } from "node:path";

import { config as loadEnv } from "dotenv";

import { getAdminDb } from "../src/lib/firebase-admin";
import { validateProductDraft } from "../src/lib/products";
import type { Product } from "../src/types/product";

loadEnv({ path: ".env.local" });

const force = process.argv.includes("--force");

const CLOUD_NAME = (process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "").trim();
const UPLOAD_PRESET = (
  process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET ?? "eneden_unsigned"
).trim();

const ANIMALS = [
  { id: "seu-dau-do", nameVi: "Sếu đầu đỏ", nameEn: "Sarus crane" },
  {
    id: "rai-ca-long-mui",
    nameVi: "Rái cá lông mũi",
    nameEn: "Hairy-nosed otter",
  },
  { id: "ca-sau-xiem", nameVi: "Cá sấu Xiêm", nameEn: "Siamese crocodile" },
  { id: "co-oc", nameVi: "Cò ốc", nameEn: "Asian openbill" },
];

type Sample = Omit<Product, "images"> & { placeholder: string };

const SAMPLES: Sample[] = [
  {
    slug: "bo-flashcard",
    status: "published",
    nameVi: "Bộ flashcard Sổ tay miền Tây",
    nameEn: "Mekong Journal flashcard deck",
    taglineVi: "Mỗi thẻ một người bạn hoang dã, kèm tình trạng Sách Đỏ.",
    taglineEn: "One wild friend per card, with its Red List status.",
    descriptionVi:
      "Bộ thẻ in hình các loài động vật Đồng bằng sông Cửu Long trong sổ tay ENEDEN.\n\n- Mặt trước: hình minh hoạ và tên loài\n- Mặt sau: tên khoa học, môi trường sống, tình trạng Sách Đỏ\n- Giấy dày, bo góc, hộp đựng bằng giấy kraft\n\n**Nội dung mẫu.** Hãy sửa lại mô tả, giá và ảnh trong CMS.",
    descriptionEn:
      "A deck printed with the Mekong Delta wildlife from the ENEDEN journal.\n\n- Front: illustration and species name\n- Back: scientific name, habitat and Red List status\n- Thick card stock, rounded corners, kraft paper box\n\n**Sample copy.** Edit the description, price and photos in the CMS.",
    price: 120000,
    compareAtPrice: 133000,
    inStock: true,
    sortOrder: 1,
    placeholder: "public/mascots/eneden-deer-directions.webp",
  },
  {
    slug: "moc-khoa-con-vat",
    status: "published",
    nameVi: "Móc khoá con vật",
    nameEn: "Animal keychain",
    taglineVi: "Mang một bạn hoang dã theo chùm chìa khoá.",
    taglineEn: "Take a wild friend along on your keys.",
    descriptionVi:
      "Móc khoá mica in hình các loài trong sổ tay, mỗi con vật một kiểu.\n\n- Chọn con vật ở phần bên dưới\n- Kích thước khoảng 5 cm, khoen kim loại\n\n**Nội dung mẫu.** Hãy sửa lại danh sách con vật, giá và ảnh trong CMS.",
    descriptionEn:
      "An acrylic keychain printed with a species from the journal, one design per animal.\n\n- Pick the animal below\n- About 5 cm tall, metal ring\n\n**Sample copy.** Edit the animal list, price and photos in the CMS.",
    price: 45000,
    compareAtPrice: 50000,
    inStock: true,
    sortOrder: 2,
    variantLabelVi: "Chọn con vật",
    variantLabelEn: "Choose an animal",
    variants: ANIMALS.map((animal) => ({ ...animal })),
    placeholder: "public/mascots/eneden-deer-reactions.webp",
  },
  {
    slug: "moc-khoa-keycap",
    status: "published",
    nameVi: "Móc khoá switch + keycap in hình động vật",
    nameEn: "Switch keychain with animal keycap",
    taglineVi: "Một phím cơ để bấm cho đỡ buồn tay, in hình bạn hoang dã.",
    taglineEn:
      "A clicky mechanical switch to fidget with, topped by a wild friend.",
    descriptionVi:
      "Móc khoá gắn switch cơ và keycap in hình các loài trong sổ tay.\n\n- Chọn con vật in trên keycap\n- Switch tactile, keycap nhựa PBT\n\n**Nội dung mẫu.** Hãy sửa lại danh sách con vật, giá và ảnh trong CMS.",
    descriptionEn:
      "A keychain with a mechanical switch and a keycap printed with a species from the journal.\n\n- Pick the animal on the keycap\n- Tactile switch, PBT keycap\n\n**Sample copy.** Edit the animal list, price and photos in the CMS.",
    price: 65000,
    compareAtPrice: 72000,
    inStock: true,
    sortOrder: 3,
    variantLabelVi: "Chọn con vật",
    variantLabelEn: "Choose an animal",
    variants: ANIMALS.map((animal) => ({ ...animal })),
    placeholder: "public/mascot-removebg-preview.png",
  },
];

async function uploadPlaceholder(path: string, slug: string): Promise<string> {
  if (!CLOUD_NAME)
    throw new Error(
      "NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME is missing in .env.local",
    );
  const file = await readFile(resolve(process.cwd(), path));
  const name = basename(path);
  const form = new FormData();
  form.append("file", new Blob([file]), name);
  form.append("upload_preset", UPLOAD_PRESET);
  form.append("folder", `eneden/products/${slug}`);
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    { method: "POST", body: form },
  );
  const body = (await response.json()) as {
    secure_url?: string;
    error?: { message?: string };
  };
  if (!response.ok || !body.secure_url)
    throw new Error(
      `Cloudinary upload failed for ${name}: ${body.error?.message ?? response.status}`,
    );
  return body.secure_url;
}

async function main() {
  const db = getAdminDb();
  for (const { placeholder, ...sample } of SAMPLES) {
    const ref = db.collection("products").doc(sample.slug);
    const snapshot = await ref.get();
    if (snapshot.exists && !force) {
      console.log(`- ${sample.slug}: already exists, skipped (use --force)`);
      continue;
    }
    const image = await uploadPlaceholder(placeholder, sample.slug);
    const product: Product = { ...sample, images: [image] };
    validateProductDraft(product);
    const now = new Date();
    await ref.set({
      ...product,
      createdAt: snapshot.exists ? (snapshot.get("createdAt") ?? now) : now,
      updatedAt: now,
    });
    console.log(
      `✓ ${sample.slug}: ${snapshot.exists ? "updated" : "created"} (${image})`,
    );
  }
  console.log(
    '\nMở /cms/admin → Content → "Sản phẩm / Shop" để sửa tên, giá, ảnh và biến thể.',
  );
}

main().catch((error: unknown) => {
  console.error("Seeding products failed:", error);
  process.exit(1);
});
