"use client";

import "leaflet/dist/leaflet.css";

import L from "leaflet";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { renderToString } from "react-dom/server";
import {
  MapContainer,
  Marker,
  Polygon,
  Popup,
  TileLayer,
  Tooltip,
} from "react-leaflet";

import { AnimalMarkerIcon } from "@/components/features/park/AnimalMarkerIcon";
import { AnimalMarkerPopup } from "@/components/features/park/AnimalMarkerPopup";
import type { Locale } from "@/i18n/config";
import type { Animal } from "@/types/animal";
import type { Park, ParkZone } from "@/types/park";
import type { ParkAnimalRecordWithPark } from "@/types/parkAnimalRecord";

/* -------------------------------------------------------------------------- */
/* Tram Chim National Park Boundary Polygon (approx 7,300ha Ramsar Area)     */
/* -------------------------------------------------------------------------- */

const TRAM_CHIM_BOUNDARY: [number, number][] = [
  [10.742, 105.52],
  [10.748, 105.582],
  [10.705, 105.598],
  [10.682, 105.545],
  [10.708, 105.512],
];

/* -------------------------------------------------------------------------- */
/* Helper chuyển đổi React Component (AnimalMarkerIcon) thành Leaflet DivIcon */
/* -------------------------------------------------------------------------- */

function createAnimalIcon(heroImage: string): L.DivIcon {
  return L.divIcon({
    className: "animal-marker-icon",
    iconSize: [46, 46],
    iconAnchor: [23, 23],
    popupAnchor: [0, -28],
    html: renderToString(<AnimalMarkerIcon heroImage={heroImage} />),
  });
}

/* -------------------------------------------------------------------------- */
/* Types for enriched marker data                                              */
/* -------------------------------------------------------------------------- */

interface AnimalMarkerData {
  animal: Animal;
  record: ParkAnimalRecordWithPark;
  zone: ParkZone;
  lat: number;
  lng: number;
}

/* -------------------------------------------------------------------------- */
/* Component                                                                   */
/* -------------------------------------------------------------------------- */

interface ParkInteractiveMapProps {
  park: Park;
  animals: Animal[];
  records: ParkAnimalRecordWithPark[];
  locale: Locale;
}

export function ParkInteractiveMap({
  park,
  animals,
  records,
  locale,
}: ParkInteractiveMapProps) {
  const t = useTranslations("park");

  const animalBySlug = useMemo(() => {
    const map = new Map<string, Animal>();
    animals.forEach((a) => map.set(a.slug, a));
    return map;
  }, [animals]);

  const zoneById = useMemo(() => {
    const map = new Map<string, ParkZone>();
    park.zones.forEach((z) => map.set(z.id, z));
    return map;
  }, [park.zones]);

  const markers: AnimalMarkerData[] = useMemo(() => {
    return records
      .filter((r) => r.markerLat != null && r.markerLng != null)
      .map((record) => {
        const animal = animalBySlug.get(record.animalSlug);
        const zone = record.zoneId ? zoneById.get(record.zoneId) : undefined;

        if (!animal) return null;

        return {
          animal,
          record,
          zone: zone ?? park.zones[0],
          lat: record.markerLat!,
          lng: record.markerLng!,
        };
      })
      .filter((m): m is AnimalMarkerData => m !== null);
  }, [records, animalBySlug, zoneById, park.zones]);

  return (
    <section>
      <h2 className="font-display mb-1.5 text-lg font-bold text-foreground sm:mb-2 sm:text-xl md:text-2xl">
        {t("interactiveMap.title")}
      </h2>
      <p className="mb-3 text-xs text-muted-foreground sm:mb-4 sm:text-sm">
        {t("interactiveMap.subtitle")}
      </p>

      <div className="relative w-full overflow-hidden rounded-2xl border border-border/50 shadow-lg">
        <MapContainer
          center={[park.lat, park.lng]}
          zoom={14}
          minZoom={12}
          maxZoom={18}
          scrollWheelZoom={true}
          className="h-[50vh] w-full sm:h-[55vh] md:h-[65vh]"
          style={{ zIndex: 0 }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          />

          {/* Highlight Polygon for Tram Chim National Park Boundary */}
          {park.slug === "tram-chim" ? (
            <Polygon
              positions={TRAM_CHIM_BOUNDARY}
              pathOptions={{
                color: "#059669",
                fillColor: "#10b981",
                fillOpacity: 0.15,
                weight: 2.5,
                dashArray: "6, 8",
              }}
            >
              <Tooltip sticky direction="top">
                <span className="font-semibold text-emerald-900">
                  {t("interactiveMap.parkBoundary")}
                </span>
              </Tooltip>
            </Polygon>
          ) : null}

          {/* Animal Observation Markers */}
          {markers.map((m) => (
            <Marker
              key={m.record.id}
              position={[m.lat, m.lng]}
              icon={createAnimalIcon(m.animal.heroImage)}
            >
              <Popup maxWidth={350} closeButton={true}>
                <AnimalMarkerPopup
                  animal={m.animal}
                  record={m.record}
                  zoneName={locale === "vi" ? m.zone.nameVi : m.zone.nameEn}
                  locale={locale}
                />
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Tourist Friendly Legend Overlay */}
        <div className="absolute bottom-4 left-4 z-[1000] flex flex-col gap-1.5 rounded-xl border border-border/50 bg-card/90 px-3 py-2.5 text-[10px] text-foreground backdrop-blur-md sm:text-xs">
          <p className="font-semibold text-emerald-600 dark:text-emerald-400">
            {t("interactiveMap.legendTitle")}
          </p>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-5 rounded border border-emerald-600 bg-emerald-500/30" />
            <span>{t("interactiveMap.parkBoundary")}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="size-3 rounded-full border-2 border-emerald-500 bg-emerald-500/20" />
            <span>{t("interactiveMap.observationPoint")}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
