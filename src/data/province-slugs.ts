import type { MekongDeltaProvinceName } from "@/data/mekong-delta";

/** Natural Earth province name → API region slug */
const PROVINCE_TO_REGION_SLUG: Record<MekongDeltaProvinceName, string> = {
  "Long An": "long-an",
  "Ðong Tháp": "dong-thap",
  "An Giang": "an-giang",
  "Tiền Giang": "tien-giang",
  "Bến Tre": "ben-tre",
  "Vĩnh Long": "vinh-long",
  "Trà Vinh": "tra-vinh",
  "Hau Giang": "hau-giang",
  "Sóc Trăng": "soc-trang",
  "Bạc Liêu": "bac-lieu",
  "Cà Mau": "ca-mau",
  "Kiên Giang": "kien-giang",
  "Can Tho": "can-tho",
};

export function getRegionSlugFromProvinceName(name: string): string | null {
  return (PROVINCE_TO_REGION_SLUG as Record<string, string>)[name] ?? null;
}
