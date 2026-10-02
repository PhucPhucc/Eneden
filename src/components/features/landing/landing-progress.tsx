"use client";

import { useMotionValue, useMotionValueEvent, useScroll } from "motion/react";
import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  type LandingSection,
  SectionProgressStore,
} from "./scene/scene-progress";

type ScrollOffset = NonNullable<Parameters<typeof useScroll>[0]>["offset"];

/** 0 when the section pins to the top, 1 when its pinned range ends. */
export const PINNED_OFFSET: ScrollOffset = ["start start", "end end"];

const LandingProgressContext = createContext<SectionProgressStore | null>(null);
const ImmersiveContext = createContext(false);

/**
 * `immersive` is false when the 3D scene is off (reduced motion, no WebGL);
 * sections then hide hints that only make sense with the scene.
 */
export function LandingProgressProvider({
  immersive,
  children,
}: {
  immersive: boolean;
  children: ReactNode;
}) {
  const [progress] = useState(() => new SectionProgressStore());

  return (
    <LandingProgressContext.Provider value={progress}>
      <ImmersiveContext.Provider value={immersive}>
        {children}
      </ImmersiveContext.Provider>
    </LandingProgressContext.Provider>
  );
}

export function useImmersive() {
  return useContext(ImmersiveContext);
}

/** Shared per-frame progress, read by the WebGL scene. */
export function useLandingProgress() {
  const progress = useContext(LandingProgressContext);
  if (!progress) {
    throw new Error(
      "useLandingProgress must be used inside LandingProgressProvider",
    );
  }
  return progress;
}

/**
 * Tracks a section's scroll progress and publishes it to the scene.
 *
 * Returns a plain motion value mirroring `scrollYProgress`: transforms built
 * directly on `scrollYProgress` may be handed to the browser's native
 * ScrollTimeline, which mis-measures these sticky sections and drifts from
 * the progress the WebGL scene sees.
 */
export function useTrackSection(
  section: LandingSection,
  target: RefObject<HTMLElement | null>,
  offset: ScrollOffset = PINNED_OFFSET,
) {
  const progress = useLandingProgress();
  const { scrollYProgress } = useScroll({ target, offset });
  const mirrored = useMotionValue(0);

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    mirrored.set(value);
    progress.set(section, value);
  });

  useEffect(() => {
    mirrored.set(scrollYProgress.get());
    progress.set(section, scrollYProgress.get());
  }, [mirrored, progress, scrollYProgress, section]);

  return mirrored;
}
