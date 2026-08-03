"use client";

import { geoCentroid } from "d3-geo";
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  ZoomableGroup,
  type ZoomMoveEvent,
} from "react-simple-maps";

import { MapZoomControls } from "@/components/features/map/MapZoomControls";
import { ParkPin } from "@/components/features/map/ParkPin";
import {
  getCountryLabelCoordinates,
  getCountryName,
} from "@/data/country-names";
import { countryGeo, neighborGeo, provinceGeo } from "@/data/map-geo";
import {
  clampPosition,
  computeMapZoomConfig,
  getCountryLabelScreenSize,
  getMapUiScale,
  getProvinceLabelScreenSize,
} from "@/data/map-zoom";
import { isMekongDeltaProvince } from "@/data/mekong-delta";
import { getProvinceName } from "@/data/province-names";
import { getRegionSlugFromProvinceName } from "@/data/province-slugs";
import { getIslandName, vietnamIslands } from "@/data/vietnam-islands";
import {
  getStrokeWidth,
  useMapIntroAnimation,
} from "@/hook/use-map-intro-animation";
import type { Locale } from "@/i18n/config";
import { useParks } from "@/lib/queries";
import { useMapStore } from "@/store/mapStore";
import type { CountryCollection, ProvinceCollection } from "@/types/geo";

interface VietnamMapProps {
  locale: Locale;
}

function useContainerSize() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(
    null,
  );

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const measure = () => {
      const { width, height } = element.getBoundingClientRect();
      if (width > 0 && height > 0) {
        setSize({ width, height });
      }
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return {
    ref,
    hasMeasured: size !== null,
    width: size?.width ?? 1,
    height: size?.height ?? 1,
  };
}

const countryOutline: CountryCollection = {
  type: "FeatureCollection",
  features: (countryGeo as CountryCollection).features.filter(
    (feature) => feature.geometry.type === "MultiPolygon",
  ),
};

export function VietnamMap({ locale }: VietnamMapProps) {
  const { ref, width, height, hasMeasured } = useContainerSize();
  const provinces = provinceGeo as ProvinceCollection;
  const setSelectedRegionSlug = useMapStore((s) => s.setSelectedRegionSlug);
  const setSelectedParkSlug = useMapStore((s) => s.setSelectedParkSlug);
  const { data: parks } = useParks();

  const zoomConfig = useMemo(
    () => computeMapZoomConfig(provinces, neighborGeo, width, height),
    [provinces, width, height],
  );

  const { position, isIntroPlaying, mapZoomConfig, setMapPosition } =
    useMapIntroAnimation(zoomConfig, hasMeasured);

  const labelScale = getStrokeWidth(1, position.zoom);
  const uiScale = getMapUiScale(width);
  const provinceLabelScreenSize = getProvinceLabelScreenSize(
    position.zoom,
    uiScale,
  );

  const filterZoomEvent = useCallback(() => !isIntroPlaying, [isIntroPlaying]);
  const handleMoveEnd = useCallback(
    (nextPosition: ZoomMoveEvent) => {
      if (isIntroPlaying) return;

      setMapPosition(
        clampPosition(
          {
            coordinates: nextPosition.coordinates,
            zoom: nextPosition.zoom,
          },
          mapZoomConfig,
        ),
      );
    },
    [isIntroPlaying, mapZoomConfig, setMapPosition],
  );

  const showProvinceLabels = position.zoom >= mapZoomConfig.labelMinZoom;
  const showIslandLabels = position.zoom <= mapZoomConfig.minZoom + 0.15;

  const handleProvinceClick = (provinceName: string) => {
    if (isIntroPlaying) return;

    const slug = getRegionSlugFromProvinceName(provinceName);
    if (slug) setSelectedRegionSlug(slug);
  };

  if (!hasMeasured) {
    return <div ref={ref} className="relative h-full w-full bg-primary/20" />;
  }

  return (
    <div ref={ref} className="relative h-full w-full bg-primary/20">
      <ComposableMap
        projection="geoMercator"
        projectionConfig={mapZoomConfig.projection}
        width={width}
        height={height}
        className="h-full w-full touch-none"
      >
        <ZoomableGroup
          center={position.coordinates}
          zoom={position.zoom}
          minZoom={mapZoomConfig.minZoom}
          maxZoom={mapZoomConfig.maxZoom}
          filterZoomEvent={filterZoomEvent}
          onMoveEnd={handleMoveEnd}
        >
          <Geographies geography={neighborGeo}>
            {({ geographies }) => (
              <>
                {geographies.map((geo) => (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill="var(--muted)"
                    stroke="var(--border)"
                    strokeWidth={getStrokeWidth(0.6, position.zoom)}
                    pointerEvents="none"
                    tabIndex={-1}
                    aria-hidden="true"
                    focusable="false"
                    style={{
                      default: {
                        fill: "var(--muted)",
                        outline: "none",
                        opacity: 0.9,
                      },
                      hover: {
                        fill: "var(--muted)",
                        outline: "none",
                        opacity: 0.9,
                      },
                      pressed: {
                        fill: "var(--muted)",
                        outline: "none",
                        opacity: 0.9,
                      },
                    }}
                  />
                ))}

                {geographies.map((geo) => {
                  const centroid = geoCentroid(geo) as [number, number];
                  const countryRawName = (geo.properties?.name as string) ?? "";
                  const label = getCountryName(countryRawName, locale);
                  const coordinates = getCountryLabelCoordinates(
                    countryRawName,
                    centroid,
                  );
                  const countryLabelScreenSize = getCountryLabelScreenSize(
                    position.zoom,
                    uiScale,
                  );

                  return (
                    <Marker
                      key={`${geo.rsmKey}-country-label`}
                      coordinates={coordinates}
                    >
                      <g transform={`scale(${labelScale})`}>
                        <text
                          textAnchor="middle"
                          y={4}
                          fontSize={countryLabelScreenSize}
                          className="pointer-events-none fill-foreground/70 font-body font-bold tracking-wider uppercase select-none opacity-85"
                        >
                          {label}
                        </text>
                      </g>
                    </Marker>
                  );
                })}
              </>
            )}
          </Geographies>

          <Geographies geography={countryOutline}>
            {({ geographies }) =>
              geographies.map((geo) => (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  fill="var(--background)"
                  stroke="var(--border)"
                  strokeWidth={getStrokeWidth(0.6, position.zoom)}
                  style={{
                    default: { outline: "none" },
                    hover: { outline: "none" },
                    pressed: { outline: "none" },
                  }}
                />
              ))
            }
          </Geographies>

          <Geographies geography={provinces}>
            {({ geographies }) => (
              <>
                {geographies.map((geo) => {
                  const isDelta = isMekongDeltaProvince(geo.properties.name);

                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      fill={isDelta ? "var(--primary)" : "var(--muted)"}
                      stroke="var(--border)"
                      strokeWidth={getStrokeWidth(0.45, position.zoom)}
                      className={isDelta ? "cursor-pointer" : undefined}
                      onClick={
                        isDelta
                          ? () => handleProvinceClick(geo.properties.name)
                          : undefined
                      }
                      style={{
                        default: {
                          outline: "none",
                          opacity: isDelta ? 1 : 0.55,
                        },
                        hover: {
                          fill: "var(--accent)",
                          outline: "none",
                          opacity: 1,
                        },
                        pressed: { outline: "none" },
                      }}
                    />
                  );
                })}

                {showProvinceLabels
                  ? geographies.map((geo) => {
                      const centroid = geoCentroid(geo);
                      const label = getProvinceName(
                        geo.properties.name,
                        locale,
                      );

                      return (
                        <Marker
                          key={`${geo.rsmKey}-label`}
                          coordinates={centroid}
                        >
                          <g transform={`scale(${labelScale})`}>
                            <text
                              textAnchor="middle"
                              y={3}
                              fontSize={provinceLabelScreenSize}
                              className="pointer-events-none text-primary-foreground font-body font-semibold select-none"
                            >
                              {label}
                            </text>
                          </g>
                        </Marker>
                      );
                    })
                  : null}
              </>
            )}
          </Geographies>

          {vietnamIslands.map((island) => {
            const label = getIslandName(island, locale);

            return (
              <Marker key={island.id} coordinates={island.coordinates}>
                <g transform={`scale(${labelScale})`}>
                  <circle
                    r={5}
                    className="fill-chart-3 stroke-chart-3/50"
                    strokeWidth={1.5}
                  />
                  {showIslandLabels ? (
                    <text
                      textAnchor="middle"
                      y={-10}
                      fontSize={(9.5 * uiScale) / labelScale}
                      className="pointer-events-none fill-chart-3/20 font-body font-medium select-none"
                    >
                      {label}
                    </text>
                  ) : null}
                </g>
              </Marker>
            );
          })}

          {parks?.map((park) => (
            <ParkPin
              key={park.slug}
              park={park}
              locale={locale}
              labelScale={labelScale}
              uiScale={uiScale}
              onSelect={setSelectedParkSlug}
            />
          ))}
        </ZoomableGroup>
      </ComposableMap>

      <MapZoomControls
        position={position}
        minZoom={mapZoomConfig.minZoom}
        maxZoom={mapZoomConfig.maxZoom}
        fullViewPosition={mapZoomConfig.fullViewPosition}
        isInteractionDisabled={isIntroPlaying}
        onPositionChange={setMapPosition}
      />
    </div>
  );
}
