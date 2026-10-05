/** Approximate park outlines (lat, lng) drawn on the park map, keyed by park slug. */
export const PARK_BOUNDARIES: Record<string, [number, number][]> = {
  // Tràm Chim National Park, ~7,300 ha Ramsar area.
  "tram-chim": [
    [10.742, 105.52],
    [10.748, 105.582],
    [10.705, 105.598],
    [10.682, 105.545],
    [10.708, 105.512],
  ],
};
