"use client";

import { useSyncExternalStore } from "react";

import type { QualityTier } from "./landing-canvas";

let webglSupport: boolean | undefined;

function detectWebGL() {
  if (webglSupport === undefined) {
    try {
      const canvas = document.createElement("canvas");
      webglSupport = Boolean(canvas.getContext("webgl2"));
    } catch {
      webglSupport = false;
    }
  }
  return webglSupport;
}

function noopSubscribe() {
  return () => {};
}

/** `null` during SSR / first paint, then whether WebGL2 is available. */
export function useWebGLSupport() {
  return useSyncExternalStore<boolean | null>(
    noopSubscribe,
    detectWebGL,
    () => null,
  );
}

const SMALL_SCREEN = "(max-width: 767px)";

function subscribeToScreen(callback: () => void) {
  const media = window.matchMedia(SMALL_SCREEN);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function readTier(): QualityTier {
  const smallScreen = window.matchMedia(SMALL_SCREEN).matches;
  const fewCores = (navigator.hardwareConcurrency ?? 8) <= 4;
  return smallScreen || fewCores ? "low" : "high";
}

export function useQualityTier() {
  return useSyncExternalStore<QualityTier>(
    subscribeToScreen,
    readTier,
    () => "low",
  );
}
