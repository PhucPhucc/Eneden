import { unstable_cache } from "next/cache";

import { buildSystemPrompt } from "@/lib/ai";
import { getAllAnimals } from "@/lib/firestore";

const getCachedSystemPrompt = unstable_cache(
  async () => buildSystemPrompt(await getAllAnimals()),
  ["eneden-ai-system-prompt"],
  { revalidate: 300 },
);

export function getAiSystemPrompt(): Promise<string> {
  return getCachedSystemPrompt();
}
