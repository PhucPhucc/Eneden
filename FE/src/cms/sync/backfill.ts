import type { Payload } from "payload";

import { syncAnimalToPrisma } from "./animal";
import { syncRegionToPrisma } from "./region";
import type { CmsAnimalDoc, CmsRegionDoc } from "./types";

export async function syncAllToPrisma(payload: Payload): Promise<void> {
  const [regions, animals] = await Promise.all([
    payload.find({
      collection: "regions",
      limit: 1000,
      depth: 0,
      pagination: false,
    }),
    payload.find({
      collection: "animals",
      limit: 1000,
      depth: 1,
      pagination: false,
    }),
  ]);

  for (const doc of regions.docs) {
    await syncRegionToPrisma(doc as CmsRegionDoc);
  }

  for (const doc of animals.docs) {
    await syncAnimalToPrisma(doc as CmsAnimalDoc);
  }

  payload.logger.info(
    `CMS → Prisma backfill: ${regions.docs.length} regions, ${animals.docs.length} animals`,
  );
}
