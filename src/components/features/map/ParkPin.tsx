"use client";

import { Marker } from "react-simple-maps";

import type { Locale } from "@/i18n/config";
import type { Park } from "@/types/park";

interface ParkPinProps {
  park: Park;
  locale: Locale;
  labelScale: number;
  showLabel: boolean;
  onSelect: (slug: string) => void;
}

export function ParkPin({
  park,
  locale,
  labelScale,
  showLabel,
  onSelect,
}: ParkPinProps) {
  const label = locale === "vi" ? park.nameVi : park.nameEn;

  return (
    <Marker coordinates={[park.lng, park.lat]}>
      <g
        transform={`scale(${labelScale})`}
        className="cursor-pointer"
        onClick={(event) => {
          event.stopPropagation();
          onSelect(park.slug);
        }}
      >
        <circle r={9} className="fill-chart-5/25" />
        <circle
          r={5.5}
          className="fill-chart-5 stroke-background"
          strokeWidth={1.5}
        />
        <path
          d="M0 -3.2 L2.4 1.6 L-2.4 1.6 Z"
          className="pointer-events-none fill-background"
        />
        {showLabel ? (
          <text
            textAnchor="middle"
            y={-13}
            fontSize={7 / labelScale}
            className="pointer-events-none fill-foreground font-body font-semibold select-none"
          >
            {label}
          </text>
        ) : null}
      </g>
    </Marker>
  );
}
