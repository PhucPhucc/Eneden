/** Each line keeps one colour on its plate, its map and the bus that runs it. */
const ROUTE_TONE: Record<string, { plate: string; fill: string }> = {
  "can-tho": { plate: "bg-sky-600", fill: "fill-sky-600" },
  "vinh-long": { plate: "bg-orange-500", fill: "fill-orange-500" },
  "dong-thap": { plate: "bg-pink-600", fill: "fill-pink-600" },
  "an-giang": { plate: "bg-emerald-600", fill: "fill-emerald-600" },
  "ca-mau": { plate: "bg-red-600", fill: "fill-red-600" },
};
const DEFAULT_TONE = { plate: "bg-amber-400", fill: "fill-amber-400" };

export const toneOf = (regionSlug?: string) =>
  (regionSlug && ROUTE_TONE[regionSlug]) || DEFAULT_TONE;
