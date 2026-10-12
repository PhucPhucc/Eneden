import type { MekongDeltaProvinceName } from "@/data/mekong-delta";

/** Post-merger Mekong Delta province name → API region slug */
const PROVINCE_TO_REGION_SLUG: Record<MekongDeltaProvinceName, string> = {
  "Cần Thơ": "can-tho",
  "Vĩnh Long": "vinh-long",
  "Đồng Tháp": "dong-thap",
  "An Giang": "an-giang",
  "Cà Mau": "ca-mau",
};

export function getRegionSlugFromProvinceName(name: string): string | null {
  return (PROVINCE_TO_REGION_SLUG as Record<string, string>)[name] ?? null;
}

const MAP_PROVINCE_SLUGS: ReadonlySet<string> = new Set(
  Object.values(PROVINCE_TO_REGION_SLUG),
);

/** Regions drawn on the map (the post-merger Mekong Delta provinces). */
export function isMapProvinceSlug(slug: string): boolean {
  return MAP_PROVINCE_SLUGS.has(slug);
}

/** API region slug → post-merger province name, or null for older slugs. */
export function getProvinceNameFromRegionSlug(
  slug: string,
): MekongDeltaProvinceName | null {
  const entry = Object.entries(PROVINCE_TO_REGION_SLUG).find(
    ([, value]) => value === slug,
  );
  return entry ? (entry[0] as MekongDeltaProvinceName) : null;
}
