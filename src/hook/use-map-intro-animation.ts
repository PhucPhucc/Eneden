"use client";

import { animate } from "motion/react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import {
  clampPosition,
  type MapPosition,
  type MapZoomConfig,
} from "@/data/map-zoom";

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (onStoreChange) => {
      const media = window.matchMedia("(prefers-reduced-motion: reduce)");
      media.addEventListener("change", onStoreChange);
      return () => media.removeEventListener("change", onStoreChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

function lerp(start: number, end: number, progress: number) {
  return start + (end - start) * progress;
}

function interpolatePosition(
  from: MapPosition,
  to: MapPosition,
  progress: number,
  zoomConfig: MapZoomConfig,
): MapPosition {
  return clampPosition(
    {
      coordinates: [
        lerp(from.coordinates[0], to.coordinates[0], progress),
        lerp(from.coordinates[1], to.coordinates[1], progress),
      ],
      zoom: lerp(from.zoom, to.zoom, progress),
    },
    zoomConfig,
  );
}

const INTRO_DURATION_SECONDS = 2.4;
const INTRO_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function useMapIntroAnimation(
  zoomConfig: MapZoomConfig,
  isLayoutReady: boolean,
) {
  const isClient = useIsClient();
  const prefersReducedMotion = usePrefersReducedMotion();
  const skipIntro = isClient && prefersReducedMotion;

  const [introComplete, setIntroComplete] = useState(false);
  const [userPosition, setUserPosition] = useState<MapPosition | null>(null);
  const [animatedPosition, setAnimatedPosition] = useState<MapPosition | null>(
    null,
  );
  const [frozenIntroConfig, setFrozenIntroConfig] =
    useState<MapZoomConfig | null>(null);
  const animationRef = useRef<ReturnType<typeof animate> | null>(null);
  const introStartedRef = useRef(false);

  const isIntroPlaying = !introComplete && !skipIntro;

  const mapZoomConfig =
    isIntroPlaying && frozenIntroConfig ? frozenIntroConfig : zoomConfig;

  useEffect(() => {
    if (!isClient || !isLayoutReady || introComplete || skipIntro) return;
    if (introStartedRef.current) return;

    introStartedRef.current = true;
    const config = zoomConfig;
    setFrozenIntroConfig(config);

    const from = config.fullViewPosition;
    const to = config.initialPosition;

    animationRef.current?.stop();
    animationRef.current = animate(0, 1, {
      duration: INTRO_DURATION_SECONDS,
      ease: INTRO_EASE,
      onUpdate: (progress) => {
        setAnimatedPosition(interpolatePosition(from, to, progress, config));
      },
      onComplete: () => {
        setAnimatedPosition(config.initialPosition);
        setIntroComplete(true);
        setFrozenIntroConfig(null);
      },
    });

    return () => {
      animationRef.current?.stop();
    };
    // Intro runs once; zoomConfig is captured when layout is first ready.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional
  }, [introComplete, isClient, isLayoutReady, skipIntro]);

  const position = useMemo(() => {
    const config = mapZoomConfig;

    if (introComplete || skipIntro) {
      return clampPosition(userPosition ?? config.initialPosition, config);
    }

    if (animatedPosition) {
      return animatedPosition;
    }

    return clampPosition(config.fullViewPosition, config);
  }, [animatedPosition, introComplete, mapZoomConfig, skipIntro, userPosition]);

  const setMapPosition = useCallback((nextPosition: MapPosition | null) => {
    animationRef.current?.stop();
    setAnimatedPosition(null);
    setIntroComplete(true);
    setFrozenIntroConfig(null);
    setUserPosition(nextPosition);
  }, []);

  return {
    position,
    isIntroPlaying,
    mapZoomConfig,
    setMapPosition,
  };
}

export function getSafeZoom(zoom: number, minZoom = 0.1) {
  if (!Number.isFinite(zoom) || zoom <= 0) {
    return minZoom;
  }

  return zoom;
}

export function getStrokeWidth(baseWidth: number, zoom: number) {
  return baseWidth / getSafeZoom(zoom);
}
