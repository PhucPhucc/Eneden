import { provinceNames } from "@/data/province-names";
import { getProvinceNameFromRegionSlug } from "@/data/province-slugs";
import { correctRegionSlugs, recordedSites } from "@/lib/bus-trip";
import type { ChatHighlightTerm } from "@/lib/bus-trip-chat";
import { localize, pickLocale } from "@/lib/locale-text";
import type { Animal } from "@/types/animal";
import type { BusTripSpecies } from "@/types/bus-trip";

/** Display name of a route's province; the slug if it is not a current province. */
export function provinceLabel(regionSlug: string, locale: string) {
  const name = getProvinceNameFromRegionSlug(regionSlug);
  const localized = name ? provinceNames[name] : undefined;
  return localized ? pickLocale(localized, locale) : regionSlug;
}

/** Short code printed on the ticket before the server hands out a number. */
export function ticketCode(ticketId: string) {
  return ticketId.replace(/-/g, "").slice(0, 6).toUpperCase();
}

/**
 * Words to highlight in the stage 1 chat: the provinces (and recorded sites)
 * stage 2 asks for, and the foods stage 3 asks the player to pick up.
 */
export function chatHighlightTerms(
  animal: Pick<Animal, "regionSlugs" | "mekongDistribution">,
  species: Pick<BusTripSpecies, "items">,
  locale: string,
): ChatHighlightTerm[] {
  const places = correctRegionSlugs(animal).flatMap((slug) => [
    provinceLabel(slug, locale),
    ...recordedSites(animal, slug).flatMap((site) => [
      localize(site, "province", locale),
      localize(site, "site", locale),
    ]),
  ]);
  const foods = species.items
    .filter((item) => item.kind === "food")
    .map((item) => localize(item, "name", locale));
  return [
    ...places.map((text) => ({ text, kind: "place" as const })),
    ...foods.map((text) => ({ text, kind: "food" as const })),
  ];
}
