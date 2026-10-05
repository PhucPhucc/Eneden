import { isOneOf } from "@/lib/guards";

/**
 * Post-merger Mekong Delta (ĐBSCL) province keys.
 *
 * Per National Assembly Resolution 202/2025/QH15 (effective 1 July 2025) the
 * region's former 13 units were consolidated into 5 provincial-level units
 * (Long An moved to the Southeast region and is no longer part of ĐBSCL).
 * These keys match `properties.name` in `vietnam-provinces.json`.
 */
export const MEKONG_DELTA_PROVINCE_NAMES = [
  "Cần Thơ",
  "Vĩnh Long",
  "Đồng Tháp",
  "An Giang",
  "Cà Mau",
] as const;

export type MekongDeltaProvinceName =
  (typeof MEKONG_DELTA_PROVINCE_NAMES)[number];

export function isMekongDeltaProvince(
  name: string,
): name is MekongDeltaProvinceName {
  return isOneOf(MEKONG_DELTA_PROVINCE_NAMES, name);
}
