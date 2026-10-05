"use client";

import { type RefObject, useEffect, useState } from "react";

import { useLandingIntroStore } from "@/store/landingIntroStore";

const MIN_LOADING_MS = 2400;
const MAX_LOADING_MS = 15000;
const SCROLL_KEYS = new Set([
  " ",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "PageUp",
  "PageDown",
  "Home",
  "End",
  "Tab",
]);

/**
 * Fonts, window load, a minimum show time, a hard timeout and a slow creep
 * that keeps the progress moving between real signals.
 */
export function useLoadSignals() {
  const [fontsReady, setFontsReady] = useState(false);
  const [windowLoaded, setWindowLoaded] = useState(false);
  const [minElapsed, setMinElapsed] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [creep, setCreep] = useState(0);

  // Track fonts and the window load event; never block longer than
  // MAX_LOADING_MS in case the scene stalls.
  useEffect(() => {
    if (useLandingIntroStore.getState().phase !== "loading") return;

    let cancelled = false;
    void document.fonts.ready.then(() => {
      if (!cancelled) setFontsReady(true);
    });
    const onLoad = () => setWindowLoaded(true);
    if (document.readyState === "complete") {
      queueMicrotask(onLoad);
    } else {
      window.addEventListener("load", onLoad, { once: true });
    }
    const minTimer = window.setTimeout(
      () => setMinElapsed(true),
      MIN_LOADING_MS,
    );
    const maxTimer = window.setTimeout(() => setTimedOut(true), MAX_LOADING_MS);
    const creepTimer = window.setInterval(
      () => setCreep((value) => Math.min(value + 0.008, 0.95)),
      250,
    );

    return () => {
      cancelled = true;
      window.removeEventListener("load", onLoad);
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
      window.clearInterval(creepTimer);
    };
  }, []);

  return { fontsReady, windowLoaded, minElapsed, timedOut, creep };
}

/** While `active`, blocks scrolling and makes everything outside `overlay` inert. */
export function useLockPage(
  active: boolean,
  overlayRef: RefObject<HTMLElement | null>,
) {
  // Hold the page still until the intro finishes: no scrolling by wheel,
  // touch or keys, and nothing behind the overlay can take focus or clicks.
  useEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    root.classList.add("overflow-hidden");

    const inerted: Element[] = [];
    for (
      let node: Element | null = overlayRef.current;
      node && node !== document.body;
      node = node.parentElement
    ) {
      for (const sibling of node.parentElement?.children ?? []) {
        if (sibling === node || sibling.hasAttribute("inert")) continue;
        sibling.setAttribute("inert", "");
        inerted.push(sibling);
      }
    }
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    const block = (event: Event) => event.preventDefault();
    const blockKeys = (event: KeyboardEvent) => {
      if (SCROLL_KEYS.has(event.key)) event.preventDefault();
    };
    const options = { passive: false, capture: true };
    window.addEventListener("wheel", block, options);
    window.addEventListener("touchmove", block, options);
    window.addEventListener("keydown", blockKeys, options);

    return () => {
      root.classList.remove("overflow-hidden");
      for (const element of inerted) element.removeAttribute("inert");
      window.removeEventListener("wheel", block, options);
      window.removeEventListener("touchmove", block, options);
      window.removeEventListener("keydown", blockKeys, options);
    };
  }, [active, overlayRef]);
}
