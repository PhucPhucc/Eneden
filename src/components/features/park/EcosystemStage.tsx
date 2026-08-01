"use client";

import { BirdIcon, DropletsIcon, FlameIcon, LeafIcon } from "lucide-react";
import { motion } from "motion/react";
import { AnimatePresence } from "motion/react";
import { useTranslations } from "next-intl";

import {
  ECOSYSTEM_HOTSPOTS,
  type EcosystemHotspot,
  type EcosystemMood,
} from "@/data/ecosystem-playground";

interface EcosystemStageProps {
  waterLevelCm: number;
  metrics: {
    biodiversityScore: number;
    tuberDensity: number;
    craneCount: number;
    fireRisk: number;
    mood: EcosystemMood;
  };
  moodCopy: {
    sky: string;
    waterBg: string;
    label: string;
    badgeColor: string;
  };
  setActiveHotspot: (h: EcosystemHotspot | null) => void;
  shouldReduce: boolean;
}

export function EcosystemStage({
  waterLevelCm,
  metrics,
  moodCopy,
  setActiveHotspot,
  shouldReduce,
}: EcosystemStageProps) {
  const t = useTranslations("park.playground");

  return (
    <div className="relative mx-auto flex w-full flex-col">
      <div className="relative aspect-[16/11] w-full overflow-hidden rounded-[2.5rem] border border-white/20 bg-gradient-to-b from-white/10 via-white/5 to-black/40 shadow-2xl shadow-cyan-950/50 backdrop-blur-md">
        {/* Sky Light & Sunbeam Overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_10%,rgba(255,255,255,0.25),transparent_40%)]" />

        {/* Sun Element */}
        <motion.div
          className="absolute left-[10%] top-[12%] size-16 rounded-full bg-amber-200/90 blur-md sm:size-24"
          animate={{ scale: [1, 1.06, 1], opacity: [0.8, 0.95, 0.8] }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        {/* Cross-Section Mud / Peat Soil Bed (Bãi đất mùn & than bùn) */}
        <div className="absolute inset-x-0 bottom-0 z-10 h-[14%] border-t border-amber-900/50 bg-gradient-to-t from-[#140b06] via-[#24150b] to-[#362112]">
          <div className="flex h-full items-center justify-around px-4 opacity-40">
            <span className="h-1 w-12 rounded-full bg-amber-700/60" />
            <span className="h-1 w-16 rounded-full bg-amber-800/60" />
            <span className="h-1 w-20 rounded-full bg-amber-700/60" />
          </div>
        </div>

        {/* Full-width Dynamic Wetland Water Layer (Khối nước ngập ĐBSCL) */}
        <motion.div
          className={`absolute inset-x-0 z-0 bg-gradient-to-b ${moodCopy.waterBg} transition-all duration-1000`}
          style={{
            bottom: "14%",
            height: `${Math.min(65, Math.max(8, (waterLevelCm / 50) * 55))}%`,
            opacity: 0.85,
          }}
        >
          {/* Top Wave Surface Line */}
          <svg
            className="absolute -top-3 left-0 w-full h-4 text-cyan-300/40"
            viewBox="0 0 400 20"
            preserveAspectRatio="none"
          >
            <motion.path
              d="M 0,10 Q 100,0 200,10 T 400,10 L 400,20 L 0,20 Z"
              fill="currentColor"
              animate={{
                d: [
                  "M 0,10 Q 100,0 200,10 T 400,10 L 400,20 L 0,20 Z",
                  "M 0,12 Q 100,18 200,8 T 400,12 L 400,20 L 0,20 Z",
                  "M 0,10 Q 100,0 200,10 T 400,10 L 400,20 L 0,20 Z",
                ],
              }}
              transition={{
                duration: 6,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          </svg>
        </motion.div>

        {/* Vertical Water Gauge Ruler (Thước đo mực nước cm) */}
        <div className="absolute left-3 bottom-[14%] top-[16%] z-30 flex w-9 flex-col justify-between items-center rounded-2xl border border-cyan-400/40 bg-black/60 py-2.5 text-[9px] font-mono text-cyan-200 backdrop-blur-md shadow-xl">
          <span className="text-white/50">
            {t("cmValueCompact", { value: 50 })}
          </span>
          <span className="text-amber-300 font-bold">
            {t("cmValueCompact", { value: 35 })}
          </span>
          <span className="text-emerald-300 font-bold">
            {t("cmValueCompact", { value: 20 })}
          </span>
          <span className="text-cyan-300">
            {t("cmValueCompact", { value: 5 })}
          </span>

          {/* Live Pointer line */}
          <motion.div
            className="absolute right-0 flex items-center gap-1 rounded-l-md bg-emerald-400 px-1 py-0.5 text-[8px] font-extrabold text-emerald-950 shadow-md"
            style={{
              bottom: `${Math.min(90, Math.max(5, (waterLevelCm / 50) * 85))}%`,
            }}
            transition={{ duration: 0.5 }}
          >
            {t("cmValuePointer", { value: waterLevelCm })}
          </motion.div>
        </div>

        {/* Dynamic Eleocharis Grass Blades Layer */}
        <div className="absolute inset-x-[6%] bottom-[8%] h-[30%] pointer-events-none flex items-end justify-between px-2 opacity-90">
          {Array.from({ length: 18 }).map((_, idx) => {
            const heightPct = Math.min(
              100,
              Math.max(20, (metrics.tuberDensity / 100) * 85 + (idx % 5) * 6),
            );
            const isGreen = waterLevelCm >= 10 && waterLevelCm <= 30;
            return (
              <motion.div
                key={`grass-blade-${idx}`}
                className={`w-1.5 origin-bottom rounded-t-full transition-all duration-700 ${
                  isGreen
                    ? "bg-gradient-to-t from-emerald-600 via-lime-400 to-emerald-200"
                    : "bg-gradient-to-t from-amber-700 via-amber-500 to-yellow-300"
                }`}
                style={{ height: `${heightPct}%` }}
                animate={
                  shouldReduce
                    ? undefined
                    : {
                        rotate: [
                          idx % 2 === 0 ? -4 : 4,
                          idx % 2 === 0 ? 4 : -4,
                          idx % 2 === 0 ? -4 : 4,
                        ],
                      }
                }
                transition={{
                  duration: 4 + (idx % 3),
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            );
          })}
        </div>

        {/* Sarus Cranes Layer */}
        <AnimatePresence>
          {metrics.craneCount > 0 ? (
            <motion.div
              key="crane-flock"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute inset-0 pointer-events-none"
            >
              {/* Crane 1 - Standing / Feeding */}
              <motion.div
                className="absolute bottom-[24%] right-[18%] text-white drop-shadow-xl"
                animate={{ y: [0, -4, 0] }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <div className="relative flex flex-col items-center">
                  <BirdIcon className="size-14 text-emerald-100 sm:size-20" />
                  <span className="text-[10px] font-semibold tracking-wider text-emerald-200 uppercase bg-black/40 px-1.5 py-0.5 rounded-md backdrop-blur-xs">
                    {t("hotspotCrane")}
                  </span>
                </div>
              </motion.div>

              {/* Crane 2 - Flying gracefully if count > 6 */}
              {metrics.craneCount >= 6 ? (
                <motion.div
                  className="absolute top-[28%] right-[38%] text-white/80 drop-shadow-md"
                  animate={{
                    x: [-10, 10, -10],
                    y: [-5, 5, -5],
                  }}
                  transition={{
                    duration: 5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <BirdIcon className="size-10 text-cyan-100 sm:size-14" />
                </motion.div>
              ) : null}

              {/* Crane 3 - Small distant crane */}
              {metrics.craneCount >= 12 ? (
                <motion.div
                  className="absolute top-[22%] right-[24%] text-white/60 drop-shadow-xs"
                  animate={{ y: [0, -6, 0] }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <BirdIcon className="size-8 text-teal-100 sm:size-10" />
                </motion.div>
              ) : null}
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Fire Flames Warning if Fire Risk is high */}
        {metrics.fireRisk > 50 ? (
          <div className="pointer-events-none absolute bottom-[18%] left-[15%] flex gap-2">
            <motion.div
              animate={{ scale: [1, 1.25, 1], opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <FlameIcon className="size-8 text-amber-400 drop-shadow-[0_0_12px_rgba(245,158,11,0.8)] sm:size-10" />
            </motion.div>
            <motion.div
              animate={{ scale: [1.1, 0.9, 1.1], opacity: [0.6, 0.9, 0.6] }}
              transition={{ duration: 1.8, repeat: Infinity }}
            >
              <FlameIcon className="size-6 text-orange-500 drop-shadow-[0_0_8px_rgba(249,115,22,0.8)]" />
            </motion.div>
          </div>
        ) : null}

        {/* Interactive Hotspot Pins Overlay */}
        <div className="absolute inset-0 p-4">
          {/* Water Hotspot Pin */}
          <button
            type="button"
            onClick={() => setActiveHotspot(ECOSYSTEM_HOTSPOTS[0])}
            className="absolute left-[28%] bottom-[32%] group flex items-center gap-1.5 rounded-full border border-cyan-300/40 bg-cyan-950/70 px-2.5 py-1 text-xs font-semibold text-cyan-200 backdrop-blur-md transition-all hover:scale-105 hover:bg-cyan-400 hover:text-cyan-950"
          >
            <DropletsIcon className="size-3.5 animate-bounce text-cyan-300 group-hover:text-cyan-950" />
            {t("hotspotWater")}
          </button>

          {/* Grass Hotspot Pin */}
          <button
            type="button"
            onClick={() => setActiveHotspot(ECOSYSTEM_HOTSPOTS[1])}
            className="absolute left-[12%] bottom-[12%] group flex items-center gap-1.5 rounded-full border border-lime-300/40 bg-emerald-950/70 px-2.5 py-1 text-xs font-semibold text-lime-200 backdrop-blur-md transition-all hover:scale-105 hover:bg-lime-300 hover:text-lime-950"
          >
            <LeafIcon className="size-3.5 text-lime-300 group-hover:text-lime-950" />
            {t("hotspotGrass")}
          </button>

          {/* Crane Hotspot Pin */}
          <button
            type="button"
            onClick={() => setActiveHotspot(ECOSYSTEM_HOTSPOTS[2])}
            className="absolute right-[14%] bottom-[42%] group flex items-center gap-1.5 rounded-full border border-emerald-300/40 bg-teal-950/70 px-2.5 py-1 text-xs font-semibold text-emerald-200 backdrop-blur-md transition-all hover:scale-105 hover:bg-emerald-300 hover:text-emerald-950"
          >
            <BirdIcon className="size-3.5 text-emerald-300 group-hover:text-emerald-950" />
            {t("hotspotCrane")}
          </button>

          {/* Fire Hotspot Pin if active */}
          <button
            type="button"
            onClick={() => setActiveHotspot(ECOSYSTEM_HOTSPOTS[3])}
            className="absolute left-[36%] bottom-[14%] group flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-amber-950/70 px-2.5 py-1 text-xs font-semibold text-amber-200 backdrop-blur-md transition-all hover:scale-105 hover:bg-amber-400 hover:text-amber-950"
          >
            <FlameIcon className="size-3.5 text-amber-300 group-hover:text-amber-950" />
            {t("hotspotFire")}
          </button>
        </div>

        {/* Bottom Status Badge */}
        <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
          <div
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur-md ${moodCopy.badgeColor}`}
          >
            <span className="size-2 rounded-full bg-current animate-ping" />
            {moodCopy.label}
          </div>
          <span className="rounded-full border border-white/15 bg-black/40 px-3 py-1 text-xs text-white/80 backdrop-blur-md">
            {t("waterDepth")}:{" "}
            <strong className="text-emerald-300 font-mono text-sm">
              {t("cmValue", { value: waterLevelCm })}
            </strong>
          </span>
        </div>
      </div>
    </div>
  );
}
