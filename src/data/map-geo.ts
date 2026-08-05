import type { CountryCollection, ProvinceCollection } from "@/types/geo";

import neighborRaw from "./mekong-neighbors.json";
import countryRaw from "./vietnam.json";
import provincesRaw from "./vietnam-provinces.json";

interface NeighborFeature {
  type: "Feature";
  properties: {
    name: string;
    isoA3: string;
  };
  geometry: {
    type: "Polygon" | "MultiPolygon";
    coordinates: unknown;
  };
}

interface NeighborCollection {
  type: "FeatureCollection";
  features: NeighborFeature[];
}

export const countryGeo = countryRaw as unknown as CountryCollection;
export const provinceGeo = provincesRaw as unknown as ProvinceCollection;
export const neighborGeo = {
  type: "FeatureCollection",
  features: (neighborRaw as unknown as NeighborCollection).features.filter(
    (feature) =>
      feature.properties.name !== "Thailand" &&
      feature.properties.name !== "Myanmar",
  ),
} as NeighborCollection;
