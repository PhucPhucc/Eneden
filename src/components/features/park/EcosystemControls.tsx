"use client";

import {
  ArrowRightIcon,
  CheckCircle2Icon,
  DropletsIcon,
  InfoIcon,
  SlidersIcon,
  SparklesIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";

import {
  type EcosystemChoice,
  TRAM_CHIM_PLAYGROUND_SCENARIO,
} from "@/data/ecosystem-playground";
import type { Locale } from "@/i18n/config";

interface EcosystemControlsProps {
  locale: Locale;
  mode: "preset" | "sandbox";
  selectedChoice: EcosystemChoice | null;
  waterLevelCm: number;
  handleSelectPreset: (choice: EcosystemChoice) => void;
  handleSliderChange: (val: number) => void;
}

export function EcosystemControls({
  locale,
  mode,
  selectedChoice,
  waterLevelCm,
  handleSelectPreset,
  handleSliderChange,
}: EcosystemControlsProps) {
  const t = useTranslations("park.playground");
  const isVietnamese = locale === "vi";

  if (mode === "preset") {
    return (
      <div className="flex flex-col gap-4 rounded-3xl border border-white/15 bg-black/25 p-6 backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-white">
            {t("scenariosTitle")}
          </h2>
          <SparklesIcon className="size-4 text-emerald-300" />
        </div>
        <p className="text-xs text-white/70">{t("scenariosDesc")}</p>

        <div className="flex flex-col gap-3">
          {TRAM_CHIM_PLAYGROUND_SCENARIO.choices.map((choice) => {
            const isSelected = selectedChoice?.id === choice.id;
            return (
              <button
                key={choice.id}
                type="button"
                onClick={() => handleSelectPreset(choice)}
                className={`group relative flex flex-col rounded-2xl border p-4 text-left backdrop-blur-md transition-all ${
                  isSelected
                    ? "border-emerald-400 bg-emerald-400/15 shadow-lg shadow-emerald-950/40"
                    : "border-white/15 bg-white/[0.06] hover:border-emerald-300/40 hover:bg-white/10"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-base font-bold text-white group-hover:text-emerald-200">
                    {isVietnamese ? choice.labelVi : choice.labelEn}
                  </span>
                  {isSelected ? (
                    <CheckCircle2Icon className="size-5 text-emerald-400 shrink-0" />
                  ) : (
                    <ArrowRightIcon className="size-4 text-white/40 transition-transform group-hover:translate-x-1 group-hover:text-emerald-300" />
                  )}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-white/65">
                  {isVietnamese ? choice.descriptionVi : choice.descriptionEn}
                </p>
                <div className="mt-3 flex items-center gap-2 text-[11px] font-semibold text-emerald-300">
                  <DropletsIcon className="size-3.5" />
                  <span>
                    {t("targetLevel")}
                    {t("cmValueCompact", { value: choice.targetWaterLevelCm })}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 rounded-3xl border border-white/15 bg-black/25 p-6 backdrop-blur-xl">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-bold text-white">
          {t("interactiveSlider")}
        </h2>
        <SlidersIcon className="size-4 text-emerald-300" />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs text-white/70">
          <span>{t("drawdownLabel")}</span>
          <span className="text-lg font-bold font-mono text-emerald-300">
            {t("cmValue", { value: waterLevelCm })}
          </span>
          <span>{t("floodLabel")}</span>
        </div>

        <input
          type="range"
          min={5}
          max={50}
          step={1}
          value={waterLevelCm}
          onChange={(e) =>
            handleSliderChange(Number.parseInt(e.target.value, 10))
          }
          className="h-3 w-full cursor-pointer appearance-none rounded-lg bg-white/20 accent-emerald-400 focus:outline-none"
        />

        {/* Step Markers */}
        <div className="flex justify-between px-1 text-[10px] font-mono text-white/50">
          <span>{t("cmValueCompact", { value: 5 })}</span>
          <span className="text-emerald-300 font-bold">
            {t("optimalLabel")}
          </span>
          <span>{t("cmValueCompact", { value: 35 })}</span>
          <span>{t("cmValueCompact", { value: 50 })}</span>
        </div>
      </div>

      {/* Impact Summary Box */}
      <div className="rounded-2xl border border-emerald-400/30 bg-emerald-950/40 p-4 text-xs leading-relaxed text-emerald-100">
        <div className="mb-1.5 flex items-center gap-1.5 font-bold uppercase tracking-wider text-emerald-300">
          <InfoIcon className="size-3.5" />
          {t("ecoImpact")}
        </div>
        {waterLevelCm >= 14 && waterLevelCm <= 24
          ? t("impactOptimal")
          : waterLevelCm < 14
            ? t("impactShallow")
            : t("impactDeep")}
      </div>
    </div>
  );
}
