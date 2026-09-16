"use client";

import { geoCentroid } from "d3-geo";
import { useRouter } from "next/navigation";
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
import { CatalogFeedback } from "@/components/ui/catalog-feedback";
import {
  getCountryLabelCoordinates,
  getCountryName,
} from "@/data/country-names";
import { countryGeo, neighborGeo, provinceGeo } from "@/data/map-geo";
import {
  clampPosition,
  computeMapZoomConfig,
  computeProvinceFitZoom,
  getCountryLabelScreenSize,
  getIslandLabelScreenSize,
  getMapUiScale,
  getProvinceLabelScreenSize,
  getSubIslandLabelScreenSize,
} from "@/data/map-zoom";
import { isMekongDeltaProvince } from "@/data/mekong-delta";
import { getProvinceName } from "@/data/province-names";
import { getRegionSlugFromProvinceName } from "@/data/province-slugs";
import { archipelagoes, getIslandName } from "@/data/vietnam-islands";
import {
  getStrokeWidth,
  useMapIntroAnimation,
} from "@/hooks/use-map-intro-animation";
import type { Locale } from "@/i18n/config";
import { useParks, useRegionBySlug } from "@/lib/queries";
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
        setSize((currentSize) =>
          currentSize?.width === width && currentSize.height === height
            ? currentSize
            : { width, height },
        );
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
  const router = useRouter();
  const { ref, width, height, hasMeasured } = useContainerSize();
  const provinces = provinceGeo as ProvinceCollection;
  const selectedRegionSlug = useMapStore((s) => s.selectedRegionSlug);
  const setSelectedRegionSlug = useMapStore((s) => s.setSelectedRegionSlug);
  const setSelectedParkSlug = useMapStore((s) => s.setSelectedParkSlug);
  const { data: parks, error: parksError, refetch: refetchParks } = useParks();
  const { data: selectedRegionData } = useRegionBySlug(selectedRegionSlug);

  const selectedProvinceFeature = useMemo(() => {
    if (!selectedRegionSlug) return null;
    return provinces.features.find(
      (geo) =>
        getRegionSlugFromProvinceName(geo.properties.name) ===
        selectedRegionSlug,
    );
  }, [provinces, selectedRegionSlug]);

  const selectedProvinceCentroid = useMemo(() => {
    if (!selectedProvinceFeature) return null;
    return geoCentroid(selectedProvinceFeature) as [number, number];
  }, [selectedProvinceFeature]);

  const zoomConfig = useMemo(
    () => computeMapZoomConfig(provinces, neighborGeo, width, height),
    [provinces, width, height],
  );

  const {
    position,
    isIntroPlaying,
    isProgrammaticAnimating,
    mapZoomConfig,
    setMapPosition,
    animateToPosition,
  } = useMapIntroAnimation(zoomConfig, hasMeasured);

  const labelScale = getStrokeWidth(1, position.zoom);
  const uiScale = getMapUiScale(width);
  const provinceLabelScreenSize = getProvinceLabelScreenSize(
    position.zoom,
    uiScale,
  );
  const islandLabelScreenSize = getIslandLabelScreenSize(
    position.zoom,
    uiScale,
  );
  const subIslandLabelScreenSize = getSubIslandLabelScreenSize(
    position.zoom,
    uiScale,
  );

  const filterZoomEvent = useCallback(
    () => !isIntroPlaying && !isProgrammaticAnimating,
    [isIntroPlaying, isProgrammaticAnimating],
  );
  const handleMoveEnd = useCallback(
    (nextPosition: ZoomMoveEvent) => {
      if (isIntroPlaying || isProgrammaticAnimating) return;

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
    [isIntroPlaying, isProgrammaticAnimating, mapZoomConfig, setMapPosition],
  );

  const showProvinceLabels = position.zoom >= mapZoomConfig.labelMinZoom;

  const handleProvinceClick = (provinceName: string) => {
    if (isIntroPlaying || isProgrammaticAnimating) return;

    const slug = getRegionSlugFromProvinceName(provinceName);
    if (!slug) return;

    setSelectedRegionSlug(slug);

    const feature = provinces.features.find(
      (geo) => geo.properties.name === provinceName,
    );

    if (feature) {
      const centroid = geoCentroid(feature) as [number, number];
      const fitZoom = computeProvinceFitZoom(
        feature,
        mapZoomConfig.projection.scale,
        width,
        height,
        width < 640 ? 64 : 110,
      );

      animateToPosition(
        {
          coordinates: centroid,
          zoom: fitZoom,
        },
        0.9,
      );
    }
  };

  if (!hasMeasured) {
    return <div ref={ref} className="relative h-full w-full bg-primary/20" />;
  }

  return (
    <div ref={ref} className="relative h-full w-full bg-primary/20">
      {parksError ? (
        <div className="absolute right-3 top-16 z-20 max-w-xs rounded-xl bg-background/95 shadow-md">
          <CatalogFeedback
            error={parksError}
            onRetry={() => void refetchParks()}
          />
        </div>
      ) : null}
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
                    fill="color-mix(in oklch, var(--muted) 30%, #161c18)"
                    stroke="var(--border)"
                    strokeWidth={getStrokeWidth(0.6, position.zoom)}
                    pointerEvents="none"
                    tabIndex={-1}
                    aria-hidden="true"
                    focusable="false"
                    style={{
                      default: {
                        fill: "color-mix(in oklch, var(--muted) 30%, #161c18)",
                        outline: "none",
                        opacity: 0.9,
                      },
                      hover: {
                        fill: "color-mix(in oklch, var(--muted) 30%, #161c18)",
                        outline: "none",
                        opacity: 0.9,
                      },
                      pressed: {
                        fill: "color-mix(in oklch, var(--muted) 30%, #161c18)",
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
                  const slug = getRegionSlugFromProvinceName(
                    geo.properties.name,
                  );
                  const isSelected = slug === selectedRegionSlug;

                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      fill={
                        isSelected
                          ? "var(--accent)"
                          : isDelta
                            ? "var(--primary)"
                            : "var(--muted)"
                      }
                      stroke={
                        isSelected
                          ? "var(--accent-foreground)"
                          : "var(--border)"
                      }
                      strokeWidth={getStrokeWidth(
                        isSelected ? 1.2 : 0.45,
                        position.zoom,
                      )}
                      className={
                        isDelta
                          ? "cursor-pointer transition-colors duration-300"
                          : undefined
                      }
                      pointerEvents={isDelta ? undefined : "none"}
                      onClick={
                        isDelta
                          ? () => handleProvinceClick(geo.properties.name)
                          : undefined
                      }
                      style={{
                        default: {
                          outline: "none",
                          opacity: isSelected
                            ? 1
                            : isDelta
                              ? selectedRegionSlug
                                ? 0.75
                                : 1
                              : 0.4,
                        },
                        hover: {
                          fill: isDelta ? "var(--accent)" : "var(--muted)",
                          outline: "none",
                          opacity: isDelta ? 1 : 0.4,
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

          {selectedProvinceCentroid &&
          selectedRegionData &&
          selectedRegionData.animals.length > 0 ? (
            <Marker coordinates={selectedProvinceCentroid}>
              <g transform={`scale(${labelScale})`}>
                <foreignObject
                  x={-140 * uiScale}
                  y={-100 * uiScale}
                  width={280 * uiScale}
                  height={200 * uiScale}
                  className="overflow-visible pointer-events-auto z-40"
                >
                  <div className="flex flex-col items-center justify-center gap-1.5 animate-in fade-in-0 zoom-in-95 duration-200">
                    <div className="flex items-center gap-2 rounded-2xl border border-accent/40 bg-card/95 p-2 shadow-2xl backdrop-blur-md ring-2 ring-accent/60">
                      {selectedRegionData.animals.slice(0, 5).map((animal) => {
                        const name =
                          locale === "vi" ? animal.nameVi : animal.nameEn;

                        return (
                          <button
                            key={animal.slug}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              router.push(`/${locale}/animal/${animal.slug}`);
                            }}
                            className="group relative flex flex-col items-center gap-1 cursor-pointer transition-transform duration-200 hover:scale-110 focus:outline-none"
                            title={name}
                          >
                            <div className="relative size-12 overflow-hidden rounded-xl bg-muted border-2 border-accent/50 shadow-md group-hover:border-accent group-hover:shadow-lg sm:size-14">
                              <img
                                src={animal.heroImage}
                                alt={name}
                                className="size-full object-cover transition-transform duration-300 group-hover:scale-110"
                              />
                              <div className="absolute bottom-0 inset-x-0 bg-black/70 px-1 py-0.5 text-[9px] font-bold text-white text-center truncate">
                                {animal.redListStatus}
                              </div>
                            </div>
                            <span className="max-w-[4.5rem] truncate text-[10px] font-semibold leading-tight text-foreground group-hover:text-primary sm:max-w-[5.5rem] sm:text-xs">
                              {name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </foreignObject>
              </g>
            </Marker>
          ) : null}

          {archipelagoes.map((arch) => {
            const archTitle = getIslandName(arch, locale);

            return (
              <g key={arch.id}>
                {/* Main Archipelago Title Label */}
                <Marker coordinates={arch.coordinates}>
                  <g transform={`scale(${labelScale})`}>
                    <text
                      textAnchor="middle"
                      y={arch.id === "hoang-sa" ? -16 : -18}
                      fontSize={islandLabelScreenSize}
                      className="pointer-events-none fill-amber-300 font-body font-bold tracking-wide uppercase select-none drop-shadow-[0_1.5px_3px_rgba(0,0,0,0.85)]"
                    >
                      {archTitle}
                    </text>
                  </g>
                </Marker>

                {/* Sub-Islands */}
                {arch.subIslands.map((sub) => {
                  const subName = getIslandName(sub, locale);

                  return (
                    <Marker key={sub.id} coordinates={sub.coordinates}>
                      <g transform={`scale(${labelScale})`}>
                        <circle
                          r={sub.isMain ? 4.5 : 3}
                          className={
                            sub.isMain
                              ? "fill-red-600 stroke-amber-400"
                              : "fill-amber-400 stroke-amber-200/80"
                          }
                          strokeWidth={sub.isMain ? 1.5 : 1}
                        />
                        {sub.isMain && (
                          <circle
                            r={1.8}
                            className="fill-amber-300 pointer-events-none"
                          />
                        )}
                        <text
                          textAnchor="middle"
                          y={-7}
                          fontSize={subIslandLabelScreenSize}
                          className="pointer-events-none fill-amber-100/90 font-body font-semibold select-none drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]"
                        >
                          {subName}
                        </text>
                      </g>
                    </Marker>
                  );
                })}
              </g>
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
