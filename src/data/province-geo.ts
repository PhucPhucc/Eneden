import type { ProvinceCollection } from "@/types/geo";

import provincesRaw from "./vietnam-provinces.json";

/**
 * Province shapes on their own, so the landing scene can import them without
 * bundling the country outline, coast and neighbors from `map-geo.ts`.
 */
export const provinceGeo = provincesRaw as unknown as ProvinceCollection;
