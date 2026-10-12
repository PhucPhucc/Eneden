"use client";

import "lenis/dist/lenis.css";

import { ReactLenis, useLenis } from "lenis/react";
import {
  motion,
  MotionConfig,
  useInView,
  useReducedMotion,
} from "motion/react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useMapRegions } from "@/lib/queries";
import { useLandingIntroStore } from "@/store/landingIntroStore";

import {
  LandingProgressProvider,
  useLandingProgress,
} from "./landing-progress";
import {
  useLiteEffects,
  useQualityTier,
  useWebGLSupport,
} from "./scene/device";
import type { MapPin } from "./scene/mekong-map";
import { ActionSection } from "./sections/action-section";
import { HeroSection } from "./sections/hero-section";
import { MapSection } from "./sections/map-section";
import { SpeciesSection } from "./sections/species-section";
import { ThreatsSection } from "./sections/threats-section";
import { VanishSection } from "./sections/vanish-section";

const LandingCanvas = dynamic(() => import("./scene/landing-canvas"), {
  ssr: false,
});

/** Sunset sky shown before the scene loads and when 3D is off. */
function Backdrop() {
  return (
    <div aria-hidden className="fixed inset-0 z-0">
      <div className="absolute inset-0 bg-gradient-to-b from-[#2a2148] via-[#b4566e] to-[#f3a45c]" />
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#1a1218] via-[#3a2430]/85 to-transparent" />
    </div>
  );
}

/** Keep smooth scrolling paused while the landing intro is on screen. */
function LenisIntroGate() {
  const lenis = useLenis();
  const introDone = useLandingIntroStore((state) => state.phase === "done");

  useEffect(() => {
    if (!lenis) return;
    if (introDone) lenis.start();
    else lenis.stop();
  }, [lenis, introDone]);

  return null;
}

/**
 * @param visible - Some of the story is on screen. Past it only the opaque
 *   footer shows, so the canvas stops rendering.
 */
function SceneLayer({ visible }: { visible: boolean }) {
  const progress = useLandingProgress();
  const tier = useQualityTier();
  const router = useRouter();
  const locale = useLocale();
  const { data: regions } = useMapRegions();
  const [ready, setReady] = useState(false);
  const markSceneReady = useLandingIntroStore((state) => state.markSceneReady);
  const setSceneProgress = useLandingIntroStore(
    (state) => state.setSceneProgress,
  );

  const pins = useMemo<MapPin[]>(
    () =>
      (regions ?? []).map((region) => ({
        slug: region.slug,
        name: locale === "en" ? region.nameEn : region.nameVi,
        lat: region.lat,
        lng: region.lng,
      })),
    [regions, locale],
  );

  const handleSelectPin = useCallback(
    () => router.push(`/${locale}/map`),
    [router, locale],
  );

  return (
    <motion.div
      aria-hidden
      className="fixed inset-0 z-0"
      initial={{ opacity: 0 }}
      animate={{ opacity: ready ? 1 : 0 }}
      transition={{ duration: 1.8, ease: "easeOut" }}
    >
      <LandingCanvas
        progress={progress}
        pins={pins}
        onSelectPin={handleSelectPin}
        tier={tier}
        // Keep rendering until the first frames are in, or the intro waits.
        active={visible || !ready}
        onReady={() => {
          setReady(true);
          markSceneReady();
        }}
        onProgress={setSceneProgress}
      />
    </motion.div>
  );
}

export function LandingExperience() {
  const prefersReducedMotion = useReducedMotion();
  const webgl = useWebGLSupport();
  const immersive = webgl === true && !prefersReducedMotion;
  const story = useRef<HTMLElement>(null);
  const storyVisible = useInView(story, { initial: true });
  const markSceneReady = useLandingIntroStore((state) => state.markSceneReady);
  const lite = useLiteEffects();

  // `.fx-lite` turns on the `lite:` variant for the whole page, nav included.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("fx-lite", lite);
    return () => root.classList.remove("fx-lite");
  }, [lite]);

  // Without the 3D scene there is nothing else to wait for.
  useEffect(() => {
    if (webgl !== null && !immersive) markSceneReady();
  }, [webgl, immersive, markSceneReady]);

  return (
    <LandingProgressProvider immersive={immersive}>
      <MotionConfig reducedMotion="user">
        {immersive ? (
          <>
            <ReactLenis root options={{ lerp: 0.09, anchors: true }} />
            <LenisIntroGate />
          </>
        ) : null}
        <Backdrop />
        {immersive ? <SceneLayer visible={storyVisible} /> : null}
        <main ref={story} className="relative z-10">
          <HeroSection />
          <VanishSection />
          <MapSection />
          <ThreatsSection />
          <SpeciesSection />
          <ActionSection />
        </main>
      </MotionConfig>
    </LandingProgressProvider>
  );
}
