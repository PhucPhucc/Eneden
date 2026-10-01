"use client";

import { geoCentroid } from "d3-geo";
import { useMemo } from "react";
import { useMapContext } from "react-simple-maps";

import { getProvinceLabelScreenSize } from "@/data/map-zoom";
import { isMekongDeltaProvince } from "@/data/mekong-delta";
import { getProvinceName } from "@/data/province-names";
import type { Locale } from "@/i18n/config";
import type { ProvinceCollection } from "@/types/geo";

interface ProvinceLabelsProps {
  provinces: ProvinceCollection;
  locale: Locale;
  zoom: number;
  minZoom: number;
  uiScale: number;
}

/** Draw text in screen space so zooming never scales a cached text bitmap. */
export function ProvinceLabels({
  provinces,
  locale,
  zoom,
  minZoom,
  uiScale,
}: ProvinceLabelsProps) {
  const { projection } = useMapContext();
  const labels = useMemo(
    () =>
      provinces.features.map((province) => ({
        name: province.properties.name,
        isDelta: isMekongDeltaProvince(province.properties.name),
        label: getProvinceName(province.properties.name, locale),
        point: projection(geoCentroid(province)),
      })),
    [provinces, locale, projection],
  );
  if (zoom < minZoom) return null;

  const fontSize = getProvinceLabelScreenSize(zoom, uiScale);

  return (
    <g className="pointer-events-none select-none" data-province-labels="">
      {labels.map(({ name, isDelta, label, point }) =>
        point ? (
          <text
            key={name}
            x={point[0]}
            y={point[1] + 3}
            textAnchor="middle"
            fontSize={fontSize}
            stroke={isDelta ? "rgba(20, 50, 24, 0.45)" : "var(--background)"}
            strokeWidth={isDelta ? 2 : 2.5}
            strokeLinejoin="round"
            paintOrder="stroke"
            className={
              isDelta
                ? "fill-white font-body font-semibold"
                : "fill-foreground/60 font-body font-medium"
            }
          >
            {label}
          </text>
        ) : null,
      )}
    </g>
  );
}
