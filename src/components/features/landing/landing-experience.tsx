"use client";

import "lenis/dist/lenis.css";

import { ReactLenis } from "lenis/react";
import { motion, MotionConfig, useReducedMotion } from "motion/react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { useCallback, useMemo, useState } from "react";

import { useMapRegions } from "@/lib/queries";

import {
  LandingProgressProvider,
  useLandingProgress,
} from "./landing-progress";
import { useQualityTier, useWebGLSupport } from "./scene/device";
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

/** Sunset gradient shown before the scene loads and when 3D is off. */
function Backdrop() {
  return (
    <div
      aria-hidden
      className="fixed inset-0 z-0 bg-gradient-to-b from-[#0b0d1f] via-[#5a2f4a] to-[#e48a52]"
    >
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#081014] via-[#0d1a1f]/90 to-transparent" />
    </div>
  );
}

function SceneLayer() {
  const progress = useLandingProgress();
  const tier = useQualityTier();
  const router = useRouter();
  const locale = useLocale();
  const { data: regions } = useMapRegions();
  const [ready, setReady] = useState(false);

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
        onReady={() => setReady(true)}
      />
    </motion.div>
  );
}

export function LandingExperience() {
  const prefersReducedMotion = useReducedMotion();
  const webgl = useWebGLSupport();
  const immersive = webgl === true && !prefersReducedMotion;

  return (
    <LandingProgressProvider immersive={immersive}>
      <MotionConfig reducedMotion="user">
        {immersive ? (
          <ReactLenis root options={{ lerp: 0.09, anchors: true }} />
        ) : null}
        <Backdrop />
        {immersive ? <SceneLayer /> : null}
        <main className="relative z-10">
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
