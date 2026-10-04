"use client";

import "leaflet/dist/leaflet.css";

import L from "leaflet";
import { MapIcon } from "lucide-react";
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
import { ChapterHeading, INK_SHADOW } from "@/components/ui/journal";
import type { Locale } from "@/i18n/config";
import { buildParkMapMarkers } from "@/lib/park-map-markers";
import { cn } from "@/lib/utils";
import type { Animal } from "@/types/animal";
import type { Park } from "@/types/park";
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

  const markers = useMemo(
    () => buildParkMapMarkers(animals, park.zones, records),
    [animals, park.zones, records],
  );

  return (
    <section>
      <ChapterHeading
        id="park-map-heading"
        icon={MapIcon}
        title={t("interactiveMap.title")}
        hint={t("interactiveMap.subtitle")}
      />

      <div
        className={cn(
          "relative w-full overflow-hidden rounded-2xl border-2 border-ink",
          INK_SHADOW.md,
        )}
      >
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
                  zoneName={
                    m.zone
                      ? locale === "vi"
                        ? m.zone.nameVi
                        : m.zone.nameEn
                      : t("interactiveMap.unknownZone")
                  }
                  locale={locale}
                />
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Tourist Friendly Legend Overlay */}
        <div className="absolute bottom-4 left-4 z-[1000] flex flex-col gap-1.5 rounded-xl border-2 border-ink bg-paper-card/95 px-3 py-2.5 text-[10px] text-ink sm:text-xs">
          <p className="font-cute text-sm font-bold text-primary">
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
