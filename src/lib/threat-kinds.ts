import type { Animal, AnimalThreatKind } from "@/types/animal";

/**
 * Most catalog entries still list their threats as free text (Vietnamese,
 * sometimes English) rather than typed `threatCards`, so the kinds are also
 * recognised from keywords in that text.
 */
const KEYWORDS: Record<Exclude<AnimalThreatKind, "other">, RegExp> = {
  hunting: /săn|bẫy|hunt|poach|trap/i,
  trade: /buôn bán|trade|traffick/i,
  "habitat-loss":
    /môi trường sống|nơi cư trú|sinh cảnh|thảm cỏ|phá rừng|habitat|deforest/i,
  climate: /khí hậu|xâm nhập mặn|nước biển dâng|hạn hán|climate|salin/i,
  pollution: /ô nhiễm|hóa chất|thuốc trừ sâu|pollut|pesticide|chemical/i,
};

type ThreatSource = Pick<Animal, "threats" | "threatCards">;

/** Every threat kind a species faces, from its cards and its threat text. */
export function speciesThreatKinds(
  animal: ThreatSource,
): Set<AnimalThreatKind> {
  const kinds = new Set<AnimalThreatKind>(
    (animal.threatCards ?? []).map((card) => card.kind),
  );

  for (const text of animal.threats ?? []) {
    // Catalog arrays can hold nulls left over from the CMS.
    if (typeof text !== "string") continue;
    for (const [kind, pattern] of Object.entries(KEYWORDS)) {
      if (pattern.test(text)) kinds.add(kind as AnimalThreatKind);
    }
  }

  return kinds;
}

/** Whether a species faces any of the given threat kinds. */
export function facesAnyThreat(
  animal: ThreatSource,
  kinds: readonly AnimalThreatKind[],
): boolean {
  const faced = speciesThreatKinds(animal);
  return kinds.some((kind) => faced.has(kind));
}
