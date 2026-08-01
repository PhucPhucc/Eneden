"use client";

import { BirdIcon, FlameIcon, LeafIcon, SparklesIcon } from "lucide-react";
import { useTranslations } from "next-intl";

interface EcosystemDashboardProps {
  metrics: {
    biodiversityScore: number;
    tuberDensity: number;
    craneCount: number;
    fireRisk: number;
  };
}

export function EcosystemDashboard({ metrics }: EcosystemDashboardProps) {
  const t = useTranslations("park.playground");

  return (
    <div className="mt-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
      <div className="flex flex-col rounded-2xl border border-white/15 bg-black/30 p-3.5 backdrop-blur-md">
        <span className="text-white/60 mb-1">{t("ecoBalance")}</span>
        <div className="flex items-baseline justify-between">
          <span className="text-lg font-bold text-emerald-300 font-mono">
            {t("percentValue", { value: metrics.biodiversityScore })}
          </span>
          <SparklesIcon className="size-4 text-emerald-400" />
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full bg-emerald-400 transition-all duration-500"
            style={{ width: `${metrics.biodiversityScore}%` }}
          />
        </div>
      </div>

      <div className="flex flex-col rounded-2xl border border-white/15 bg-black/30 p-3.5 backdrop-blur-md">
        <span className="text-white/60 mb-1">{t("tubersReserve")}</span>
        <div className="flex items-baseline justify-between">
          <span className="text-lg font-bold text-lime-300 font-mono">
            {t("percentValue", { value: metrics.tuberDensity })}
          </span>
          <LeafIcon className="size-4 text-lime-400" />
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full bg-lime-400 transition-all duration-500"
            style={{ width: `${metrics.tuberDensity}%` }}
          />
        </div>
      </div>

      <div className="flex flex-col rounded-2xl border border-white/15 bg-black/30 p-3.5 backdrop-blur-md">
        <span className="text-white/60 mb-1">{t("craneFlocks")}</span>
        <div className="flex items-baseline justify-between">
          <span className="text-lg font-bold text-cyan-300 font-mono">
            {t("birdsCount", { count: metrics.craneCount })}
          </span>
          <BirdIcon className="size-4 text-cyan-400" />
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full bg-cyan-400 transition-all duration-500"
            style={{
              width: `${Math.min(100, (metrics.craneCount / 22) * 100)}%`,
            }}
          />
        </div>
      </div>

      <div className="flex flex-col rounded-2xl border border-white/15 bg-black/30 p-3.5 backdrop-blur-md">
        <span className="text-white/60 mb-1">{t("peatFireRisk")}</span>
        <div className="flex items-baseline justify-between">
          <span
            className={`text-lg font-bold font-mono ${
              metrics.fireRisk > 40 ? "text-amber-400" : "text-emerald-300"
            }`}
          >
            {t("percentValue", { value: metrics.fireRisk })}
          </span>
          <FlameIcon
            className={`size-4 ${
              metrics.fireRisk > 40
                ? "text-amber-400 animate-pulse"
                : "text-white/40"
            }`}
          />
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className={`h-full transition-all duration-500 ${
              metrics.fireRisk > 40 ? "bg-amber-400" : "bg-emerald-400"
            }`}
            style={{ width: `${metrics.fireRisk}%` }}
          />
        </div>
      </div>
    </div>
  );
}
