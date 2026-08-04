export interface CountryName {
  vi: string;
  en: string;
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
  Thailand: {
    vi: "Thái Lan",
    en: "Thailand",
    labelCoordinates: [101.0, 15.08],
  },
  Myanmar: {
    vi: "Myanmar",
    en: "Myanmar",
    labelCoordinates: [96.5, 21.11],
  },
};

export function getCountryName(name: string, locale: "vi" | "en"): string {
  const entry = countryNames[name];
  if (!entry) return name;
  return locale === "vi" ? entry.vi : entry.en;
}

export function getCountryLabelCoordinates(
  name: string,
  defaultCentroid: [number, number],
): [number, number] {
  const entry = countryNames[name];
  return entry?.labelCoordinates ?? defaultCentroid;
}
