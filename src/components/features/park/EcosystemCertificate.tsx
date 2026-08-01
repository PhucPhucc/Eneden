"use client";

import { BirdIcon } from "lucide-react";
import { useTranslations } from "next-intl";

interface EcosystemCertificateProps {
  waterLevelCm: number;
  metrics: {
    biodiversityScore: number;
    tuberDensity: number;
    craneCount: number;
  };
  certCardRef: React.RefObject<HTMLDivElement | null>;
}

export function EcosystemCertificate({
  waterLevelCm,
  metrics,
  certCardRef,
}: EcosystemCertificateProps) {
  const t = useTranslations("park.playground");

  return (
    <div className="fixed -left-[9999px] top-0 pointer-events-none">
      <div
        ref={certCardRef}
        className="flex h-[800px] w-[450px] flex-col justify-between rounded-[2rem] bg-gradient-to-br from-[#071b1b] via-[#0b2929] to-[#041212] p-8 text-white shadow-2xl border border-emerald-400/30"
      >
        <div>
          <div className="flex items-center justify-between border-b border-white/15 pb-4">
            <span className="font-mono text-xs uppercase tracking-widest text-emerald-300">
              {t("certHeader")}
            </span>
            <span className="rounded-full bg-emerald-400/20 px-2.5 py-1 font-mono text-[10px] font-bold text-emerald-200">
              {t("certSubtitle")}
            </span>
          </div>

          <div className="mt-8">
            <span className="text-xs uppercase tracking-wider text-white/60">
              {t("certSubtitle")}
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold text-white">
              {t("certTitle")}
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 rounded-2xl border border-white/15 bg-white/5 p-4">
            <div>
              <span className="block text-[10px] uppercase text-white/60">
                {t("certSelectedLevel")}
              </span>
              <span className="text-xl font-bold font-mono text-emerald-300">
                {t("cmValueCompact", { value: waterLevelCm })}
              </span>
            </div>
            <div>
              <span className="block text-[10px] uppercase text-white/60">
                {t("certBalanceScore")}
              </span>
              <span className="text-xl font-bold font-mono text-emerald-300">
                {t("percentValue", { value: metrics.biodiversityScore })}
              </span>
            </div>
            <div>
              <span className="block text-[10px] uppercase text-white/60">
                {t("certTuberReserve")}
              </span>
              <span className="text-xl font-bold font-mono text-lime-300">
                {t("percentValue", { value: metrics.tuberDensity })}
              </span>
            </div>
            <div>
              <span className="block text-[10px] uppercase text-white/60">
                {t("certCraneFlocks")}
              </span>
              <span className="text-xl font-bold font-mono text-cyan-300">
                {t("birdsCount", { count: metrics.craneCount })}
              </span>
            </div>
          </div>

          <p className="mt-6 text-xs leading-relaxed text-white/70 italic">
            &quot;{t("certQuote")}&quot;
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-white/15 pt-4">
          <div className="flex items-center gap-2">
            <BirdIcon className="size-6 text-emerald-400" />
            <span className="font-display text-sm font-bold text-white">
              {t("certOrg")}
            </span>
          </div>
          <span className="text-[10px] text-white/50 font-mono">
            {t("certDomain")}
          </span>
        </div>
      </div>
    </div>
  );
}
