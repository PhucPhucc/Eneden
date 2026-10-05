import { jsonSchema, tool } from "ai";

import type { Locale } from "@/i18n/config";
import type { AiCatalog } from "@/lib/ai";
import { isRecord, isSlug } from "@/lib/guards";
import { localize } from "@/lib/locale-text";
import type { RedListStatus } from "@/types/region";

export type AnimalCardOutput =
  | {
      found: true;
      slug: string;
      name: string;
      scientificName: string;
      redListStatus: RedListStatus;
      heroImage: string;
    }
  | { found: false };

export type ParkCardOutput =
  | { found: true; slug: string; name: string; heroImage: string }
  | { found: false };

const slugInput = jsonSchema<{ slug: string }>(
  {
    type: "object",
    properties: {
      slug: { type: "string", description: "A slug from the catalog lists." },
    },
    required: ["slug"],
    additionalProperties: false,
  },
  {
    validate: (value) =>
      isRecord(value) && isSlug(value.slug)
        ? { success: true, value: { slug: value.slug } }
        : { success: false, error: new Error("Expected a catalog slug.") },
  },
);

export function findAnimalCard(
  catalog: AiCatalog,
  slug: string,
  locale: Locale,
): AnimalCardOutput {
  const animal = catalog.animals.find((entry) => entry.slug === slug);
  if (!animal) return { found: false };

  return {
    found: true,
    slug: animal.slug,
    name: localize(animal, "name", locale),
    scientificName: animal.scientificName,
    redListStatus: animal.redListStatus,
    heroImage: animal.heroImage,
  };
}

export function findParkCard(
  catalog: AiCatalog,
  slug: string,
  locale: Locale,
): ParkCardOutput {
  const park = catalog.parks.find((entry) => entry.slug === slug);
  if (!park) return { found: false };

  return {
    found: true,
    slug: park.slug,
    name: localize(park, "name", locale),
    heroImage: park.heroImage,
  };
}

/** Catalog-only tools: they render link cards in the chat, nothing else. */
export function createChatTools(catalog: AiCatalog, locale: Locale) {
  return {
    showAnimalCard: tool({
      description:
        "Show a card linking to a species page. Use it when the answer is about one specific species.",
      inputSchema: slugInput,
      execute: ({ slug }) => findAnimalCard(catalog, slug, locale),
    }),
    showPark: tool({
      description:
        "Show a card linking to a park page. Use it when the answer is about one specific park.",
      inputSchema: slugInput,
      execute: ({ slug }) => findParkCard(catalog, slug, locale),
    }),
  };
}
