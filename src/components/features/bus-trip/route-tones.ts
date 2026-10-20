/**
 * Each line keeps one colour on its plate, its map and the bus that runs it.
 * `hex` feeds CSS variables (tinted states); `text` is the plate's legible ink.
 */
const ROUTE_TONE: Record<
  string,
  { hex: string; plate: string; fill: string; text: string }
> = {
  "can-tho": {
    hex: "#0798e3",
    plate: "bg-[#0798e3]",
    fill: "fill-[#0798e3]",
    text: "text-white",
  },
  "vinh-long": {
    hex: "#ff8617",
    plate: "bg-[#ff8617]",
    fill: "fill-[#ff8617]",
    text: "text-trip-earth",
  },
  "dong-thap": {
    hex: "#f50073",
    plate: "bg-[#f50073]",
    fill: "fill-[#f50073]",
    text: "text-white",
  },
  "an-giang": {
    hex: "#079d70",
    plate: "bg-[#079d70]",
    fill: "fill-[#079d70]",
    text: "text-white",
  },
  "ca-mau": {
    hex: "#f01823",
    plate: "bg-[#f01823]",
    fill: "fill-[#f01823]",
    text: "text-white",
  },
};
const DEFAULT_TONE = {
  hex: "#eba83b",
  plate: "bg-amber-400",
  fill: "fill-amber-400",
  text: "text-trip-earth",
};

export const toneOf = (regionSlug?: string) =>
  (regionSlug && ROUTE_TONE[regionSlug]) || DEFAULT_TONE;
