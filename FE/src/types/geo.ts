export interface ProvinceProperties {
  name: string;
  nameVi: string;
  nameEn: string;
}

export interface ProvinceFeature {
  type: "Feature";
  geometry: {
    type: string;
    coordinates: unknown;
  };
  properties: ProvinceProperties;
}

export interface ProvinceCollection {
  type: "FeatureCollection";
  features: ProvinceFeature[];
}

export interface CountryFeature {
  type: "Feature";
  geometry: {
    type: string;
    coordinates: unknown;
  };
  properties: Record<string, unknown>;
}

export interface CountryCollection {
  type: "FeatureCollection";
  features: CountryFeature[];
}
