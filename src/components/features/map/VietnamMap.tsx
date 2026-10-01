"use client";

import { geoCentroid } from "d3-geo";
import { useTranslations } from "next-intl";
import {
  type MouseEvent,
  type PointerEvent,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  type ZoomMoveEvent,
} from "react-simple-maps";

import { AnimalDiscoveryLayer } from "@/components/features/map/AnimalDiscoveryLayer";
import { ArchipelagoLayer } from "@/components/features/map/ArchipelagoLayer";
import { MapDiscoveryPanel } from "@/components/features/map/MapDiscoveryPanel";
import { MapLegend } from "@/components/features/map/MapLegend";
import { MapViewport } from "@/components/features/map/MapViewport";
import { MapZoomControls } from "@/components/features/map/MapZoomControls";
import { ParkPin } from "@/components/features/map/ParkPin";
import { ProvinceLabels } from "@/components/features/map/ProvinceLabels";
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
  getMapUiScale,
  getProvinceLabelScreenSize,
} from "@/data/map-zoom";
import { isMekongDeltaProvince } from "@/data/mekong-delta";
import { getRegionSlugFromProvinceName } from "@/data/province-slugs";
import { useMapIntroAnimation } from "@/hooks/use-map-intro-animation";
import type { Locale } from "@/i18n/config";
import { buildDiscoveryPins } from "@/lib/map-discovery";
import { useMapRegions, useParks } from "@/lib/queries";
import { useMapStore } from "@/store/mapStore";
import type { ProvinceCollection } from "@/types/geo";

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

/** A press that moves less than this (px) still counts as a tap on a province. */
const TAP_SLOP_PX = 8;
const TAP_MAX_DURATION_MS = 600;
/** Ignores the native click that may follow a tap we already handled. */
const TAP_DEDUPE_MS = 400;

/** Map palette, derived from theme tokens so it follows the brand colors. */
const NEIGHBOR_FILL =
  "color-mix(in oklch, var(--secondary) 45%, var(--background))";
const PROVINCE_FILL =
  "color-mix(in oklch, var(--primary) 14%, var(--background))";
const DELTA_HOVER_FILL =
  "color-mix(in oklch, var(--primary) 70%, var(--accent))";
const LAND_STROKE = "color-mix(in oklch, var(--background) 80%, transparent)";

const mapSurfaceClassName =
  "relative h-full w-full overflow-hidden bg-linear-to-br from-[oklch(0.93_0.04_200)] via-[oklch(0.88_0.05_195)] to-[oklch(0.8_0.06_210)]";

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
    stopAnimation,
  } = useMapIntroAnimation(zoomConfig, hasMeasured);

  // Zoom the vectors were last drawn at; the viewport scales them in between.
  const [visibleZoom, setVisibleZoom] = useState(position.zoom);
  const uiScale = getMapUiScale(width);
  // Gestures stay live during animations; grabbing the map simply stops them.
  const filterZoomEvent = useCallback(
    (event: Event) =>
      !(event.target instanceof Element && event.target.closest("button")),
    [],
  );
  const handleMoveStart = useCallback(() => {
    if (isIntroPlaying || isProgrammaticAnimating) stopAnimation();
  }, [isIntroPlaying, isProgrammaticAnimating, stopAnimation]);
  const handleMoveEnd = useCallback(
    (nextPosition: ZoomMoveEvent) => {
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
    [mapZoomConfig, setMapPosition],
  );

  const handleProvinceClick = (provinceName: string) => {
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

  const provinceClickRef = useRef(handleProvinceClick);
  useLayoutEffect(() => {
    provinceClickRef.current = handleProvinceClick;
  });
  const onProvinceClick = useCallback(
    (provinceName: string) => provinceClickRef.current(provinceName),
    [],
  );

  // d3-zoom swallows a click if the pointer moved at all, so treat a short,
  // nearly still press as a tap to keep provinces clickable mid-pan or mid-zoom.
  const tapStateRef = useRef<{
    press: { name: string; x: number; y: number; time: number } | null;
    lastTapTime: number;
  }>({ press: null, lastTapTime: -Infinity });
  const provinceTap = useMemo(
    () => ({
      down(name: string, event: PointerEvent<SVGPathElement>) {
        tapStateRef.current.press = {
          name,
          x: event.clientX,
          y: event.clientY,
          time: event.timeStamp,
        };
      },
      up(name: string, event: PointerEvent<SVGPathElement>) {
        const state = tapStateRef.current;
        const start = state.press;
        state.press = null;
        if (!start || start.name !== name) return;
        const distance = Math.hypot(
          event.clientX - start.x,
          event.clientY - start.y,
        );
        // A perfectly still press still gets a native click.
        if (distance === 0 || distance > TAP_SLOP_PX) return;
        if (event.timeStamp - start.time > TAP_MAX_DURATION_MS) return;
        state.lastTapTime = event.timeStamp;
        onProvinceClick(name);
      },
      click(name: string, event: MouseEvent<SVGPathElement>) {
        if (event.timeStamp - tapStateRef.current.lastTapTime < TAP_DEDUPE_MS)
          return;
        onProvinceClick(name);
      },
    }),
    [onProvinceClick],
  );

  // Built once per view change, not per animation frame or gesture event.
  const mapLayers = useMemo(
    () => (
      <>
        <Geographies geography={neighborGeo}>
          {({ geographies }) => (
            <>
              {geographies.map((geo) => (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  fill={NEIGHBOR_FILL}
                  stroke={LAND_STROKE}
                  strokeWidth={0.8}
                  pointerEvents="none"
                  tabIndex={-1}
                  aria-hidden="true"
                  focusable="false"
                  style={{
                    default: {
                      fill: NEIGHBOR_FILL,
                      outline: "none",
                      opacity: 0.9,
                    },
                    hover: {
                      fill: NEIGHBOR_FILL,
                      outline: "none",
                      opacity: 0.9,
                    },
                    pressed: {
                      fill: NEIGHBOR_FILL,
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
                        className="pointer-events-none fill-secondary-foreground/55 font-body font-semibold tracking-[0.3em] uppercase select-none"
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

        <Geographies geography={countryGeo}>
          {({ geographies }) =>
            geographies.map((geo) => (
              <Geography
                key={geo.rsmKey}
                geography={geo}
                fill="var(--background)"
                stroke="var(--background)"
                strokeWidth={4}
                strokeLinejoin="round"
                pointerEvents="none"
                className="drop-shadow-[0_6px_14px_rgba(16,58,64,0.25)]"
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
                const slug = getRegionSlugFromProvinceName(geo.properties.name);
                const isSelected = slug !== null && slug === selectedRegionSlug;

                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill={
                      isSelected
                        ? "var(--accent)"
                        : isDelta
                          ? "var(--primary)"
                          : PROVINCE_FILL
                    }
                    stroke={
                      isSelected ? "var(--accent-foreground)" : LAND_STROKE
                    }
                    strokeWidth={isSelected ? 1.6 : isDelta ? 0.9 : 0.6}
                    strokeLinejoin="round"
                    className={
                      isDelta
                        ? "cursor-pointer transition-colors duration-300"
                        : undefined
                    }
                    pointerEvents={isDelta ? undefined : "none"}
                    onClick={
                      isDelta
                        ? (event: MouseEvent<SVGPathElement>) =>
                            provinceTap.click(geo.properties.name, event)
                        : undefined
                    }
                    onPointerDown={
                      isDelta
                        ? (event: PointerEvent<SVGPathElement>) =>
                            provinceTap.down(geo.properties.name, event)
                        : undefined
                    }
                    onPointerUp={
                      isDelta
                        ? (event: PointerEvent<SVGPathElement>) =>
                            provinceTap.up(geo.properties.name, event)
                        : undefined
                    }
                    style={{
                      default: {
                        outline: "none",
                        opacity:
                          isDelta && selectedRegionSlug && !isSelected
                            ? 0.7
                            : 1,
                      },
                      hover: {
                        fill: isSelected
                          ? "var(--accent)"
                          : isDelta
                            ? DELTA_HOVER_FILL
                            : PROVINCE_FILL,
                        outline: "none",
                        opacity: 1,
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

        <ArchipelagoLayer
          locale={locale}
          zoom={visibleZoom}
          uiScale={uiScale}
        />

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
        <AnimalDiscoveryLayer pins={pins} locale={locale} />
      </>
    ),
    [
      locale,
      mapZoomConfig.labelMinZoom,
      parks,
      pins,
      provinceTap,
      provinces,
      selectedRegionSlug,
      setSelectedParkSlug,
      uiScale,
      visibleZoom,
    ],
  );

  const discoveryStatus = regionsLoading
    ? t("loading")
    : regionsError
      ? t("loadError")
      : pins.length
        ? t("hint")
        : t("empty");
  const selectedRegionName = selectedProvinceFeature
    ? locale === "vi"
      ? selectedProvinceFeature.properties.nameVi
      : selectedProvinceFeature.properties.nameEn
    : undefined;

  if (!hasMeasured) {
    return <div ref={ref} className={mapSurfaceClassName} />;
  }

  return (
    <div ref={ref} className={mapSurfaceClassName}>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(255,255,255,0.55),transparent_55%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(16,58,64,0.18))]"
      />
      {parksError ? (
        <div className="absolute top-3 right-3 z-20 max-w-xs rounded-2xl border border-white/60 bg-card/90 shadow-lg backdrop-blur-xl sm:top-4 sm:right-4">
          <CatalogFeedback
            error={parksError}
            onRetry={() => void refetchParks()}
          />
        </div>
      ) : null}
      <MapDiscoveryPanel
        locale={locale}
        pins={pins}
        status={discoveryStatus}
        feedback={
          regionsError ? (
            <CatalogFeedback
              error={regionsError}
              onRetry={() => void refetchRegions()}
            />
          ) : null
        }
        selectedRegionName={selectedRegionName}
        onOpenRegion={() => setRegionSheetOpen(true)}
      />
      <ComposableMap
        projection="geoMercator"
        projectionConfig={mapZoomConfig.projection}
        width={width}
        height={height}
        className="relative h-full w-full touch-none"
      >
        <MapViewport
          // useZoomPan skips re-centering when only the size changes; remount on resize.
          key={`${width}x${height}`}
          projectionScale={mapZoomConfig.projection.scale}
          center={position.coordinates}
          zoom={position.zoom}
          minZoom={mapZoomConfig.minZoom}
          maxZoom={mapZoomConfig.maxZoom}
          filterZoomEvent={filterZoomEvent}
          onMoveStart={handleMoveStart}
          onMoveEnd={handleMoveEnd}
          onRenderedZoomChange={setVisibleZoom}
        >
          {mapLayers}
        </MapViewport>
      </ComposableMap>

      <MapZoomControls
        position={position}
        minZoom={mapZoomConfig.minZoom}
        maxZoom={mapZoomConfig.maxZoom}
        fullViewPosition={mapZoomConfig.fullViewPosition}
        onPositionChange={setMapPosition}
      />
      <MapLegend />
    </div>
  );
}
