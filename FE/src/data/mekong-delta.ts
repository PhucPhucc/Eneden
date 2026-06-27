/** Natural Earth `name` keys for the 13 Mekong Delta provinces (ĐBSCL). */
export const MEKONG_DELTA_PROVINCE_NAMES = [
  "Long An",
  "Ðong Tháp",
  "An Giang",
  "Tiền Giang",
  "Bến Tre",
  "Vĩnh Long",
  "Trà Vinh",
  "Hau Giang",
  "Sóc Trăng",
  "Bạc Liêu",
  "Cà Mau",
  "Kiên Giang",
  "Can Tho",
] as const;

export type MekongDeltaProvinceName =
  (typeof MEKONG_DELTA_PROVINCE_NAMES)[number];

export function isMekongDeltaProvince(
  name: string,
): name is MekongDeltaProvinceName {
  return (MEKONG_DELTA_PROVINCE_NAMES as readonly string[]).includes(name);
}
