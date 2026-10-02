"use client";

import { type ReactNode, useEffect, useState } from "react";
import type { ZoomableGroupProps } from "react-simple-maps";
import { MapProvider, useMapContext, useZoomPan } from "react-simple-maps";

/** Re-render crisp vectors once the view has rested this long. */
const SETTLE_DELAY_MS = 140;
/** Reproject mid-gesture once the live zoom drifts this far (log2) from the drawn one. */
const MAX_SCALE_DRIFT = 0.75;

interface ViewportTransform {
  x: number;
  y: number;
  k: number;
}

function isSameTransform(a: ViewportTransform, b: ViewportTransform) {
  return a.x === b.x && a.y === b.y && a.k === b.k;
}

interface MapViewportProps extends ZoomableGroupProps {
  projectionScale: number;
  /** Fires with the zoom the vectors were last reprojected at. */
  onRenderedZoomChange?: (zoom: number) => void;
  children: ReactNode;
}

/**
 * Pans and zooms with a cheap SVG transform while the view is moving, then
 * reprojects the vectors once it settles so lines and labels stay crisp.
 */
export function MapViewport({
  center = [0, 0],
  zoom = 1,
  minZoom = 1,
  maxZoom = 8,
  filterZoomEvent,
  onMoveStart,
  onMove,
  onMoveEnd,
  onRenderedZoomChange,
  projectionScale,
  children,
}: MapViewportProps) {
  const { width, height, projection } = useMapContext();
  const { mapRef, position } = useZoomPan({
    center,
    zoom,
    scaleExtent: [minZoom, maxZoom],
    filterZoomEvent,
    onMoveStart,
    onMove,
    onMoveEnd,
  });
  const live: ViewportTransform = {
    x: position.x,
    y: position.y,
    k: position.k,
  };
  const [rendered, setRendered] = useState<ViewportTransform>(live);

  // Large zoom jumps would show oversized strokes and text, so redraw right away.
  if (
    !isSameTransform(live, rendered) &&
    Math.abs(Math.log2(live.k / rendered.k)) > MAX_SCALE_DRIFT
  ) {
    setRendered(live);
  }

  useEffect(() => {
    if (isSameTransform(live, rendered)) return;
    const timeout = window.setTimeout(
      () => setRendered({ x: live.x, y: live.y, k: live.k }),
      SETTLE_DELAY_MS,
    );
    return () => window.clearTimeout(timeout);
  }, [live.x, live.y, live.k, rendered]); // eslint-disable-line react-hooks/exhaustive-deps -- `live` is rebuilt each render from these fields.

  useEffect(() => {
    onRenderedZoomChange?.(rendered.k);
  }, [onRenderedZoomChange, rendered.k]);

  const viewportCenter = projection.invert([
    (width / 2 - rendered.x) / rendered.k,
    (height / 2 - rendered.y) / rendered.k,
  ]);
  const scale = live.k / rendered.k;
  const offsetX = live.x - rendered.x * scale;
  const offsetY = live.y - rendered.y * scale;

  return (
    <g ref={mapRef} data-map-viewport="">
      <rect width={width} height={height} fill="transparent" />
      <g
        data-map-layer=""
        transform={
          isSameTransform(live, rendered)
            ? undefined
            : `translate(${offsetX} ${offsetY}) scale(${scale})`
        }
      >
        <MapProvider
          width={width}
          height={height}
          projection="geoMercator"
          projectionConfig={{
            center: viewportCenter ?? center,
            scale: projectionScale * rendered.k,
          }}
        >
          {children}
        </MapProvider>
      </g>
    </g>
  );
}
