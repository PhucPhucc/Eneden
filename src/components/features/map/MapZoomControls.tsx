"use client";

import { LocateFixed, Minus, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";

import type { MapPosition } from "@/data/map-zoom";

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

const controlClassName =
  "flex size-11 items-center justify-center text-[oklch(0.4_0.1_158)] transition-colors hover:bg-[oklch(0.95_0.045_150)] focus-visible:bg-[oklch(0.95_0.045_150)] focus-visible:outline-none active:bg-[oklch(0.9_0.07_150)] disabled:pointer-events-none disabled:opacity-35 [&_svg]:size-5 [&_svg]:stroke-[2.75]";

interface MapZoomControlsProps {
  position: MapPosition;
  minZoom: number;
  maxZoom: number;
  fullViewPosition: MapPosition;
  isInteractionDisabled?: boolean;
  onPositionChange: (position: MapPosition | null) => void;
}

export function MapZoomControls({
  position,
  minZoom,
  maxZoom,
  fullViewPosition,
  isInteractionDisabled = false,
  onPositionChange,
}: MapZoomControlsProps) {
  const t = useTranslations("map");
  const isClient = useIsClient();

  const handleZoomIn = () => {
    onPositionChange({
      ...position,
      zoom: Math.min(maxZoom, position.zoom * 1.35),
    });
  };

  const handleZoomOut = () => {
    const nextZoom = Math.max(minZoom, position.zoom / 1.35);

    if (nextZoom <= minZoom + 0.01) {
      onPositionChange(fullViewPosition);
      return;
    }

    onPositionChange({
      ...position,
      zoom: nextZoom,
    });
  };

  const handleReset = () => {
    onPositionChange(null);
  };

  return (
    <div className="absolute right-3 bottom-4 z-20 flex flex-col gap-2 sm:right-4">
      <div className="flex flex-col divide-y-2 divide-[oklch(0.94_0.03_150)] overflow-hidden rounded-3xl border-2 border-white bg-white/85 shadow-[0_5px_0_oklch(0.72_0.08_205/0.45),0_18px_32px_-16px_oklch(0.35_0.08_205/0.45)] backdrop-blur-xl">
        <button
          type="button"
          className={controlClassName}
          onClick={handleZoomIn}
          disabled={
            isClient && (isInteractionDisabled || position.zoom >= maxZoom)
          }
          aria-label={t("zoomIn")}
          title={t("zoomIn")}
        >
          <Plus aria-hidden />
        </button>
        <button
          type="button"
          className={controlClassName}
          onClick={handleZoomOut}
          disabled={
            isClient && (isInteractionDisabled || position.zoom <= minZoom)
          }
          aria-label={t("zoomOut")}
          title={t("zoomOut")}
        >
          <Minus aria-hidden />
        </button>
      </div>
      <button
        type="button"
        className={`${controlClassName} rounded-3xl border-2 border-white bg-white/85 shadow-[0_5px_0_oklch(0.72_0.08_205/0.45),0_18px_32px_-16px_oklch(0.35_0.08_205/0.45)] backdrop-blur-xl`}
        onClick={handleReset}
        disabled={isClient && isInteractionDisabled}
        aria-label={t("resetView")}
        title={t("resetView")}
      >
        <LocateFixed aria-hidden />
      </button>
    </div>
  );
}
