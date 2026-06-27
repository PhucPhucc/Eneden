import { randomUUID } from "crypto";

import { getDb } from "./db";
import type { CmsRegionDoc } from "./types";

export async function syncRegionToPrisma(doc: CmsRegionDoc): Promise<void> {
  const db = getDb();

  const existing = await db.query<{ id: string }>(
    'SELECT id FROM "Region" WHERE slug = $1',
    [doc.slug],
  );

  if (existing.rows.length > 0) {
    await db.query(
      `UPDATE "Region"
       SET "nameVi" = $2,
           "nameEn" = $3,
           province = $4,
           lat = $5,
           lng = $6,
           "heroImage" = $7,
           "descriptionVi" = $8,
           "descriptionEn" = $9
       WHERE slug = $1`,
      [
        doc.slug,
        doc.nameVi,
        doc.nameEn,
        doc.province,
        doc.lat,
        doc.lng,
        doc.heroImage,
        doc.descriptionVi,
        doc.descriptionEn,
      ],
    );
    return;
  }

  await db.query(
    `INSERT INTO "Region" (
       id, slug, "nameVi", "nameEn", province, lat, lng,
       "heroImage", "descriptionVi", "descriptionEn"
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
    [
      randomUUID(),
      doc.slug,
      doc.nameVi,
      doc.nameEn,
      doc.province,
      doc.lat,
      doc.lng,
      doc.heroImage,
      doc.descriptionVi,
      doc.descriptionEn,
    ],
  );
}

export async function deleteRegionFromPrisma(slug: string): Promise<void> {
  const db = getDb();

  await db.query(
    `DELETE FROM "RegionAnimal"
     WHERE "regionId" IN (SELECT id FROM "Region" WHERE slug = $1)`,
    [slug],
  );
  await db.query('DELETE FROM "Region" WHERE slug = $1', [slug]);
}
