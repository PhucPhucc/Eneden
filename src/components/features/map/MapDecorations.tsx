"use client";

import { useMapContext } from "react-simple-maps";

type DecorationKind = "boat" | "fish" | "waves";

/** Open-water spots around the delta, clear of land and the island groups. */
const DECORATIONS: {
  kind: DecorationKind;
  coordinates: [number, number];
  delay: string;
}[] = [
  { kind: "boat", coordinates: [104.15, 9.45], delay: "[animation-delay:0s]" },
  { kind: "fish", coordinates: [107.35, 9.25], delay: "[animation-delay:-1s]" },
  {
    kind: "boat",
    coordinates: [105.5, 8.15],
    delay: "[animation-delay:-1.8s]",
  },
  {
    kind: "waves",
    coordinates: [103.6, 10.6],
    delay: "[animation-delay:-0.6s]",
  },
  {
    kind: "waves",
    coordinates: [107.9, 10.05],
    delay: "[animation-delay:-2.2s]",
  },
  {
    kind: "fish",
    coordinates: [104.35, 8.35],
    delay: "[animation-delay:-1.4s]",
  },
];

function Boat() {
  return (
    <g>
      <path d="M-13 3h26l-5 7h-16Z" className="fill-[oklch(0.62_0.16_30)]" />
      <path
        d="M-1-17v20"
        className="stroke-[oklch(0.45_0.06_50)]"
        strokeWidth={1.6}
      />
      <path d="M1-16 12 1H1Z" className="fill-white" />
      <path d="M-2-12-10 1h8Z" className="fill-[oklch(0.86_0.13_90)]" />
      <path
        d="M-16 12q4-3 8 0t8 0 8 0 8 0"
        className="fill-none stroke-white"
        strokeWidth={1.6}
        strokeLinecap="round"
      />
    </g>
  );
}

function Fish() {
  return (
    <g>
      <path
        d="M-10 0q8-9 18 0-10 9-18 0Z"
        className="fill-[oklch(0.78_0.14_55)]"
      />
      <path d="M-9 0-15-5v10Z" className="fill-[oklch(0.72_0.15_45)]" />
      <circle cx={4} cy={-1.5} r={1.4} className="fill-[oklch(0.3_0.03_250)]" />
      <circle
        cx={13}
        cy={-6}
        r={1.6}
        className="fill-none stroke-white"
        strokeWidth={1.2}
      />
      <circle
        cx={17}
        cy={-11}
        r={1.1}
        className="fill-none stroke-white"
        strokeWidth={1.1}
      />
    </g>
  );
}

function Waves() {
  return (
    <path
      d="M-14 0q3.5-4 7 0t7 0 7 0 7 0M-7 7q3.5-4 7 0t7 0"
      className="fill-none stroke-white"
      strokeWidth={2}
      strokeLinecap="round"
    />
  );
}

const ARTWORK: Record<DecorationKind, () => React.JSX.Element> = {
  boat: Boat,
  fish: Fish,
  waves: Waves,
};

/** Little boats, fish and wave curls bobbing in the sea around the delta. */
export function MapDecorations({ scale }: { scale: number }) {
  const { projection } = useMapContext();

  return (
    <g aria-hidden className="pointer-events-none" data-map-decorations="">
      {DECORATIONS.map(({ kind, coordinates, delay }, index) => {
        const point = projection(coordinates);
        if (!point) return null;
        const Artwork = ARTWORK[kind];

        return (
          <g
            key={`${kind}-${index}`}
            transform={`translate(${point[0]} ${point[1]}) scale(${scale})`}
          >
            <g className={`motion-safe:animate-bob ${delay}`}>
              <Artwork />
            </g>
          </g>
        );
      })}
    </g>
  );
}
