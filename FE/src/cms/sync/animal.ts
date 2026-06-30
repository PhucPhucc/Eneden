import { randomUUID } from "crypto";

import type pg from "pg";

import { getDb } from "./db";
import type { CmsAnimalDoc } from "./types";

type LegacyFact = { vi: string; en: string };
type FactRecord = NonNullable<CmsAnimalDoc["facts"]>[number];

function isLegacyFact(fact: FactRecord | LegacyFact): fact is LegacyFact {
  return "vi" in fact && "en" in fact && !("titleVi" in fact);
}

export function normalizeFacts(
  facts: (FactRecord | LegacyFact)[] | null | undefined,
): FactRecord[] {
  return (facts ?? []).map((fact) => {
    if (isLegacyFact(fact)) {
      return {
        titleVi: "Sự thật thú vị",
        titleEn: "Fun fact",
        contentVi: fact.vi,
        contentEn: fact.en,
      };
    }

    return fact;
  });
}

function mapAnimalFields(doc: CmsAnimalDoc) {
  const galleryImages = (doc.galleryImages ?? []).map((item) => item.url);
  const threats = (doc.threats ?? []).map((item) => item.threat);
  const facts = normalizeFacts(doc.facts);
  const miniGame = {
    type: doc.miniGame?.type ?? null,
    config: doc.miniGame?.config ?? {},
  };

  return {
    galleryImages,
    threats,
    facts: JSON.stringify(facts),
    miniGame: JSON.stringify(miniGame),
    conservationTrend: doc.conservationTrend ?? null,
    population: doc.population ?? null,
  };
}

async function syncRegionAnimal(
  db: pg.Pool,
  animalId: string,
  regions: CmsAnimalDoc["regions"],
): Promise<void> {
  const regionSlugs: string[] = [];
  for (const r of regions ?? []) {
    if (typeof r === "object" && r !== null && "slug" in r) {
      regionSlugs.push(r.slug);
    }
  }

  await db.query('DELETE FROM "RegionAnimal" WHERE "animalId" = $1', [
    animalId,
  ]);

  if (regionSlugs.length === 0) return;

  const regionRows = await db.query<{ id: string }>(
    'SELECT id FROM "Region" WHERE slug = ANY($1::text[])',
    [regionSlugs],
  );

  for (const row of regionRows.rows) {
    await db.query(
      'INSERT INTO "RegionAnimal" ("animalId", "regionId") VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [animalId, row.id],
    );
  }
}

export async function syncAnimalToPrisma(doc: CmsAnimalDoc): Promise<void> {
  const db = getDb();
  const mapped = mapAnimalFields(doc);

  const existing = await db.query<{ id: string }>(
    'SELECT id FROM "Animal" WHERE slug = $1',
    [doc.slug],
  );

  let animalId: string;

  if (existing.rows.length > 0) {
    animalId = existing.rows[0].id;
    await db.query(
      `UPDATE "Animal"
       SET "nameVi" = $2,
           "nameEn" = $3,
           "scientificName" = $4,
           "redListStatus" = $5::"RedListStatus",
           "heroImage" = $6,
           "galleryImages" = $7,
           "descriptionVi" = $8,
           "descriptionEn" = $9,
           "storyVi" = $10,
           "storyEn" = $11,
           threats = $12,
           facts = $13::jsonb,
           "miniGame" = $14::jsonb,
           "conservationTrend" = $15,
           population = $16,
           "updatedAt" = NOW()
       WHERE slug = $1`,
      [
        doc.slug,
        doc.nameVi,
        doc.nameEn,
        doc.scientificName,
        doc.redListStatus,
        doc.heroImage,
        mapped.galleryImages,
        doc.descriptionVi,
        doc.descriptionEn,
        doc.storyVi,
        doc.storyEn,
        mapped.threats,
        mapped.facts,
        mapped.miniGame,
        mapped.conservationTrend,
        mapped.population,
      ],
    );
  } else {
    animalId = randomUUID();
    await db.query(
      `INSERT INTO "Animal" (
         id, slug, "nameVi", "nameEn", "scientificName", "redListStatus",
         "heroImage", "galleryImages", "descriptionVi", "descriptionEn",
         "storyVi", "storyEn", threats, facts, "miniGame",
         "conservationTrend", population, "createdAt", "updatedAt"
       )
       VALUES (
         $1, $2, $3, $4, $5, $6::"RedListStatus",
         $7, $8, $9, $10, $11, $12, $13, $14::jsonb, $15::jsonb,
         $16, $17, NOW(), NOW()
       )`,
      [
        animalId,
        doc.slug,
        doc.nameVi,
        doc.nameEn,
        doc.scientificName,
        doc.redListStatus,
        doc.heroImage,
        mapped.galleryImages,
        doc.descriptionVi,
        doc.descriptionEn,
        doc.storyVi,
        doc.storyEn,
        mapped.threats,
        mapped.facts,
        mapped.miniGame,
        mapped.conservationTrend,
        mapped.population,
      ],
    );
  }

  await syncRegionAnimal(db, animalId, doc.regions);
}

export async function deleteAnimalFromPrisma(slug: string): Promise<void> {
  const db = getDb();

  await db.query(
    `DELETE FROM "RegionAnimal"
     WHERE "animalId" IN (SELECT id FROM "Animal" WHERE slug = $1)`,
    [slug],
  );
  await db.query('DELETE FROM "Animal" WHERE slug = $1', [slug]);
}
