import { RED_LIST_SEVERITY } from "@/data/red-list";
import { localize } from "@/lib/locale-text";
import type { Animal } from "@/types/animal";
import type { RedListStatus } from "@/types/region";

/** Every species, most threatened first, then by name in the visitor's language. */
export function sortLibrarySpecies(animals: Animal[], locale: string) {
  return [...animals].sort(
    (a, b) =>
      RED_LIST_SEVERITY.indexOf(a.redListStatus) -
        RED_LIST_SEVERITY.indexOf(b.redListStatus) ||
      localize(a, "name", locale).localeCompare(
        localize(b, "name", locale),
        locale,
      ),
  );
}

/** Red List statuses present in the catalog, in severity order, with counts. */
export function countByStatus(animals: Animal[]) {
  return RED_LIST_SEVERITY.map((status) => ({
    status,
    count: animals.filter((animal) => animal.redListStatus === status).length,
  })).filter(({ count }) => count > 0);
}

/** `null` keeps every species. */
export function filterByStatus(
  animals: Animal[],
  status: RedListStatus | null,
) {
  return status
    ? animals.filter((animal) => animal.redListStatus === status)
    : animals;
}
