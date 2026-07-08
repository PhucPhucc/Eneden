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
