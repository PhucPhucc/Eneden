"use client";

import { toPng } from "html-to-image";
import {
  ArrowLeftIcon,
  DownloadIcon,
  InfoIcon,
  MapPinIcon,
  RotateCcwIcon,
  SlidersIcon,
  SparklesIcon,
  Volume2Icon,
  VolumeXIcon,
  XIcon,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  type EcosystemChoice,
  type EcosystemHotspot,
  type EcosystemMood,
} from "@/data/ecosystem-playground";
import type { Locale } from "@/i18n/config";
import { useUserStore } from "@/store/userStore";
import type { MetricState } from "@/types/park-simulator";

import { EcosystemCertificate } from "./EcosystemCertificate";
import { EcosystemControls } from "./EcosystemControls";
import { EcosystemDashboard } from "./EcosystemDashboard";
import { EcosystemStage } from "./EcosystemStage";
import { StorySimulatorEngine } from "./StorySimulatorEngine";

interface EcosystemPlaygroundProps {
  locale: Locale;
}

// Calculations based on water depth (5cm to 50cm)
function calculateEcosystemMetrics(waterCm: number) {
  // Optimal range: 14cm to 24cm
  let biodiversityScore = 100;
  if (waterCm < 14) {
    biodiversityScore = Math.max(35, 100 - (14 - waterCm) * 6.5);
  } else if (waterCm > 24) {
    biodiversityScore = Math.max(30, 100 - (waterCm - 24) * 2.8);
  }

  // Tuber density (Eleocharis)
  let tuberDensity = 95;
  if (waterCm > 30) {
    tuberDensity = Math.max(10, 95 - (waterCm - 30) * 4.2);
  } else if (waterCm < 10) {
    tuberDensity = Math.max(40, 95 - (10 - waterCm) * 6);
  }

  // Crane population
  let craneCount = 0;
  if (waterCm >= 10 && waterCm <= 28) {
    craneCount = Math.round(14 + (24 - Math.abs(waterCm - 19)) * 0.4);
  } else if (waterCm < 10 && waterCm >= 5) {
    craneCount = Math.round(4 + waterCm * 0.8);
  } else if (waterCm > 28 && waterCm <= 38) {
    craneCount = Math.round(Math.max(0, 12 - (waterCm - 28) * 1.2));
  }

  // Fire risk
  let fireRisk = 15;
  if (waterCm < 12) {
    fireRisk = Math.min(95, Math.round(15 + (12 - waterCm) * 8.5));
  } else if (waterCm > 30) {
    fireRisk = 5;
  }

  // Mood determination
  let mood: EcosystemMood = "balanced";
  if (waterCm < 10 || waterCm > 32) {
    mood = "stressed";
  } else if (waterCm >= 10 && waterCm < 16) {
    mood = "recovering";
  }

  return {
    biodiversityScore: Math.round(biodiversityScore),
    tuberDensity: Math.round(tuberDensity),
    craneCount,
    fireRisk: Math.round(fireRisk),
    mood,
  };
}

const moodStyles: Record<
  EcosystemMood,
  {
    sky: string;
    waterBg: string;
    labelKey: "balancedMood" | "stressedMood" | "recoveringMood";
    badgeColor: string;
  }
> = {
  balanced: {
    sky: "from-sky-950 via-teal-900 to-emerald-950",
    waterBg: "from-cyan-400/80 to-blue-600/70",
    labelKey: "balancedMood",
    badgeColor: "border-emerald-400/40 bg-emerald-500/20 text-emerald-200",
  },
  stressed: {
    sky: "from-slate-950 via-indigo-950 to-amber-950",
    waterBg: "from-indigo-400/75 to-purple-800/75",
    labelKey: "stressedMood",
    badgeColor: "border-amber-400/40 bg-amber-500/20 text-amber-200",
  },
  recovering: {
    sky: "from-cyan-950 via-emerald-900 to-lime-950",
    waterBg: "from-teal-300/80 to-emerald-600/70",
    labelKey: "recoveringMood",
    badgeColor: "border-lime-400/40 bg-lime-500/20 text-lime-200",
  },
};

export function EcosystemPlayground({ locale }: EcosystemPlaygroundProps) {
  const t = useTranslations("park.playground");
  const isVietnamese = locale === "vi";
  const shouldReduce = useReducedMotion();

  // State
  const [waterLevelCm, setWaterLevelCm] = useState<number>(25);
  const [mode, setMode] = useState<"story" | "preset" | "sandbox">("story");
  const [simulatorMetrics, setSimulatorMetrics] = useState<MetricState | null>(
    null,
  );

  const [selectedChoice, setSelectedChoice] = useState<EcosystemChoice | null>(
    null,
  );
  const [soundOn, setSoundOn] = useState(false);
  const [activeHotspot, setActiveHotspot] = useState<EcosystemHotspot | null>(
    null,
  );
  const [isExporting, setIsExporting] = useState(false);

  const certCardRef = useRef<HTMLDivElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const noiseNodeRef = useRef<AudioNode | null>(null);

  const completeEcosystemPlayground = useUserStore(
    (state) => state.completeEcosystemPlayground,
  );
  const hasStamp = useUserStore((state) => state.hasStamp);

  const calculatedMetrics = calculateEcosystemMetrics(waterLevelCm);
  const activeMetrics =
    mode === "story" && simulatorMetrics
      ? {
          biodiversityScore: simulatorMetrics.biodiversityScore,
          tuberDensity: simulatorMetrics.tuberDensity,
          craneCount: simulatorMetrics.craneCount,
          fireRisk: simulatorMetrics.fireRisk,
          mood:
            simulatorMetrics.fireRisk > 40
              ? ("stressed" as const)
              : simulatorMetrics.tuberDensity > 50
                ? ("balanced" as const)
                : ("recovering" as const),
        }
      : calculatedMetrics;

  const moodCopy = moodStyles[activeMetrics.mood];

  // Web Audio Synthesizer for Ambient Soundscape
  const toggleSound = useCallback(() => {
    if (soundOn) {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      setSoundOn(false);
    } else {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;

        // Pink noise generator for gentle water ripples & breeze
        const bufferSize = ctx.sampleRate * 2;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        let b0 = 0,
          b1 = 0,
          b2 = 0,
          b3 = 0,
          b4 = 0,
          b5 = 0,
          b6 = 0;

        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.969 * b2 + white * 0.153852;
          b3 = 0.8665 * b3 + white * 0.3104856;
          b4 = 0.55 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.016898;
          output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
          output[i] *= 0.02; // Keep volume soft
          b6 = white * 0.115926;
        }

        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(380, ctx.currentTime);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.18, ctx.currentTime);

        whiteNoise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        whiteNoise.start();

        noiseNodeRef.current = whiteNoise;
        setSoundOn(true);
      } catch (err) {
        console.warn("Web Audio API not supported or blocked", err);
      }
    }
  }, [soundOn]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  // Handle choice preset selection
  function handleSelectPreset(choice: EcosystemChoice) {
    setSelectedChoice(choice);
    setWaterLevelCm(choice.targetWaterLevelCm);
    completeEcosystemPlayground();
  }

  // Handle manual slider change
  function handleSliderChange(val: number) {
    setWaterLevelCm(val);
    setSelectedChoice(null);
    completeEcosystemPlayground();
  }

  // Handle Certificate Image Download
  async function handleDownloadCertificate() {
    if (!certCardRef.current) return;
    try {
      setIsExporting(true);
      const dataUrl = await toPng(certCardRef.current, {
        cacheBust: true,
        quality: 0.95,
        pixelRatio: 2,
      });
      const link = document.createElement("a");
      link.download = `eneden-tram-chim-eco-manager-${waterLevelCm}cm.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Export certificate error", err);
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#071b1b] text-white">
      <section className="relative isolate min-h-screen">
        {/* Sky Dynamic Background */}
        <motion.div
          className={`absolute inset-0 -z-20 bg-gradient-to-br ${moodCopy.sky} transition-colors duration-1000`}
          animate={shouldReduce ? undefined : { scale: [1, 1.03, 1] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Ambient Radial Lights */}
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_25%_18%,rgba(173,255,208,0.22),transparent_38%),radial-gradient(circle_at_80%_65%,rgba(68,207,210,0.18),transparent_42%)]" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-[38%] bg-gradient-to-t from-[#071b1b] to-transparent" />

        <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-4 pb-12 pt-5 sm:px-8 lg:px-12">
          {/* Header Navigation */}
          <nav className="flex flex-wrap items-center justify-between gap-4">
            <Link
              href={`/${locale}/park/tram-chim`}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/20 px-3.5 py-2 text-xs font-medium text-white/80 backdrop-blur-md transition-all hover:bg-white/15 hover:text-white"
            >
              <ArrowLeftIcon className="size-3.5" />
              {t("backToPark")}
            </Link>

            <div className="flex items-center gap-3">
              {/* Sound Toggle */}
              <button
                type="button"
                onClick={toggleSound}
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium backdrop-blur-md transition-all ${
                  soundOn
                    ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                    : "border-white/15 bg-black/20 text-white/70 hover:bg-white/10"
                }`}
                aria-label={t(soundOn ? "soundOn" : "soundOff")}
              >
                {soundOn ? (
                  <Volume2Icon className="size-3.5 animate-pulse text-emerald-300" />
                ) : (
                  <VolumeXIcon className="size-3.5" />
                )}
                {t(soundOn ? "soundOn" : "soundOff")}
              </button>
            </div>
          </nav>

          {/* Hero Header & Mode Selector */}
          <div className="mt-6 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-emerald-300/90">
                <MapPinIcon className="size-3.5" />
                {t("subtitle")}
              </p>
              <h1 className="font-display text-3xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
                {t("mainTitle")}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
                {t("mainDesc")}
              </p>
            </div>

            {/* Mode Switcher */}
            <div className="inline-flex shrink-0 flex-wrap items-center rounded-2xl border border-white/15 bg-black/30 p-1 backdrop-blur-md">
              <button
                type="button"
                onClick={() => setMode("story")}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                  mode === "story"
                    ? "bg-emerald-400 text-emerald-950 shadow-md"
                    : "text-white/70 hover:text-white"
                }`}
              >
                <SparklesIcon className="size-3.5" />
                {isVietnamese ? "Giả Lập Quản Lý" : "Director Simulator"}
              </button>
              <button
                type="button"
                onClick={() => setMode("preset")}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                  mode === "preset"
                    ? "bg-emerald-400 text-emerald-950 shadow-md"
                    : "text-white/70 hover:text-white"
                }`}
              >
                <SparklesIcon className="size-3.5" />
                {t("presets")}
              </button>
              <button
                type="button"
                onClick={() => setMode("sandbox")}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                  mode === "sandbox"
                    ? "bg-emerald-400 text-emerald-950 shadow-md"
                    : "text-white/70 hover:text-white"
                }`}
              >
                <SlidersIcon className="size-3.5" />
                {t("sandbox")}
              </button>
            </div>
          </div>

          {/* Main Playground Workspace */}
          <div className="grid flex-1 items-start gap-8 py-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
            {/* Left: Stage Visualizer & Gauges */}
            <div className="flex flex-col">
              <EcosystemStage
                waterLevelCm={waterLevelCm}
                metrics={activeMetrics}
                moodCopy={{
                  ...moodCopy,
                  label: t(moodCopy.labelKey),
                }}
                setActiveHotspot={setActiveHotspot}
                shouldReduce={!!shouldReduce}
              />
              <EcosystemDashboard metrics={activeMetrics} />
            </div>

            {/* Right: Controls & Certificate Actions */}
            <div className="flex flex-col gap-6">
              {mode === "story" ? (
                <StorySimulatorEngine
                  locale={locale}
                  onSelectWaterLevel={setWaterLevelCm}
                  onMetricsChange={setSimulatorMetrics}
                  onDownloadCertificate={handleDownloadCertificate}
                  isExporting={isExporting}
                />
              ) : (
                <>
                  <EcosystemControls
                    locale={locale}
                    mode={mode}
                    selectedChoice={selectedChoice}
                    waterLevelCm={waterLevelCm}
                    handleSelectPreset={handleSelectPreset}
                    handleSliderChange={handleSliderChange}
                  />

                  <div className="flex flex-col gap-4 rounded-3xl border border-white/15 bg-black/30 p-6 backdrop-blur-xl">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="text-xs font-medium uppercase tracking-wider text-emerald-300/80">
                          {t("ecoAchievement")}
                        </span>
                        <h3 className="font-display text-lg font-bold text-white">
                          {hasStamp("ecosystem_tram_chim")
                            ? t("stampUnlocked")
                            : t("playgroundCompleted")}
                        </h3>
                      </div>
                      <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-400/20 px-3 py-1 text-xs font-semibold text-emerald-200">
                        <SparklesIcon className="size-3.5" />
                        {t("ecoStamp")}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setWaterLevelCm(20);
                          setSelectedChoice(null);
                        }}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white transition-all hover:bg-white/15"
                      >
                        <RotateCcwIcon className="size-3.5" />
                        {t("reset20cm")}
                      </button>

                      <button
                        type="button"
                        onClick={handleDownloadCertificate}
                        disabled={isExporting}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-400 px-4 py-2.5 text-xs font-bold text-emerald-950 transition-all hover:bg-emerald-300 disabled:opacity-50"
                      >
                        <DownloadIcon className="size-3.5" />
                        {isExporting ? t("generating") : t("downloadEcoCard")}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Hotspot Modal Dialog */}
      <AnimatePresence>
        {activeHotspot ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md rounded-3xl border border-white/20 bg-[#071b1b] p-6 shadow-2xl text-white"
            >
              <button
                type="button"
                onClick={() => setActiveHotspot(null)}
                className="absolute right-4 top-4 rounded-full border border-white/15 bg-white/10 p-1.5 text-white/70 hover:bg-white/20 hover:text-white"
              >
                <XIcon className="size-4" />
              </button>

              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-200">
                <InfoIcon className="size-3.5" />
                {t("ecoFact")}
              </div>

              <h3 className="font-display text-xl font-bold text-white">
                {isVietnamese ? activeHotspot.titleVi : activeHotspot.titleEn}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-white/80">
                {isVietnamese ? activeHotspot.descVi : activeHotspot.descEn}
              </p>

              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveHotspot(null)}
                  className="rounded-xl bg-emerald-400 px-5 py-2 text-xs font-bold text-emerald-950 hover:bg-emerald-300"
                >
                  {t("gotIt")}
                </button>
              </div>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>

      {/* Certificate Off-screen DOM Card */}
      <EcosystemCertificate
        waterLevelCm={waterLevelCm}
        metrics={activeMetrics}
        certCardRef={certCardRef}
      />
    </main>
  );
}
