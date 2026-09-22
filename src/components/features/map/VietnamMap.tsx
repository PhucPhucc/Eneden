"use client";

import { geoCentroid } from "d3-geo";
import { useTranslations } from "next-intl";
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  type ZoomMoveEvent,
  type ZoomPanEvent,
} from "react-simple-maps";

import { AnimalDiscoveryLayer } from "@/components/features/map/AnimalDiscoveryLayer";
import { MapViewport } from "@/components/features/map/MapViewport";
import { MapZoomControls } from "@/components/features/map/MapZoomControls";
import { ParkPin } from "@/components/features/map/ParkPin";
import { ProvinceLabels } from "@/components/features/map/ProvinceLabels";
import { Button } from "@/components/ui/button";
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
import { getRegionSlugFromProvinceName } from "@/data/province-slugs";
import { archipelagoes, getIslandName } from "@/data/vietnam-islands";
import { useMapIntroAnimation } from "@/hooks/use-map-intro-animation";
import type { Locale } from "@/i18n/config";
import { buildDiscoveryPins } from "@/lib/map-discovery";
import { useMapRegions, useParks } from "@/lib/queries";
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
  const t = useTranslations("map.discovery");
  const { ref, width, height, hasMeasured } = useContainerSize();
  const provinces = provinceGeo as ProvinceCollection;
  const selectedRegionSlug = useMapStore((s) => s.selectedRegionSlug);
  const setSelectedRegionSlug = useMapStore((s) => s.setSelectedRegionSlug);
  const setSelectedParkSlug = useMapStore((s) => s.setSelectedParkSlug);
  const { data: parks, error: parksError, refetch: refetchParks } = useParks();
  const {
    data: regions,
    isLoading: regionsLoading,
    error: regionsError,
    refetch: refetchRegions,
  } = useMapRegions();
  const setRegionSheetOpen = useMapStore((s) => s.setRegionSheetOpen);
  const selectedProvinceFeature = useMemo(() => {
    if (!selectedRegionSlug) return null;
    return provinces.features.find(
      (geo) =>
        getRegionSlugFromProvinceName(geo.properties.name) ===
        selectedRegionSlug,
    );
  }, [provinces, selectedRegionSlug]);

  const zoomConfig = useMemo(
    () => computeMapZoomConfig(provinces, neighborGeo, width, height),
    [provinces, width, height],
  );

  // Anchor layout to the initial exploration zoom; pan/zoom must not reshuffle pins.
  const pins = useMemo(
    () =>
      buildDiscoveryPins(regions ?? [], provinces, {
        projectionScale:
          zoomConfig.projection.scale * zoomConfig.initialPosition.zoom,
        labelFontSize: getProvinceLabelScreenSize(
          zoomConfig.initialPosition.zoom,
          getMapUiScale(width),
        ),
        obstacles: (parks ?? []).map((park) => ({
          coordinates: [park.lng, park.lat],
          width: 112 * getMapUiScale(width),
          height: 78 * getMapUiScale(width),
          offsetY: -14 * getMapUiScale(width),
        })),
      }),
    [regions, provinces, parks, zoomConfig, width],
  );

  const {
    position,
    isIntroPlaying,
    isProgrammaticAnimating,
    mapZoomConfig,
    setMapPosition,
    animateToPosition,
  } = useMapIntroAnimation(zoomConfig, hasMeasured);

  const [gesture, setGesture] = useState<ZoomPanEvent | null>(null);

  const handleMove = useCallback((nextGesture: ZoomPanEvent) => {
    setGesture(nextGesture);
  }, []);

  const visibleZoom = gesture?.zoom ?? position.zoom;
  const uiScale = getMapUiScale(width);
  const islandLabelScreenSize = getIslandLabelScreenSize(visibleZoom, uiScale);
  const subIslandLabelScreenSize = getSubIslandLabelScreenSize(
    visibleZoom,
    uiScale,
  );

  const filterZoomEvent = useCallback(
    (event: Event) =>
      !isIntroPlaying &&
      !isProgrammaticAnimating &&
      !(event.target instanceof Element && event.target.closest("button")),
    [isIntroPlaying, isProgrammaticAnimating],
  );
  const handleMoveEnd = useCallback(
    (nextPosition: ZoomMoveEvent) => {
      if (isIntroPlaying || isProgrammaticAnimating) return;

      setGesture(null);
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
      <div className="absolute left-3 top-16 z-20 max-w-[min(20rem,calc(100%-1.5rem))] space-y-2">
        <div className="rounded-2xl border border-border bg-card/95 px-4 py-3 text-sm text-foreground shadow-md backdrop-blur-md">
          <p className="font-semibold">{t("heading")}</p>
          <p className="mt-1 text-xs text-muted-foreground" role="status">
            {regionsLoading
              ? t("loading")
              : regionsError
                ? t("loadError")
                : pins.length
                  ? t("hint")
                  : t("empty")}
          </p>
          {regionsError ? (
            <CatalogFeedback
              error={regionsError}
              onRetry={() => void refetchRegions()}
            />
          ) : null}
        </div>
        {selectedProvinceFeature ? (
          <Button
            variant="outline"
            className="min-h-11 max-w-full whitespace-normal bg-card/95"
            onClick={() => setRegionSheetOpen(true)}
          >
            {t("provinceInfo", {
              region:
                locale === "vi"
                  ? selectedProvinceFeature.properties.nameVi
                  : selectedProvinceFeature.properties.nameEn,
            })}
          </Button>
        ) : null}
      </div>
      <ComposableMap
        projection="geoMercator"
        projectionConfig={mapZoomConfig.projection}
        width={width}
        height={height}
        className="h-full w-full touch-none"
      >
        <MapViewport
          projectionScale={mapZoomConfig.projection.scale}
          center={position.coordinates}
          zoom={position.zoom}
          minZoom={mapZoomConfig.minZoom}
          maxZoom={mapZoomConfig.maxZoom}
          filterZoomEvent={filterZoomEvent}
          onMove={handleMove}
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
                    strokeWidth={0.6}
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
                    visibleZoom,
                    uiScale,
                  );

                  return (
                    <Marker
                      key={`${geo.rsmKey}-country-label`}
                      coordinates={coordinates}
                    >
                      <g>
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
                  strokeWidth={0.6}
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
                      strokeWidth={isSelected ? 1.2 : 0.45}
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
              </>
            )}
          </Geographies>

          <ProvinceLabels
            provinces={provinces}
            locale={locale}
            zoom={visibleZoom}
            minZoom={mapZoomConfig.labelMinZoom}
            uiScale={uiScale}
          />

          {archipelagoes.map((arch) => {
            const archTitle = getIslandName(arch, locale);

            return (
              <g key={arch.id}>
                {/* Main Archipelago Title Label */}
                <Marker coordinates={arch.coordinates}>
                  <g>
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
                      <g>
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
              labelScale={1}
              uiScale={uiScale}
              onSelect={setSelectedParkSlug}
            />
          ))}
          <AnimalDiscoveryLayer
            pins={pins}
            locale={locale}
            disabled={isIntroPlaying || isProgrammaticAnimating}
          />
        </MapViewport>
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
