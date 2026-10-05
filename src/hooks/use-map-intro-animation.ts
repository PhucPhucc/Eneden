"use client";

import { animate } from "motion/react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  clampPosition,
  type MapPosition,
  type MapZoomConfig,
} from "@/data/map-zoom";
import {
  REDUCED_MOTION_QUERY,
  useIsClient,
  useMediaQuery,
} from "@/hooks/use-media-query";
import { lerp } from "@/lib/math";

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
  const prefersReducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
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

  const isIntroPlaying = !introComplete && !skipIntro;

  const mapZoomConfig =
    isIntroPlaying && frozenIntroConfig ? frozenIntroConfig : zoomConfig;

  const cancelPending = useCallback(() => {
    if (rafIdRef.current !== null) cancelAnimationFrame(rafIdRef.current);
    animationRef.current?.stop();
  }, []);

  /** Tweens the map between positions, committing each step (and `onDone`) on the next frame. */
  const runTween = useCallback(
    (
      from: MapPosition,
      to: MapPosition,
      config: MapZoomConfig,
      duration: number,
      onDone: () => void,
    ) => {
      cancelPending();
      const nextFrame = (callback: () => void) => {
        if (rafIdRef.current !== null) cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = requestAnimationFrame(callback);
      };
      animationRef.current = animate(0, 1, {
        duration,
        ease: INTRO_EASE,
        onUpdate: (progress) =>
          nextFrame(() =>
            setAnimatedPosition(
              interpolatePosition(from, to, progress, config),
            ),
          ),
        onComplete: () => nextFrame(onDone),
      });
    },
    [cancelPending],
  );

  useEffect(() => {
    if (!isClient || !isLayoutReady || introComplete || skipIntro) return;
    if (introStartedRef.current) return;

    introStartedRef.current = true;
    const config = zoomConfig;
    setFrozenIntroConfig(config);

    runTween(
      config.fullViewPosition,
      config.initialPosition,
      config,
      INTRO_DURATION_SECONDS,
      () => {
        setAnimatedPosition(config.initialPosition);
        setIntroComplete(true);
        setFrozenIntroConfig(null);
      },
    );

    return cancelPending;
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
    cancelPending();
    setIsProgrammaticAnimating(false);
    setIntroComplete(true);
    setFrozenIntroConfig(null);
  }, [cancelPending]);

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

      cancelPending();
      setIsProgrammaticAnimating(true);
      setIntroComplete(true);
      setFrozenIntroConfig(null);

      if (skipIntro || prefersReducedMotion) {
        setIsProgrammaticAnimating(false);
        setUserPosition(target);
        setAnimatedPosition(null);
        return;
      }

      runTween(startPos, target, config, duration, () => {
        setIsProgrammaticAnimating(false);
        setUserPosition(target);
        setAnimatedPosition(null);
      });
    },
    [
      cancelPending,
      mapZoomConfig,
      position,
      prefersReducedMotion,
      runTween,
      skipIntro,
    ],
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
