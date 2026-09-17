"use client";

import type { ReactNode } from "react";
import type { ZoomableGroupProps } from "react-simple-maps";
import { MapProvider, useMapContext, useZoomPan } from "react-simple-maps";

interface MapViewportProps extends ZoomableGroupProps {
  projectionScale: number;
  children: ReactNode;
}

/** Reproject vectors at each zoom level rather than magnifying an SVG layer. */
export function MapViewport({
  center = [0, 0],
  zoom = 1,
  minZoom = 1,
  maxZoom = 8,
  filterZoomEvent,
  onMove,
  onMoveEnd,
  projectionScale,
  children,
}: MapViewportProps) {
  const { width, height, projection } = useMapContext();
  const { mapRef, position } = useZoomPan({
    center,
    zoom,
    scaleExtent: [minZoom, maxZoom],
    filterZoomEvent,
    onMove,
    onMoveEnd,
  });
  const viewportCenter = projection.invert([
    (width / 2 - position.x) / position.k,
    (height / 2 - position.y) / position.k,
  ]);

  return (
    <g ref={mapRef} data-map-viewport="">
      <rect width={width} height={height} fill="transparent" />
      <MapProvider
        width={width}
        height={height}
        projection="geoMercator"
        projectionConfig={{
          center: viewportCenter ?? center,
          scale: projectionScale * position.k,
        }}
      >
        {children}
      </MapProvider>
    </g>
  );
}
