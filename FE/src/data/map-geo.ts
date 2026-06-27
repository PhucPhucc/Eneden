import type { CountryCollection, ProvinceCollection } from "@/types/geo";

import countryRaw from "./vietnam.json";
import provincesRaw from "./vietnam-provinces.json";

export const countryGeo = countryRaw as unknown as CountryCollection;
export const provinceGeo = provincesRaw as unknown as ProvinceCollection;
