import { RED_LIST_SEVERITY } from "@/data/red-list";
import { configArray } from "@/lib/animal-games";
import { compact, oneOf, optionalText } from "@/lib/animal-journal";
import { isPositive, isRecord, isSlug, isText } from "@/lib/guards";
import type {
  AnimalImageCredit,
  AnimalInfoRow,
  AnimalMekongSite,
  AnimalProtection,
  AnimalResearch,
  AnimalSource,
  AnimalSubspecies,
  AnimalTaxon,
  AnimalTaxonomy,
  CitesAppendix,
  VnDecreeGroup,
} from "@/types/animal";

export const VN_DECREE_GROUPS: readonly VnDecreeGroup[] = ["IB", "IIB"];

export const CITES_APPENDICES: readonly CitesAppendix[] = ["I", "II", "III"];

/** Research fields stored as bilingual label → value rows. */
export const INFO_ROW_FIELDS = [
  "identification",
  "dietDetails",
  "habitatDetails",
  "reproduction",
  "worldDistribution",
  "ecologicalRoles",
] as const;

export type InfoRowField = (typeof INFO_ROW_FIELDS)[number];

/**
 * An https URL with tracking parameters (`utm_*`) removed, or undefined when
 * the value is not a usable link.
 */
export function cleanUrl(value: unknown): string | undefined {
  if (!isText(value)) return undefined;
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    return undefined;
  }
  if (url.protocol !== "https:") return undefined;
  for (const key of [...url.searchParams.keys()])
    if (key.startsWith("utm_")) url.searchParams.delete(key);
  return url.toString();
}

export function parseInfoRow(value: unknown): AnimalInfoRow | null {
  if (!isRecord(value)) return null;
  const { labelVi, labelEn, valueVi, valueEn } = value;
  if (![labelVi, labelEn, valueVi, valueEn].every(isText)) return null;
  return {
    labelVi: String(labelVi).trim(),
    labelEn: String(labelEn).trim(),
    valueVi: String(valueVi).trim(),
    valueEn: String(valueEn).trim(),
  };
}

function parseTaxon(value: unknown): AnimalTaxon | undefined {
  if (!isRecord(value) || !isText(value.scientific)) return undefined;
  return compact<AnimalTaxon>({
    scientific: value.scientific.trim(),
    vi: optionalText(value.vi),
    en: optionalText(value.en),
  });
}

export function parseTaxonomy(value: unknown): AnimalTaxonomy | undefined {
  if (!isRecord(value)) return undefined;
  const taxonomy = compact<AnimalTaxonomy>({
    class: parseTaxon(value.class),
    order: parseTaxon(value.order),
    family: parseTaxon(value.family),
  });
  return Object.keys(taxonomy).length ? taxonomy : undefined;
}

export function parseSubspecies(value: unknown): AnimalSubspecies | undefined {
  if (!isRecord(value) || !isText(value.scientific)) return undefined;
  return compact<AnimalSubspecies>({
    scientific: value.scientific.trim(),
    nameVi: optionalText(value.nameVi),
    nameEn: optionalText(value.nameEn),
  });
}

export function parseMekongSite(value: unknown): AnimalMekongSite | null {
  if (!isRecord(value)) return null;
  const { provinceVi, provinceEn, siteVi, siteEn } = value;
  if (![provinceVi, provinceEn, siteVi, siteEn].every(isText)) return null;
  if (isText(value.regionSlug) && !isSlug(value.regionSlug.trim())) return null;
  return compact<AnimalMekongSite>({
    regionSlug: optionalText(value.regionSlug),
    provinceVi: String(provinceVi).trim(),
    provinceEn: String(provinceEn).trim(),
    siteVi: String(siteVi).trim(),
    siteEn: String(siteEn).trim(),
  });
}

export function parseProtection(value: unknown): AnimalProtection | undefined {
  if (!isRecord(value)) return undefined;
  const protection = compact<AnimalProtection>({
    iucnYear: isPositive(value.iucnYear) ? value.iucnYear : undefined,
    vnRedBook: oneOf(value.vnRedBook, RED_LIST_SEVERITY),
    vnRedBookEdition: isPositive(value.vnRedBookEdition)
      ? value.vnRedBookEdition
      : undefined,
    decreeGroup: oneOf(value.decreeGroup, VN_DECREE_GROUPS),
    cites: oneOf(value.cites, CITES_APPENDICES),
    noteVi: optionalText(value.noteVi),
    noteEn: optionalText(value.noteEn),
  });
  return Object.keys(protection).length ? protection : undefined;
}

export function parseSource(value: unknown): AnimalSource | null {
  if (!isRecord(value) || !isText(value.label)) return null;
  const url = cleanUrl(value.url);
  return url ? { label: value.label.trim(), url } : null;
}

export function parseImageCredit(value: unknown): AnimalImageCredit | null {
  if (!isRecord(value) || !isText(value.author)) return null;
  const imageUrl = cleanUrl(value.imageUrl);
  const sourceUrl = cleanUrl(value.sourceUrl);
  if (isText(value.imageUrl) && !imageUrl) return null;
  if (isText(value.sourceUrl) && !sourceUrl) return null;
  return compact<AnimalImageCredit>({
    imageUrl,
    author: value.author.trim(),
    sourceUrl,
    license: optionalText(value.license),
  });
}

function parseList<T>(
  value: unknown,
  parse: (entry: unknown) => T | null,
): T[] | undefined {
  const list = configArray(value)
    .map(parse)
    .filter((entry): entry is T => entry !== null);
  return list.length ? list : undefined;
}

/** All research fields of an animal doc; malformed entries are dropped. */
export function parseAnimalResearch(data: unknown): AnimalResearch {
  if (!isRecord(data)) return {};
  const rows = Object.fromEntries(
    INFO_ROW_FIELDS.map((field) => [
      field,
      parseList(data[field], parseInfoRow),
    ]),
  ) as Pick<AnimalResearch, InfoRowField>;
  return compact<AnimalResearch>({
    taxonomy: parseTaxonomy(data.taxonomy),
    subspecies: parseSubspecies(data.subspecies),
    ...rows,
    mekongDistribution: parseList(data.mekongDistribution, parseMekongSite),
    protection: parseProtection(data.protection),
    sources: parseList(data.sources, parseSource),
    imageCredits: parseList(data.imageCredits, parseImageCredit),
  });
}

function checkList(
  values: Record<string, unknown>,
  field: string,
  parse: (entry: unknown) => unknown,
  rule: string,
) {
  const value = values[field];
  if (value === undefined || value === null) return;
  configArray(value).forEach((entry, index) => {
    if (parse(entry) === null)
      throw new Error(`${field} #${index + 1}: ${rule}`);
  });
}

function checkEnum(
  record: Record<string, unknown>,
  key: string,
  allowed: readonly string[],
  path: string,
) {
  const value = record[key];
  if (value === undefined || value === null || value === "") return;
  if (!allowed.includes(value as string))
    throw new Error(`${path}.${key}: must be one of ${allowed.join(", ")}`);
}

/**
 * CMS and sync guard: rejects a save instead of silently dropping a row, so
 * editors see why a half-translated entry would disappear from the page.
 */
export function validateAnimalResearch(values: Record<string, unknown>): void {
  for (const field of INFO_ROW_FIELDS)
    checkList(
      values,
      field,
      parseInfoRow,
      "needs label and value in both Vietnamese and English",
    );
  checkList(
    values,
    "mekongDistribution",
    parseMekongSite,
    "needs province and site in both languages and a valid region slug",
  );
  checkList(values, "sources", parseSource, "needs a label and an https URL");
  checkList(
    values,
    "imageCredits",
    parseImageCredit,
    "needs an author; links must be https",
  );

  for (const key of ["taxonomy", "subspecies", "protection"] as const) {
    const value = values[key];
    if (value !== undefined && value !== null && !isRecord(value))
      throw new Error(`${key}: must be a map`);
  }
  if (isRecord(values.taxonomy))
    for (const rank of ["class", "order", "family"]) {
      const taxon = values.taxonomy[rank];
      if (isRecord(taxon) && Object.values(taxon).some(isText))
        if (!isText(taxon.scientific))
          throw new Error(`taxonomy.${rank}: needs a scientific name`);
    }
  if (isRecord(values.subspecies)) {
    const { subspecies } = values;
    if (
      Object.values(subspecies).some(isText) &&
      !isText(subspecies.scientific)
    )
      throw new Error("subspecies: needs a scientific name");
  }
  if (isRecord(values.protection)) {
    const { protection } = values;
    checkEnum(protection, "vnRedBook", RED_LIST_SEVERITY, "protection");
    checkEnum(protection, "decreeGroup", VN_DECREE_GROUPS, "protection");
    checkEnum(protection, "cites", CITES_APPENDICES, "protection");
  }
}
