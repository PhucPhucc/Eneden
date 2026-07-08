"use client";

import { MapPin } from "lucide-react";
import { Marker } from "react-simple-maps";

import type { Locale } from "@/i18n/config";
import type { Park } from "@/types/park";

/** Visual size in SVG user units (scaled by `labelScale` for constant screen size). */
const PIN_ICON_SIZE = 40;
const PIN_HIT_PADDING = 10;

interface ParkPinProps {
  park: Park;
  locale: Locale;
  labelScale: number;
  onSelect: (slug: string) => void;
}

export function ParkPin({ park, locale, labelScale, onSelect }: ParkPinProps) {
  const label = locale === "vi" ? park.nameVi : park.nameEn;
  const foreignWidth = PIN_ICON_SIZE + PIN_HIT_PADDING * 2;
  const foreignHeight = PIN_ICON_SIZE + PIN_HIT_PADDING * 2 + 36;

  return (
    <Marker coordinates={[park.lng, park.lat]}>
      <g transform={`scale(${labelScale})`}>
        <foreignObject
          x={-foreignWidth / 2}
          y={-PIN_ICON_SIZE - PIN_HIT_PADDING}
          width={foreignWidth}
          height={foreignHeight}
          className="overflow-visible"
        >
          <div className="flex flex-col items-center">
            <button
              type="button"
              aria-label={label}
              className="group relative flex cursor-pointer items-center justify-center border-0 bg-transparent p-0"
              onClick={(event) => {
                event.stopPropagation();
                onSelect(park.slug);
              }}
            >
              {/* Pulsing ring — distinguishes park from province polygons */}
              {/* <span
                aria-hidden
                className="absolute size-12 rounded-full bg-red-500/30 animate-ping"
              />
              <span
                aria-hidden
                className="absolute size-10 rounded-full border-2 border-red-500 bg-red-500/20"
              /> */}
              <MapPin
                aria-hidden
                size={PIN_ICON_SIZE}
                strokeWidth={1.75}
                className="relative z-10  drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)] transition-transform duration-200 group-hover:scale-110 fill-red-600 "
              />
            </button>
            {/* Always show label so parks are not confused with province clicks */}
            <span className="mt-1 whitespace-nowrap leading-none font-semibold text-foreground">
              {label}
            </span>
          </div>
        </foreignObject>
      </g>
    </Marker>
  );
}
