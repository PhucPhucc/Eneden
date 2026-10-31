"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  type ArFallback,
  describeArFallback,
  isAndroidInAppBrowser,
} from "@/lib/ar-launch";
import type {
  ModelViewerArStatus,
  ModelViewerElement,
} from "@/types/model-viewer";

/** How long to wait for model-viewer to report that AR failed to open. */
const AR_STATUS_WINDOW_MS = 15_000;

interface UseArLaunchOptions {
  modelUrl: string | undefined;
  /** Species name, shown as the Scene Viewer title. */
  title: string;
}

/**
 * Opens the page's `<model-viewer>` in AR, or explains what to do instead.
 *
 * `launch` must run inside the click handler: Scene Viewer and Quick Look
 * need the user gesture. When model-viewer has no AR mode for this browser
 * (Firefox Android, in-app browsers, iOS outside Safari, desktop) or reports
 * `ar-status: failed`, `fallback` describes the alternatives to show.
 */
export function useArLaunch({ modelUrl, title }: UseArLaunchOptions) {
  const [fallback, setFallback] = useState<ArFallback | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);

  const showFallback = useCallback(() => {
    if (!modelUrl) return;
    setFallback(
      describeArFallback({
        userAgent: navigator.userAgent,
        maxTouchPoints: navigator.maxTouchPoints,
        modelUrl,
        pageUrl: window.location.href,
        title,
      }),
    );
  }, [modelUrl, title]);

  const launch = useCallback(() => {
    if (!modelUrl) return;
    cleanupRef.current?.();

    const viewer = document.querySelector<ModelViewerElement>("model-viewer");
    // In-app browsers rarely hand `intent://` links on, so skip straight to
    // the App Link even when model-viewer believes Scene Viewer is available.
    if (
      !viewer ||
      !viewer.canActivateAR ||
      typeof viewer.activateAR !== "function" ||
      isAndroidInAppBrowser(navigator.userAgent)
    ) {
      showFallback();
      return;
    }

    const cleanup = () => {
      viewer.removeEventListener("ar-status", onStatus);
      window.clearTimeout(timer);
      cleanupRef.current = null;
    };
    const onStatus = (event: Event) => {
      const status = (event as CustomEvent<{ status?: ModelViewerArStatus }>)
        .detail?.status;
      if (status === "failed") {
        cleanup();
        showFallback();
      } else if (status === "session-started" || status === "object-placed") {
        cleanup();
      }
    };
    viewer.addEventListener("ar-status", onStatus);
    const timer = window.setTimeout(cleanup, AR_STATUS_WINDOW_MS);
    cleanupRef.current = cleanup;

    setFallback(null);
    void viewer.activateAR().catch(() => {
      cleanup();
      showFallback();
    });
  }, [modelUrl, showFallback]);

  useEffect(() => () => cleanupRef.current?.(), []);

  const dismissFallback = useCallback(() => setFallback(null), []);

  return { launch, fallback, dismissFallback };
}
