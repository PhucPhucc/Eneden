import { pickLocale } from "@/lib/locale-text";
import type { LocalizedName } from "@/types/gamification";

/**
 * Post-merger administrative units (34 provinces/cities, effective 1 July 2025).
 * Keys match `properties.name` in `vietnam-provinces.json`.
 */
export const provinceNames: Record<string, LocalizedName> = {
  "An Giang": { vi: "An Giang", en: "An Giang" },
  "Bắc Ninh": { vi: "Bắc Ninh", en: "Bac Ninh" },
  "Cao Bằng": { vi: "Cao Bằng", en: "Cao Bang" },
  "Cà Mau": { vi: "Cà Mau", en: "Ca Mau" },
  "Cần Thơ": { vi: "Cần Thơ", en: "Can Tho" },
  "Gia Lai": { vi: "Gia Lai", en: "Gia Lai" },
  Huế: { vi: "Huế", en: "Hue" },
  "Hà Nội": { vi: "Hà Nội", en: "Hanoi" },
  "Hà Tĩnh": { vi: "Hà Tĩnh", en: "Ha Tinh" },
  "Hưng Yên": { vi: "Hưng Yên", en: "Hung Yen" },
  "Hải Phòng": { vi: "Hải Phòng", en: "Hai Phong" },
  "Hồ Chí Minh": { vi: "TP HCM", en: "Ho Chi Minh City" },
  "Khánh Hòa": { vi: "Khánh Hòa", en: "Khanh Hoa" },
  "Lai Châu": { vi: "Lai Châu", en: "Lai Chau" },
  "Lào Cai": { vi: "Lào Cai", en: "Lao Cai" },
  "Lâm Đồng": { vi: "Lâm Đồng", en: "Lam Dong" },
  "Lạng Sơn": { vi: "Lạng Sơn", en: "Lang Son" },
  "Nghệ An": { vi: "Nghệ An", en: "Nghe An" },
  "Ninh Bình": { vi: "Ninh Bình", en: "Ninh Binh" },
  "Phú Thọ": { vi: "Phú Thọ", en: "Phu Tho" },
  "Quảng Ngãi": { vi: "Quảng Ngãi", en: "Quang Ngai" },
  "Quảng Ninh": { vi: "Quảng Ninh", en: "Quang Ninh" },
  "Quảng Trị": { vi: "Quảng Trị", en: "Quang Tri" },
  "Sơn La": { vi: "Sơn La", en: "Son La" },
  "Thanh Hóa": { vi: "Thanh Hóa", en: "Thanh Hoa" },
  "Thái Nguyên": { vi: "Thái Nguyên", en: "Thai Nguyen" },
  "Tuyên Quang": { vi: "Tuyên Quang", en: "Tuyen Quang" },
  "Tây Ninh": { vi: "Tây Ninh", en: "Tay Ninh" },
  "Vĩnh Long": { vi: "Vĩnh Long", en: "Vinh Long" },
  "Điện Biên": { vi: "Điện Biên", en: "Dien Bien" },
  "Đà Nẵng": { vi: "Đà Nẵng", en: "Da Nang" },
  "Đắk Lắk": { vi: "Đắk Lắk", en: "Dak Lak" },
  "Đồng Nai": { vi: "Đồng Nai", en: "Dong Nai" },
  "Đồng Tháp": { vi: "Đồng Tháp", en: "Dong Thap" },
};

export function getProvinceName(name: string, locale: "vi" | "en"): string {
  const entry = provinceNames[name];
  return entry ? pickLocale(entry, locale) : name;
}
