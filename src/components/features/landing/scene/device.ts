"use client";

import { useSyncExternalStore } from "react";

import { COARSE_POINTER_QUERY, useMediaQuery } from "@/hooks/use-media-query";
import { useLandingIntroStore } from "@/store/landingIntroStore";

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

/**
 * Safari, desktop or mobile. Chromium, Firefox and Edge on iOS also say
 * "Safari" but add their own token. Every iOS browser runs WebKit anyway;
 * those already take the touch path.
 */
export function isSafari(userAgent: string) {
  return (
    /safari/i.test(userAgent) &&
    !/chrome|chromium|crios|fxios|edgios|edg\/|opr\/|android/i.test(userAgent)
  );
}

/** `false` during SSR / first paint, then whether this is Safari. */
export function useIsSafari() {
  return useSyncExternalStore(
    noopSubscribe,
    () => isSafari(navigator.userAgent),
    () => false,
  );
}

/**
 * Whether the page should drop its glass blur and blurred text motion over
 * the live scene: touch devices, Safari (WebKit re-blurs a changing canvas
 * slowly), or a device whose scene has already had to step down.
 */
export function useLiteEffects() {
  const coarse = useMediaQuery(COARSE_POINTER_QUERY);
  const safari = useIsSafari();
  const degraded = useLandingIntroStore((state) => state.sceneDegraded);
  return coarse || safari || degraded;
}
