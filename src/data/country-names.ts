import { pickLocale } from "@/lib/locale-text";
import type { LocalizedName } from "@/types/gamification";

export interface CountryName extends LocalizedName {
  labelCoordinates?: [number, number];
}

export const countryNames: Record<string, CountryName> = {
  Cambodia: {
    vi: "Campuchia",
    en: "Cambodia",
    labelCoordinates: [104.9, 12.72],
  },
  Laos: {
    vi: "Lào",
    en: "Laos",
    labelCoordinates: [103.77, 18.49],
  },
  China: {
    vi: "Trung Quốc",
    en: "China",
    labelCoordinates: [106.5, 23.2],
  },
};

export function getCountryName(name: string, locale: "vi" | "en"): string {
  const entry = countryNames[name];
  return entry ? pickLocale(entry, locale) : name;
}

export function getCountryLabelCoordinates(
  name: string,
  defaultCentroid: [number, number],
): [number, number] {
  const entry = countryNames[name];
  return entry?.labelCoordinates ?? defaultCentroid;
}
