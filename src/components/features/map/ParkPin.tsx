"use client";

import { Trees } from "lucide-react";
import { Marker } from "react-simple-maps";

import type { Locale } from "@/i18n/config";
import type { Park } from "@/types/park";

/** Visual size in SVG user units (scaled by `labelScale` for constant screen size). */
const PIN_ICON_SIZE = 36;
/** Tail tip sits this far below the round badge. */
const PIN_TAIL_OFFSET = 5;
const PIN_LABEL_FONT_SIZE = 11.5;
const PIN_LABEL_WIDTH = 150;

interface ParkPinProps {
  park: Park;
  locale: Locale;
  labelScale: number;
  uiScale?: number;
  onSelect: (slug: string) => void;
}

export function ParkPin({
  park,
  locale,
  labelScale,
  uiScale = 1,
  onSelect,
}: ParkPinProps) {
  const label = locale === "vi" ? park.nameVi : park.nameEn;
  const iconSize = Math.round(PIN_ICON_SIZE * uiScale);
  const labelFontSize = Math.max(8, Math.round(PIN_LABEL_FONT_SIZE * uiScale));
  const foreignWidth = Math.round(PIN_LABEL_WIDTH * uiScale);
  const foreignHeight = iconSize + PIN_TAIL_OFFSET + labelFontSize * 3;

  return (
    <Marker coordinates={[park.lng, park.lat]}>
      <g transform={`scale(${labelScale})`}>
        <foreignObject
          x={-foreignWidth / 2}
          y={-iconSize - PIN_TAIL_OFFSET}
          width={foreignWidth}
          height={foreignHeight}
          className="pointer-events-none overflow-visible"
        >
          <div className="flex flex-col items-center">
            <button
              type="button"
              aria-label={label}
              className="group pointer-events-auto relative flex max-w-full cursor-pointer flex-col items-center border-0 bg-transparent p-0 focus-visible:outline-none"
              onClick={(event) => {
                event.stopPropagation();
                onSelect(park.slug);
              }}
            >
              <span
                aria-hidden
                style={{ width: iconSize, height: iconSize }}
                className="relative z-10 flex items-center justify-center rounded-full border-2 border-white bg-primary text-primary-foreground shadow-[0_6px_14px_rgba(20,50,20,0.35)] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-110 group-focus-visible:ring-2 group-focus-visible:ring-accent"
              >
                <Trees size={Math.round(iconSize * 0.5)} strokeWidth={2} />
              </span>
              <span
                aria-hidden
                className="-mt-1.5 size-2.5 rotate-45 border-r-2 border-b-2 border-white bg-primary"
              />
              <span
                style={{ fontSize: `${labelFontSize}px` }}
                className="mt-1 max-w-full truncate rounded-full bg-card/90 px-2 py-0.5 text-center leading-tight font-semibold text-foreground shadow-sm ring-1 ring-primary/20 backdrop-blur-sm transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
              >
                {label}
              </span>
            </button>
          </div>
        </foreignObject>
      </g>
    </Marker>
  );
}
