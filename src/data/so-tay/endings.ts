import type { StoryFlag } from "@/types/so-tay";

/**
 * Endings the main menu collects (docs/so-tay-cua-ngoai-chuong-1.md,
 * section 7). Chapter 1 ends one of two ways, depending on whether chú Tư
 * found new work (the "end-tu" branch of the "end" scene).
 */
export interface EndingDefinition {
  id: string;
  /** The beat that ends the chapter; named after its scene until built. */
  after: string;
  /** Reached only with this flag set… */
  flag?: StoryFlag;
  /** …or only without it. */
  without?: StoryFlag;
}

export const ENDINGS: readonly EndingDefinition[] = [
  { id: "c1-xuong", after: "end", flag: "tu.newJob" },
  { id: "c1-dong-nang", after: "end", without: "tu.newJob" },
];
