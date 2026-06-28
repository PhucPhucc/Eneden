import type { Payload } from "payload";

import { syncAnimalToPrisma } from "./animal";
import { syncRegionToPrisma } from "./region";
import type { CmsAnimalDoc, CmsRegionDoc } from "./types";

export async function syncAllToPrisma(payload: Payload): Promise<void> {
  // Regions must be synced first so their UUIDs exist in the public schema
  // before animals attempt to insert into the RegionAnimal join table.
  const regions = await payload.find({
    collection: "regions",
    limit: 1000,
    depth: 0,
    pagination: false,
  });

  let regionsFailed = 0;
  for (const doc of regions.docs) {
    try {
      await syncRegionToPrisma(doc as CmsRegionDoc);
    } catch (err) {
      regionsFailed++;
      const msg = err instanceof Error ? err.message : String(err);
      payload.logger.error(`Backfill: failed to sync region "${(doc as CmsRegionDoc).slug}": ${msg}`);
    }
  }

  // depth: 1 so that the regions relationship field is populated as objects
  // (with slug), not bare IDs — required by syncRegionAnimal.
  const animals = await payload.find({
    collection: "animals",
    limit: 1000,
    depth: 1,
    pagination: false,
  });

  let animalsFailed = 0;
  for (const doc of animals.docs) {
    try {
      await syncAnimalToPrisma(doc as CmsAnimalDoc);
    } catch (err) {
      animalsFailed++;
      const msg = err instanceof Error ? err.message : String(err);
      payload.logger.error(`Backfill: failed to sync animal "${(doc as CmsAnimalDoc).slug}": ${msg}`);
    }
  }

  payload.logger.info(
    `CMS → Prisma backfill: ${regions.docs.length - regionsFailed}/${regions.docs.length} regions, ${animals.docs.length - animalsFailed}/${animals.docs.length} animals synced successfully`,
  );
}
