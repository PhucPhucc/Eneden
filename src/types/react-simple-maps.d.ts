declare module "react-simple-maps" {
  import type { GeoProjection } from "d3-geo";
  import type { ReactNode, RefObject, SVGProps } from "react";

  export interface ProjectionConfig {
    center?: [number, number];
    rotate?: [number, number, number];
    scale?: number;
    parallels?: [number, number];
  }

  export interface ComposableMapProps extends SVGProps<SVGSVGElement> {
    projection?: string | ((width: number, height: number) => GeoProjection);
    projectionConfig?: ProjectionConfig;
    width?: number;
    height?: number;
  }

  export interface GeographyFeature {
    id?: string | number;
    rsmKey: string;
    properties: Record<string, string>;
    geometry: GeoJSON.Geometry;
    type: string;
  }

  export interface GeographiesChildrenArgs {
    geographies: GeographyFeature[];
    outline?: GeographyFeature;
    borders?: GeographyFeature;
  }

  export interface GeographiesProps {
    geography?: string | object;
    children: (args: GeographiesChildrenArgs) => ReactNode;
  }

  export interface GeographyStyleState {
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
    outline?: string;
    opacity?: number;
  }

  export interface GeographyProps extends SVGProps<SVGPathElement> {
    geography: GeographyFeature;
    style?: {
      default?: GeographyStyleState;
      hover?: GeographyStyleState;
      pressed?: GeographyStyleState;
    };
  }

  export interface MarkerProps extends SVGProps<SVGGElement> {
    coordinates: [number, number];
  }

  export interface ZoomMoveEvent {
    coordinates: [number, number];
    zoom: number;
  }

  export interface ZoomPanEvent {
    x: number;
    y: number;
    zoom: number;
  }

  export interface ZoomableGroupProps extends SVGProps<SVGGElement> {
    center?: [number, number];
    zoom?: number;
    minZoom?: number;
    maxZoom?: number;
    translateExtent?: [[number, number], [number, number]];
    filterZoomEvent?: (event: Event) => boolean;
    onMoveStart?: (position: ZoomMoveEvent) => void;
    onMove?: (position: ZoomPanEvent) => void;
    onMoveEnd?: (position: ZoomMoveEvent) => void;
  }

  export function ComposableMap(props: ComposableMapProps): JSX.Element;
  export function Geographies(props: GeographiesProps): JSX.Element;
  export function Geography(props: GeographyProps): JSX.Element;
  export function Marker(props: MarkerProps): JSX.Element;
  export function ZoomableGroup(props: ZoomableGroupProps): JSX.Element;
  export function MapProvider(props: {
    width: number;
    height: number;
    projection: string;
    projectionConfig: ProjectionConfig;
    children: ReactNode;
  }): JSX.Element;
  export function useZoomPan(
    options: Pick<
      ZoomableGroupProps,
      | "center"
      | "zoom"
      | "filterZoomEvent"
      | "onMoveStart"
      | "onMove"
      | "onMoveEnd"
    > & { scaleExtent: [number, number] },
  ): {
    mapRef: RefObject<SVGGElement | null>;
    position: { x: number; y: number; k: number };
  };
  export function useMapContext(): {
    width: number;
    height: number;
    projection: {
      (coordinates: [number, number]): [number, number] | null;
      invert(point: [number, number]): [number, number] | null;
    };
  };
}
