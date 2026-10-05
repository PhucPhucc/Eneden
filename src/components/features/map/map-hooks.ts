"use client";

import {
  type MouseEvent,
  type PointerEvent,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

/** Measures the map container; width/height stay 1 until the first layout. */
export function useContainerSize() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(
    null,
  );

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const measure = () => {
      const { width, height } = element.getBoundingClientRect();
      if (width > 0 && height > 0) {
        setSize((currentSize) =>
          currentSize?.width === width && currentSize.height === height
            ? currentSize
            : { width, height },
        );
      }
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return {
    ref,
    hasMeasured: size !== null,
    width: size?.width ?? 1,
    height: size?.height ?? 1,
  };
}

/** A press that moves less than this (px) still counts as a tap on a province. */
const TAP_SLOP_PX = 8;
const TAP_MAX_DURATION_MS = 600;
/** Ignores the native click that may follow a tap we already handled. */
const TAP_DEDUPE_MS = 400;

/**
 * Province press handlers. d3-zoom swallows a click if the pointer moved
 * at all, so a short, nearly still press counts as a tap; the native click
 * that may follow is de-duplicated.
 */
export function useProvinceTap(onProvinceClick: (name: string) => void) {
  const tapStateRef = useRef<{
    press: { name: string; x: number; y: number; time: number } | null;
    lastTapTime: number;
  }>({ press: null, lastTapTime: -Infinity });
  return useMemo(
    () => ({
      down(name: string, event: PointerEvent<SVGPathElement>) {
        tapStateRef.current.press = {
          name,
          x: event.clientX,
          y: event.clientY,
          time: event.timeStamp,
        };
      },
      up(name: string, event: PointerEvent<SVGPathElement>) {
        const state = tapStateRef.current;
        const start = state.press;
        state.press = null;
        if (!start || start.name !== name) return;
        const distance = Math.hypot(
          event.clientX - start.x,
          event.clientY - start.y,
        );
        // A perfectly still press still gets a native click.
        if (distance === 0 || distance > TAP_SLOP_PX) return;
        if (event.timeStamp - start.time > TAP_MAX_DURATION_MS) return;
        state.lastTapTime = event.timeStamp;
        onProvinceClick(name);
      },
      click(name: string, event: MouseEvent<SVGPathElement>) {
        if (event.timeStamp - tapStateRef.current.lastTapTime < TAP_DEDUPE_MS)
          return;
        onProvinceClick(name);
      },
    }),
    [onProvinceClick],
  );
}
