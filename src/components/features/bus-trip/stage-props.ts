import type { Locale } from "@/i18n/config";
import type { Animal } from "@/types/animal";
import type { BusTripProgress, BusTripSpecies } from "@/types/bus-trip";

export interface StageProps {
  animal: Animal;
  species: BusTripSpecies;
  progress: BusTripProgress;
  locale: Locale;
  onUpdate: (patch: Partial<BusTripProgress>) => void;
}
