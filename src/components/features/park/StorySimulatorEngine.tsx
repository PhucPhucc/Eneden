"use client";

import {
  ArrowRightIcon,
  AwardIcon,
  CheckCircle2Icon,
  DownloadIcon,
  RotateCcwIcon,
  SparklesIcon,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import {
  INITIAL_METRICS,
  STORY_ENDINGS,
  STORY_NODES,
} from "@/data/tram-chim-story-tree";
import type { Locale } from "@/i18n/config";
import { progressKeys } from "@/lib/gamification";
import { useUserStore } from "@/store/userStore";
import type {
  MetricState,
  SimulatorChoice,
  SimulatorEnding,
  SimulatorNode,
} from "@/types/park-simulator";

interface StorySimulatorEngineProps {
  locale: Locale;
  onSelectWaterLevel: (waterLevelCm: number) => void;
  onMetricsChange: (metrics: MetricState) => void;
  onDownloadCertificate: () => void;
  isExporting: boolean;
}

export function StorySimulatorEngine({
  locale,
  onSelectWaterLevel,
  onMetricsChange,
  onDownloadCertificate,
  isExporting,
}: StorySimulatorEngineProps) {
  const t = useTranslations("park.playground");
  const isVietnamese = locale === "vi";

  // State
  const [currentNodeId, setCurrentNodeId] = useState<string>("start");
  const [metrics, setMetrics] = useState<MetricState>(INITIAL_METRICS);
  const [endingId, setEndingId] = useState<string | null>(null);
  const [hoveredChoice, setHoveredChoice] = useState<SimulatorChoice | null>(
    null,
  );

  const completeEcosystemPlayground = useUserStore(
    (state) => state.completeEcosystemPlayground,
  );
  const stampEarned = useUserStore((state) =>
    state.events.includes(progressKeys.ecosystem),
  );

  const currentNode: SimulatorNode | undefined = STORY_NODES[currentNodeId];
  const currentEnding: SimulatorEnding | undefined = endingId
    ? STORY_ENDINGS[endingId]
    : undefined;

  // Sync initial metrics on mount
  useEffect(() => {
    onMetricsChange(metrics);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSelectChoice(choice: SimulatorChoice) {
    const newMetrics: MetricState = {
      waterLevelCm: choice.targetWaterLevelCm,
      biodiversityScore: Math.max(
        10,
        Math.min(
          100,
          metrics.biodiversityScore + choice.deltas.biodiversityDelta,
        ),
      ),
      tuberDensity: Math.max(
        0,
        Math.min(100, metrics.tuberDensity + choice.deltas.tuberDensityDelta),
      ),
      craneCount: Math.max(0, metrics.craneCount + choice.deltas.craneDelta),
      communityScore: Math.max(
        10,
        Math.min(100, metrics.communityScore + choice.deltas.communityDelta),
      ),
      fireRisk: Math.max(
        0,
        Math.min(100, metrics.fireRisk + choice.deltas.fireRiskDelta),
      ),
    };

    setMetrics(newMetrics);
    onMetricsChange(newMetrics);
    onSelectWaterLevel(choice.targetWaterLevelCm);

    if (choice.endingId) {
      setEndingId(choice.endingId);
      completeEcosystemPlayground();
    } else if (choice.nextNodeId) {
      setCurrentNodeId(choice.nextNodeId);
    }
  }

  function handleRestart() {
    setCurrentNodeId("start");
    setEndingId(null);
    setMetrics(INITIAL_METRICS);
    setHoveredChoice(null);
    onMetricsChange(INITIAL_METRICS);
    onSelectWaterLevel(INITIAL_METRICS.waterLevelCm);
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Timeline Progress Bar */}
      <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/15 bg-black/40 p-3.5 backdrop-blur-md text-xs font-semibold">
        <div className="flex items-center gap-2">
          <span
            className={`flex size-6 items-center justify-center rounded-full text-[11px] font-bold ${
              currentNodeId === "start"
                ? "bg-emerald-400 text-emerald-950 shadow-md"
                : "bg-emerald-500/20 text-emerald-300"
            }`}
          >
            {1}
          </span>
          <span
            className={
              currentNodeId === "start" ? "text-white" : "text-white/50"
            }
          >
            {isVietnamese ? "Tháng 11" : "Nov"}
          </span>
        </div>

        <div className="h-0.5 flex-1 bg-white/10" />

        <div className="flex items-center gap-2">
          <span
            className={`flex size-6 items-center justify-center rounded-full text-[11px] font-bold ${
              currentNodeId.startsWith("node_1")
                ? "bg-emerald-400 text-emerald-950 shadow-md"
                : "bg-white/10 text-white/50"
            }`}
          >
            {2}
          </span>
          <span
            className={
              currentNodeId.startsWith("node_1")
                ? "text-white"
                : "text-white/50"
            }
          >
            {isVietnamese ? "Tháng 1-3" : "Jan-Mar"}
          </span>
        </div>

        <div className="h-0.5 flex-1 bg-white/10" />

        <div className="flex items-center gap-2">
          <span
            className={`flex size-6 items-center justify-center rounded-full text-[11px] font-bold ${
              endingId
                ? "bg-emerald-400 text-emerald-950 shadow-md"
                : "bg-white/10 text-white/50"
            }`}
          >
            {3}
          </span>
          <span className={endingId ? "text-white" : "text-white/50"}>
            {isVietnamese ? "Kết Quả" : "Ending"}
          </span>
        </div>
      </div>

      {/* Main Interactive Story Card */}
      <AnimatePresence mode="wait">
        {!endingId && currentNode ? (
          <motion.div
            key={currentNode.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col gap-6 rounded-3xl border border-white/15 bg-black/40 p-6 backdrop-blur-xl sm:p-8"
          >
            {/* Story Header Stage Tag */}
            <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/20 px-3.5 py-1 text-xs font-semibold text-emerald-200">
                <SparklesIcon className="size-3.5 animate-spin" />
                {isVietnamese
                  ? currentNode.monthLabelVi
                  : currentNode.monthLabelEn}
              </span>

              <span className="text-xs text-white/50">
                {isVietnamese
                  ? "Kịch bản Quản Lý Vườn"
                  : "Park Director Simulator"}
              </span>
            </div>

            {/* Narrative Story Details */}
            <div>
              <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
                {isVietnamese ? currentNode.titleVi : currentNode.titleEn}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/80 sm:text-base">
                {isVietnamese ? currentNode.storyVi : currentNode.storyEn}
              </p>
            </div>

            {/* Choice Decision List */}
            <div className="flex flex-col gap-3.5 pt-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300/90">
                {isVietnamese
                  ? "Đưa ra quyết định quản lý:"
                  : "Make your conservation decision:"}
              </span>

              {currentNode.choices.map((choice) => {
                const isHovered = hoveredChoice?.id === choice.id;
                return (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() => handleSelectChoice(choice)}
                    onMouseEnter={() => setHoveredChoice(choice)}
                    onMouseLeave={() => setHoveredChoice(null)}
                    className={`group relative flex flex-col gap-2 rounded-2xl border p-4 text-left transition-all duration-200 ${
                      isHovered
                        ? "border-emerald-400 bg-emerald-500/15 shadow-lg shadow-emerald-500/10"
                        : "border-white/15 bg-white/5 hover:border-white/30 hover:bg-white/10"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="font-display text-sm font-bold text-white transition-colors group-hover:text-emerald-300 sm:text-base">
                        {isVietnamese ? choice.labelVi : choice.labelEn}
                      </h3>
                      <ArrowRightIcon className="size-4 shrink-0 text-white/40 transition-transform group-hover:translate-x-1 group-hover:text-emerald-300" />
                    </div>

                    <p className="text-xs leading-relaxed text-white/70 sm:text-sm">
                      {isVietnamese
                        ? choice.descriptionVi
                        : choice.descriptionEn}
                    </p>

                    {/* Impact preview badge */}
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] font-medium text-emerald-300/90">
                      <span className="rounded-md border border-cyan-400/30 bg-cyan-400/10 px-2 py-0.5 text-cyan-200">
                        {t("waterDepth")}: {choice.targetWaterLevelCm}
                        {"cm"}
                      </span>
                      {choice.deltas.tuberDensityDelta !== 0 && (
                        <span className="rounded-md border border-lime-400/30 bg-lime-400/10 px-2 py-0.5 text-lime-300">
                          {isVietnamese ? "Củ năn" : "Tubers"}:{" "}
                          {choice.deltas.tuberDensityDelta > 0
                            ? `+${choice.deltas.tuberDensityDelta}%`
                            : `${choice.deltas.tuberDensityDelta}%`}
                        </span>
                      )}
                      {choice.deltas.craneDelta !== 0 && (
                        <span className="rounded-md border border-pink-400/30 bg-pink-400/10 px-2 py-0.5 text-pink-300">
                          {isVietnamese ? "Sếu" : "Cranes"}:{" "}
                          {choice.deltas.craneDelta > 0
                            ? `+${choice.deltas.craneDelta}`
                            : choice.deltas.craneDelta}
                        </span>
                      )}
                      {choice.deltas.biodiversityDelta !== 0 && (
                        <span className="rounded-md border border-teal-400/30 bg-teal-400/10 px-2 py-0.5 text-teal-300">
                          {isVietnamese ? "Sinh thái" : "Ecology"}:{" "}
                          {choice.deltas.biodiversityDelta > 0
                            ? `+${choice.deltas.biodiversityDelta}%`
                            : `${choice.deltas.biodiversityDelta}%`}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        ) : null}

        {/* Ending Summary Card */}
        {endingId && currentEnding ? (
          <motion.div
            key={currentEnding.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.4 }}
            className={`flex flex-col gap-6 rounded-3xl border border-white/20 bg-gradient-to-br ${currentEnding.bgGradient} p-6 shadow-2xl backdrop-blur-xl sm:p-8`}
          >
            {/* Header Badge */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-bold text-white backdrop-blur-md">
                <AwardIcon className="size-4 text-emerald-300" />
                {isVietnamese ? currentEnding.badgeVi : currentEnding.badgeEn}
              </span>

              <span className="text-xs font-medium text-white/70">
                {isVietnamese
                  ? "Kết Quả Báo Cáo Nhiệm Kỳ"
                  : "Term Final Report"}
              </span>
            </div>

            {/* Ending Title & Summary */}
            <div>
              <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                {isVietnamese ? currentEnding.titleVi : currentEnding.titleEn}
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-white/90 sm:text-base">
                {isVietnamese
                  ? currentEnding.summaryVi
                  : currentEnding.summaryEn}
              </p>
            </div>

            {/* Quote Block */}
            <blockquote className="rounded-2xl border border-white/15 bg-black/30 p-4 text-center text-xs italic leading-relaxed text-emerald-200 sm:text-sm">
              {isVietnamese ? currentEnding.quoteVi : currentEnding.quoteEn}
            </blockquote>

            {/* Stamp Status Banner */}
            <div className="flex items-center justify-between rounded-2xl border border-emerald-400/40 bg-emerald-500/20 p-4 text-xs font-semibold text-emerald-200">
              <div className="flex items-center gap-2.5">
                <CheckCircle2Icon className="size-5 shrink-0 text-emerald-300" />
                <span>
                  {stampEarned ? t("stampUnlocked") : t("playgroundCompleted")}
                </span>
              </div>

              <span className="rounded-full border border-emerald-400/50 bg-emerald-400/30 px-3 py-1 text-[11px] font-bold text-white">
                {t("ecoStamp")}
              </span>
            </div>

            {/* Simulator Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleRestart}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-xs font-bold text-white transition-all hover:bg-white/20"
              >
                <RotateCcwIcon className="size-4" />
                {isVietnamese ? "Thử kịch bản khác" : "Try Another Scenario"}
              </button>

              <button
                type="button"
                onClick={onDownloadCertificate}
                disabled={isExporting}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-400 px-4 py-3 text-xs font-bold text-emerald-950 transition-all hover:bg-emerald-300 disabled:opacity-50"
              >
                <DownloadIcon className="size-4" />
                {isExporting ? t("generating") : t("downloadEcoCard")}
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
