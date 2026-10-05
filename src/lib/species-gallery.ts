import { AT_RISK_STATUSES, RED_LIST_SEVERITY } from "@/data/red-list";
import type { Animal } from "@/types/animal";

const MAX_CARDS = 12;

export function pickGallerySpecies(animals: Animal[]) {
  const redListed = animals.filter((animal) =>
    AT_RISK_STATUSES.includes(animal.redListStatus),
  );
  return [...(redListed.length ? redListed : animals)]
    .sort(
      (a, b) =>
        RED_LIST_SEVERITY.indexOf(a.redListStatus) -
        RED_LIST_SEVERITY.indexOf(b.redListStatus),
    )
    .slice(0, MAX_CARDS);
}
