"use client";

import { LocateFixed, Minus, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";

import { Button } from "@/components/ui/button";
import type { MapPosition } from "@/data/map-zoom";

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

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
    <div className="absolute right-4 bottom-4 z-20 flex flex-col gap-2">
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="border-white/20 bg-primary/20/85 text-primary-foreground backdrop-blur-sm hover:bg-primary/40/90 hover:text-white"
        onClick={handleZoomIn}
        disabled={
          isClient && (isInteractionDisabled || position.zoom >= maxZoom)
        }
        aria-label={t("zoomIn")}
      >
        <Plus />
      </Button>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="border-white/20 bg-primary/20/85 text-primary-foreground backdrop-blur-sm hover:bg-primary/40/90 hover:text-white"
        onClick={handleZoomOut}
        disabled={
          isClient && (isInteractionDisabled || position.zoom <= minZoom)
        }
        aria-label={t("zoomOut")}
      >
        <Minus />
      </Button>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="border-white/20 bg-primary/20/85 text-primary-foreground backdrop-blur-sm hover:bg-primary/40/90 hover:text-white"
        onClick={handleReset}
        disabled={isClient && isInteractionDisabled}
        aria-label={t("resetView")}
      >
        <LocateFixed />
      </Button>
    </div>
  );
}
