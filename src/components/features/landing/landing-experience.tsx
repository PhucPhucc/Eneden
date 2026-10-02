"use client";

import "lenis/dist/lenis.css";

import { ReactLenis, useLenis } from "lenis/react";
import { motion, MotionConfig, useReducedMotion } from "motion/react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  type AtmosphereParams,
  type TimeOfDay,
  TIMES_OF_DAY,
  type WeatherKind,
} from "@/lib/atmosphere";
import { useMapRegions } from "@/lib/queries";
import { cn } from "@/lib/utils";
import { useLandingIntroStore } from "@/store/landingIntroStore";

import { AtmosphereControl } from "./atmosphere/atmosphere-control";
import { useAtmosphere } from "./atmosphere/use-atmosphere";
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

const SKY_GRADIENTS: Record<TimeOfDay, string> = {
  dawn: "from-[#2b2d5c] via-[#c47a8e] to-[#f4c08c]",
  day: "from-[#2f5f9e] via-[#7fa8d1] to-[#d6e2e6]",
  sunset: "from-[#2a2148] via-[#b4566e] to-[#f3a45c]",
  night: "from-[#03050c] via-[#0b1228] to-[#1b2442]",
};

const WEATHER_VEILS: Record<WeatherKind, string> = {
  clear: "opacity-0",
  cloudy: "bg-slate-500/30",
  rain: "bg-slate-800/55",
  storm: "bg-slate-950/65",
  fog: "bg-slate-300/35",
};

/**
 * Sky gradient shown before the scene loads and when 3D is off, matching
 * the current time of day and weather.
 */
function Backdrop({
  timeOfDay,
  weather,
}: {
  timeOfDay: TimeOfDay;
  weather: WeatherKind;
}) {
  return (
    <div aria-hidden className="fixed inset-0 z-0">
      {TIMES_OF_DAY.map((time) => (
        <div
          key={time}
          className={cn(
            "absolute inset-0 bg-gradient-to-b transition-opacity duration-1000",
            SKY_GRADIENTS[time],
            time === timeOfDay ? "opacity-100" : "opacity-0",
          )}
        />
      ))}
      <div
        className={cn(
          "absolute inset-0 transition-colors duration-1000",
          WEATHER_VEILS[weather],
        )}
      />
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

function SceneLayer({ atmosphere }: { atmosphere: AtmosphereParams }) {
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
        atmosphere={atmosphere}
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
  const markSceneReady = useLandingIntroStore((state) => state.markSceneReady);
  const atmosphere = useAtmosphere();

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
        <Backdrop
          timeOfDay={atmosphere.timeOfDay}
          weather={atmosphere.weather}
        />
        {immersive ? <SceneLayer atmosphere={atmosphere.params} /> : null}
        {/* Bright daytime skies need a scrim behind the light page text. */}
        <div
          aria-hidden
          className={cn(
            "pointer-events-none fixed inset-0 z-0 bg-gradient-to-r from-[#05070d]/55 via-[#05070d]/20 to-transparent transition-opacity duration-1000",
            atmosphere.timeOfDay === "day" ? "opacity-100" : "opacity-0",
          )}
        />
        <main className="relative z-10">
          <HeroSection />
          <VanishSection />
          <MapSection />
          <ThreatsSection />
          <SpeciesSection />
          <ActionSection />
        </main>
        <AtmosphereControl atmosphere={atmosphere} />
      </MotionConfig>
    </LandingProgressProvider>
  );
}
