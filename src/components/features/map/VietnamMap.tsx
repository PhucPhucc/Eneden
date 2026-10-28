"use client";

import { geoCentroid } from "d3-geo";
import { useTranslations } from "next-intl";
import {
  Fragment,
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

import { BusTripMapHunt } from "@/components/features/bus-trip/BusTripMapHunt";
import { useBusTripHunt } from "@/components/features/bus-trip/use-bus-trip-hunt";
import {
  AnimalDiscoveryLayer,
  type DiscoveryHunt,
} from "@/components/features/map/AnimalDiscoveryLayer";
import { ArchipelagoLayer } from "@/components/features/map/ArchipelagoLayer";
import { MapDecorations } from "@/components/features/map/MapDecorations";
import { MapDiscoveryPanel } from "@/components/features/map/MapDiscoveryPanel";
import { MapLegend } from "@/components/features/map/MapLegend";
import {
  MapClouds,
  MapSeaBackdrop,
} from "@/components/features/map/MapSeaBackdrop";
import { MapViewport } from "@/components/features/map/MapViewport";
import { MapZoomControls } from "@/components/features/map/MapZoomControls";
import { ParkPin, ParkPinDefs } from "@/components/features/map/ParkPin";
import { ProvinceLabels } from "@/components/features/map/ProvinceLabels";
import { CatalogFeedback } from "@/components/ui/catalog-feedback";
import {
  getCountryLabelCoordinates,
  getCountryName,
} from "@/data/country-names";
import {
  coastHaloGeo,
  countryGeo,
  neighborGeo,
  provinceGeo,
} from "@/data/map-geo";
import {
  clampPosition,
  computeMapZoomConfig,
  computeProvinceFitZoom,
  getLabelScreenSize,
  getMapUiScale,
} from "@/data/map-zoom";
import { isMekongDeltaProvince } from "@/data/mekong-delta";
import { getRegionSlugFromProvinceName } from "@/data/province-slugs";
import { useMapIntroAnimation } from "@/hooks/use-map-intro-animation";
import type { Locale } from "@/i18n/config";
import { HUNT_HINT_AFTER } from "@/lib/bus-trip-storage";
import { localize } from "@/lib/locale-text";
import { buildDiscoveryPins, type DiscoveryPin } from "@/lib/map-discovery";
import {
  useAnimalBySlug,
  useBusTrip,
  useMapRegions,
  useParks,
} from "@/lib/queries";
import { useMapStore } from "@/store/mapStore";
import type { ProvinceCollection } from "@/types/geo";

import { useContainerSize, useProvinceTap } from "./map-hooks";
import { STATIC_GEO_STYLE } from "./map-styles";

interface VietnamMapProps {
  locale: Locale;
}

/** Candy "sticker map" palette: pastel land, white seams, a teal coastline rim. */
const NEIGHBOR_FILL = "oklch(0.94 0.05 80)";
const PROVINCE_FILL = "oklch(0.95 0.045 150)";
const LAND_STROKE = "oklch(1 0 0)";
const COAST_RIM = "oklch(0.66 0.1 205)";
/** Each Delta province gets its own leafy shade so the region reads as a patchwork. */
const DELTA_FILLS = [
  "oklch(0.74 0.15 148)",
  "oklch(0.69 0.14 160)",
  "oklch(0.78 0.15 132)",
  "oklch(0.71 0.13 172)",
  "oklch(0.66 0.15 142)",
];
const DELTA_HOVER_FILL = "oklch(0.84 0.15 125)";
const SELECTED_FILL = "oklch(0.87 0.15 88)";
const SELECTED_STROKE = "oklch(0.6 0.14 60)";

const deltaFillByName = new Map(
  (provinceGeo as ProvinceCollection).features
    .filter((feature) => isMekongDeltaProvince(feature.properties.name))
    .map((feature, index) => [
      feature.properties.name,
      DELTA_FILLS[index % DELTA_FILLS.length],
    ]),
);

const mapSurfaceClassName =
  "relative h-full w-full overflow-hidden bg-linear-to-b from-[oklch(0.91_0.06_215)] via-[oklch(0.87_0.075_205)] to-[oklch(0.81_0.085_222)] font-cute";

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
        labelFontSize: getLabelScreenSize(
          "province",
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
      !(
        event.target instanceof Element &&
        event.target.closest("button, [role='button']")
      ),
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

  // Bus trip stage 1: find the drawn animal among the "?" pins.
  const busTrip = useBusTripHunt();
  const searching = busTrip.step === "searching";
  const huntSlug =
    searching || busTrip.step === "found"
      ? busTrip.progress?.animalSlug
      : undefined;
  const huntPins = useMemo(
    () => pins.filter((pin) => pin.animal.slug === huntSlug),
    [pins, huntSlug],
  );
  const misses = busTrip.progress?.misses ?? 0;
  const hintPin =
    searching && misses >= HUNT_HINT_AFTER ? huntPins[0] : undefined;
  const flyToPin = (pin: DiscoveryPin | undefined) => {
    const feature = pin
      ? provinces.features.find(
          (geo) =>
            getRegionSlugFromProvinceName(geo.properties.name) ===
            pin.regionSlug,
        )
      : undefined;
    if (!pin || !feature) return;
    animateToPosition(
      {
        coordinates: pin.coordinates,
        zoom: computeProvinceFitZoom(
          feature,
          mapZoomConfig.projection.scale,
          width,
          height,
          width < 640 ? 64 : 110,
        ),
      },
      0.9,
    );
  };
  const saveHunt = busTrip.save;
  // The event's avatar for the animal; only fetched while searching.
  const trip = useBusTrip(huntSlug ? (busTrip.progress?.eventCode ?? "") : "");
  const huntAvatar = trip.data?.species.find(
    (entry) => entry.animalSlug === huntSlug,
  )?.sprites.avatar;
  // One cached doc from the event page, so the banner can name the animal
  // before the whole catalog behind the pins has arrived.
  const huntAnimal = useAnimalBySlug(huntSlug ?? "").data;
  const huntPinsStatus = regionsLoading
    ? "loading"
    : regionsError
      ? "error"
      : huntPins.length
        ? "ready"
        : "missing";
  const hunt = useMemo((): DiscoveryHunt | undefined => {
    const target = huntPins[0];
    if (!huntSlug || !target) return undefined;
    return {
      targetSlug: huntSlug,
      targetName: localize(target.animal, "name", locale),
      targetImage: huntAvatar,
      hintPinId: hintPin?.id,
      onFound: () => {
        if (searching) saveHunt({ found: true });
      },
      onMiss: () => {
        if (searching) saveHunt({ misses: misses + 1 });
      },
    };
  }, [
    huntSlug,
    huntPins,
    huntAvatar,
    hintPin,
    locale,
    searching,
    saveHunt,
    misses,
  ]);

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

  const provinceTap = useProvinceTap(onProvinceClick);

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
                const countryLabelScreenSize = getLabelScreenSize(
                  "country",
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
                        className="pointer-events-none fill-[oklch(0.55_0.08_60)] font-cute font-bold tracking-[0.3em] uppercase select-none"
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

        <Geographies geography={coastHaloGeo}>
          {({ geographies }) =>
            geographies.map((geo) => (
              <Geography
                key={geo.rsmKey}
                geography={geo}
                fill={geo.properties.band === "rim" ? COAST_RIM : LAND_STROKE}
                pointerEvents="none"
                tabIndex={-1}
                aria-hidden="true"
                style={STATIC_GEO_STYLE}
              />
            ))
          }
        </Geographies>

        <Geographies geography={countryGeo}>
          {({ geographies }) =>
            geographies.map((geo) => (
              <Geography
                key={geo.rsmKey}
                geography={geo}
                fill={PROVINCE_FILL}
                pointerEvents="none"
                style={STATIC_GEO_STYLE}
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
                const deltaFill =
                  deltaFillByName.get(geo.properties.name) ?? PROVINCE_FILL;

                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill={
                      isSelected
                        ? SELECTED_FILL
                        : isDelta
                          ? deltaFill
                          : PROVINCE_FILL
                    }
                    stroke={isSelected ? SELECTED_STROKE : LAND_STROKE}
                    strokeWidth={isSelected ? 2.4 : isDelta ? 1.8 : 1}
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
                            ? 0.78
                            : 1,
                      },
                      hover: {
                        fill: isSelected
                          ? SELECTED_FILL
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

        <MapDecorations scale={uiScale} />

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

        <ParkPinDefs />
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
        <AnimalDiscoveryLayer pins={pins} locale={locale} hunt={hunt} />
      </>
    ),
    [
      hunt,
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
    ? localize(selectedProvinceFeature.properties, "name", locale)
    : undefined;

  if (!hasMeasured) {
    return <div ref={ref} className={mapSurfaceClassName} />;
  }

  return (
    <div ref={ref} className={mapSurfaceClassName}>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_15%,rgba(255,255,255,0.7),transparent_50%)]"
      />
      <MapSeaBackdrop />
      {/* Clouds drift over open water only, so they never cover land or labels. */}
      <MapClouds />
      {parksError ? (
        <div className="absolute top-3 right-3 z-20 max-w-xs rounded-2xl border border-white/60 bg-card/90 shadow-lg backdrop-blur-xl sm:top-4 sm:right-4">
          <CatalogFeedback
            error={parksError}
            onRetry={() => void refetchParks()}
          />
        </div>
      ) : null}
      {/* On phones the bus trip banner takes the top while the player searches. */}
      <div className={huntSlug ? "max-sm:hidden" : undefined}>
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
      </div>
      <ComposableMap
        projection="geoMercator"
        projectionConfig={mapZoomConfig.projection}
        width={width}
        height={height}
        className="relative h-full w-full touch-none will-change-transform"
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

      {huntSlug && busTrip.progress ? (
        <BusTripMapHunt
          locale={locale}
          eventCode={busTrip.progress.eventCode}
          animalSlug={huntSlug}
          name={
            hunt?.targetName ??
            (huntAnimal ? localize(huntAnimal, "name", locale) : undefined)
          }
          image={huntAvatar ?? huntPins[0]?.animal.heroImage}
          pins={huntPinsStatus}
          found={busTrip.step === "found"}
          misses={misses}
          hinting={!!hintPin}
          onShowHint={() => flyToPin(hintPin)}
          onRetry={() => void refetchRegions()}
        />
      ) : null}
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
