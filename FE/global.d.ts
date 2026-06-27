declare module "*.json" {
  const value: {
    type: "FeatureCollection";
    features: Array<{
      type: "Feature";
      geometry: { type: string; coordinates: unknown };
      properties: Record<string, string>;
    }>;
  };
  export default value;
}

declare module "d3-geo" {
  export function geoBounds(object: {
    type: string;
    features?: unknown[];
    geometry?: unknown;
  }): [[number, number], [number, number]];

  export function geoCentroid(object: {
    type: string;
    features?: unknown[];
    geometry?: unknown;
  }): [number, number];
}
