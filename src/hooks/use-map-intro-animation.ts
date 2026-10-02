"use client";

import { animate } from "motion/react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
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

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

function useIsClient() {
  return useSyncExternalStore(
    emptySubscribe,
    getClientSnapshot,
    getServerSnapshot,
  );
}

const subscribeReducedMotion = (onStoreChange: () => void) => {
  if (typeof window === "undefined") return () => {};
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
};

const getSnapshotReducedMotion = () => {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getSnapshotReducedMotion,
    getServerSnapshot,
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

function arePositionsEqual(
  left: MapPosition | null,
  right: MapPosition | null,
) {
  if (!left || !right) return left === right;

  const tolerance = 0.0001;
  return (
    Math.abs(left.coordinates[0] - right.coordinates[0]) < tolerance &&
    Math.abs(left.coordinates[1] - right.coordinates[1]) < tolerance &&
    Math.abs(left.zoom - right.zoom) < tolerance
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
  const rafIdRef = useRef<number | null>(null);
  const introStartedRef = useRef(false);
  const positionRef = useRef<MapPosition | null>(null);

  const [isProgrammaticAnimating, setIsProgrammaticAnimating] = useState(false);
  const isProgrammaticAnimatingRef = useRef(false);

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

    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
    }
    animationRef.current?.stop();

    animationRef.current = animate(0, 1, {
      duration: INTRO_DURATION_SECONDS,
      ease: INTRO_EASE,
      onUpdate: (progress) => {
        if (rafIdRef.current !== null) {
          cancelAnimationFrame(rafIdRef.current);
        }
        rafIdRef.current = requestAnimationFrame(() => {
          setAnimatedPosition(interpolatePosition(from, to, progress, config));
        });
      },
      onComplete: () => {
        if (rafIdRef.current !== null) {
          cancelAnimationFrame(rafIdRef.current);
        }
        rafIdRef.current = requestAnimationFrame(() => {
          setAnimatedPosition(config.initialPosition);
          setIntroComplete(true);
          setFrozenIntroConfig(null);
        });
      },
    });

    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
      animationRef.current?.stop();
    };
    // Intro runs once; zoomConfig is captured when layout is first ready.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional
  }, [introComplete, isClient, isLayoutReady, skipIntro]);

  const position = useMemo(() => {
    const config = mapZoomConfig;

    if (animatedPosition) {
      return animatedPosition;
    }

    if (introComplete || skipIntro) {
      return clampPosition(userPosition ?? config.initialPosition, config);
    }

    return clampPosition(config.fullViewPosition, config);
  }, [animatedPosition, introComplete, mapZoomConfig, skipIntro, userPosition]);

  useLayoutEffect(() => {
    positionRef.current = position;
  }, [position]);

  /** Halts any intro or fly-to animation, leaving the map where it is. */
  const stopAnimation = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
    }
    animationRef.current?.stop();
    isProgrammaticAnimatingRef.current = false;
    setIsProgrammaticAnimating(false);
    setIntroComplete(true);
    setFrozenIntroConfig(null);
  }, []);

  const setMapPosition = useCallback(
    (nextPosition: MapPosition | null) => {
      if (arePositionsEqual(positionRef.current, nextPosition)) return;

      // User input always wins over a running animation.
      stopAnimation();
      setAnimatedPosition(null);
      setUserPosition((currentPosition) =>
        arePositionsEqual(currentPosition, nextPosition)
          ? currentPosition
          : nextPosition,
      );
    },
    [stopAnimation],
  );

  const animateToPosition = useCallback(
    (targetPosition: MapPosition | null, duration = 0.9) => {
      const config = mapZoomConfig;
      const target = targetPosition
        ? clampPosition(targetPosition, config)
        : config.initialPosition;
      const startPos = position;

      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
      animationRef.current?.stop();
      isProgrammaticAnimatingRef.current = true;
      setIsProgrammaticAnimating(true);
      setIntroComplete(true);
      setFrozenIntroConfig(null);

      if (skipIntro || prefersReducedMotion) {
        isProgrammaticAnimatingRef.current = false;
        setIsProgrammaticAnimating(false);
        setUserPosition(target);
        setAnimatedPosition(null);
        return;
      }

      animationRef.current = animate(0, 1, {
        duration,
        ease: INTRO_EASE,
        onUpdate: (progress) => {
          if (rafIdRef.current !== null) {
            cancelAnimationFrame(rafIdRef.current);
          }
          rafIdRef.current = requestAnimationFrame(() => {
            setAnimatedPosition(
              interpolatePosition(startPos, target, progress, config),
            );
          });
        },
        onComplete: () => {
          if (rafIdRef.current !== null) {
            cancelAnimationFrame(rafIdRef.current);
          }
          rafIdRef.current = requestAnimationFrame(() => {
            isProgrammaticAnimatingRef.current = false;
            setIsProgrammaticAnimating(false);
            setUserPosition(target);
            setAnimatedPosition(null);
          });
        },
      });
    },
    [mapZoomConfig, position, prefersReducedMotion, skipIntro],
  );

  return {
    position,
    isIntroPlaying,
    isProgrammaticAnimating,
    mapZoomConfig,
    setMapPosition,
    animateToPosition,
    stopAnimation,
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
