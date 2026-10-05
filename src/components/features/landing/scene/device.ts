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

/**
 * Phones and tablets get the low tier whatever their size: a landscape phone
 * is wider than 768px, and many 8-core Androids still have a weak GPU.
 */
const LOW_TIER_QUERY = "(max-width: 767px), (pointer: coarse)";

function subscribeToScreen(callback: () => void) {
  const media = window.matchMedia(LOW_TIER_QUERY);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function readTier(): QualityTier {
  const lowTierScreen = window.matchMedia(LOW_TIER_QUERY).matches;
  const fewCores = (navigator.hardwareConcurrency ?? 8) <= 4;
  return lowTierScreen || fewCores ? "low" : "high";
}

export function useQualityTier() {
  return useSyncExternalStore<QualityTier>(
    subscribeToScreen,
    readTier,
    () => "low",
  );
}
