"use client";

import { Trees } from "lucide-react";
import { Marker } from "react-simple-maps";

import type { Locale } from "@/i18n/config";
import { localize } from "@/lib/locale-text";
import type { Park } from "@/types/park";

/** Visual size in SVG user units (scaled by `labelScale` for constant screen size). */
const PIN_ICON_SIZE = 36;
/** Tail tip sits this far below the round badge. */
const PIN_TAIL_OFFSET = 5;
const PIN_LABEL_FONT_SIZE = 11.5;
const PIN_LABEL_WIDTH = 150;
const PARK_PIN_SHADOW_ID = "park-pin-shadow";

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
  const label = localize(park, "name", locale);
  const iconSize = Math.round(PIN_ICON_SIZE * uiScale);
  const labelFontSize = Math.max(8, Math.round(PIN_LABEL_FONT_SIZE * uiScale));
  const foreignWidth = Math.round(PIN_LABEL_WIDTH * uiScale);
  const foreignHeight = iconSize + PIN_TAIL_OFFSET + labelFontSize * 3;

  const radius = iconSize / 2;
  const badgeY = -PIN_TAIL_OFFSET - radius;
  const glyph = Math.round(iconSize * 0.5);

  return (
    <Marker coordinates={[park.lng, park.lat]}>
      <g transform={`scale(${labelScale})`} className="group">
        {/* Badge is native SVG: Safari misplaces transformed or filtered HTML in foreignObject. */}
        <g
          aria-hidden
          className="pointer-events-none origin-center transition-transform duration-200 [transform-box:fill-box] group-hover:-translate-y-0.5 group-hover:scale-110"
        >
          <path
            d="M -6 -7 L 0 1 L 6 -7"
            className="fill-primary stroke-white stroke-2"
          />
          <circle
            cy={badgeY}
            r={radius - 1}
            filter={`url(#${PARK_PIN_SHADOW_ID})`}
            className="fill-primary stroke-white stroke-2"
          />
          <circle
            cy={badgeY}
            r={radius + 2}
            className="fill-none stroke-accent stroke-2 opacity-0 group-has-focus-visible:opacity-100"
          />
          <Trees
            x={-glyph / 2}
            y={badgeY - glyph / 2}
            width={glyph}
            height={glyph}
            strokeWidth={2}
            className="text-primary-foreground"
          />
        </g>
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
              className="pointer-events-auto flex max-w-full cursor-pointer flex-col items-center border-0 bg-transparent p-0 focus-visible:outline-none"
              onClick={(event) => {
                event.stopPropagation();
                onSelect(park.slug);
              }}
            >
              <span
                aria-hidden
                style={{ width: iconSize, height: iconSize + PIN_TAIL_OFFSET }}
              />
              <span
                style={{ fontSize: `${labelFontSize}px` }}
                className="mt-1 max-w-full truncate rounded-full bg-card/95 px-2 py-0.5 text-center leading-tight font-semibold text-foreground shadow-sm ring-1 ring-primary/20 transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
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

/** Shared drop shadow for park badges; render once inside the map SVG. */
export function ParkPinDefs() {
  return (
    <defs>
      <filter
        id={PARK_PIN_SHADOW_ID}
        x="-50%"
        y="-50%"
        width="200%"
        height="200%"
      >
        <feDropShadow
          dx={0}
          dy={6}
          stdDeviation={5}
          floodColor="rgb(20 50 20)"
          floodOpacity={0.35}
        />
      </filter>
    </defs>
  );
}
