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

  for (const doc of regions.docs) {
    await syncRegionToPrisma(doc as CmsRegionDoc);
  }

  // depth: 1 so that the regions relationship field is populated as objects
  // (with slug), not bare IDs — required by syncRegionAnimal.
  const animals = await payload.find({
    collection: "animals",
    limit: 1000,
    depth: 1,
    pagination: false,
  });

  for (const doc of animals.docs) {
    await syncAnimalToPrisma(doc as CmsAnimalDoc);
  }

  payload.logger.info(
    `CMS → Prisma backfill: ${regions.docs.length} regions, ${animals.docs.length} animals`,
  );
}
