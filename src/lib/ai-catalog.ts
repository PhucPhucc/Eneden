import { unstable_cache } from "next/cache";

import type { AiCatalog } from "@/lib/ai";
import { getAllAnimals, getParks } from "@/lib/firestore";

async function getParksOrEmpty() {
  try {
    return await getParks();
  } catch (error: unknown) {
    // Parks only enrich answers; species questions should still work.
    console.error("[AI Catalog] Unable to load parks", error);
    return [];
  }
}

const getCachedCatalog = unstable_cache(
  async (): Promise<AiCatalog> => {
    const [animals, parks] = await Promise.all([
      getAllAnimals(),
      getParksOrEmpty(),
    ]);
    return { animals, parks };
  },
  ["eneden-ai-catalog"],
  { revalidate: 300 },
);

export function getAiCatalog(): Promise<AiCatalog> {
  return getCachedCatalog();
}
