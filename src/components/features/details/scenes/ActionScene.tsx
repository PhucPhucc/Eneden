"use client";

import { Gamepad2Icon, HeartIcon, MapPinIcon, Share2Icon } from "lucide-react";
import { motion, MotionValue, useTransform } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";

import type { Locale } from "@/i18n/config";
import type { Animal } from "@/types/animal";

import { useSceneOpacity, useSubProgress } from "./scene-utils";

interface ActionSceneProps {
  animal: Animal;
  locale: Locale;
  index: number;
  total: number;
  scrollYProgress: MotionValue<number>;
  onSponsor: () => void;
  onShare: () => void;
}

export function ActionScene({
  animal,
  locale,
  index,
  total,
  scrollYProgress,
  onSponsor,
  onShare,
}: ActionSceneProps) {
  const t = useTranslations("details");
  const opacity = useSceneOpacity(index, total, scrollYProgress);
  const subProgress = useSubProgress(index, total, scrollYProgress);

  const scale = useTransform(subProgress, [0, 1], [1.1, 1]);
  const y = useTransform(subProgress, [0, 0.3], [50, 0]);
  const contentOpacity = useTransform(subProgress, [0, 0.3], [0, 1]);

  return (
    <motion.div
      style={{ opacity }}
      className="absolute inset-0 pointer-events-none overflow-hidden bg-background"
    >
      <motion.div style={{ scale }} className="absolute inset-0">
        <Image
          src={animal.heroImage}
          alt={locale === "en" ? animal.nameEn : animal.nameVi}
          fill
          className="object-cover"
          sizes="100vw"
        />
      </motion.div>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-[2px]" />

      <div className="absolute inset-0 flex items-center justify-center p-6 md:p-12 pointer-events-auto">
        <motion.div
          style={{ y, opacity: contentOpacity }}
          className="w-full max-w-2xl text-center flex flex-col items-center"
        >
          <span className="px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-white/90 font-body text-xs md:text-sm tracking-widest uppercase mb-6 inline-block shadow-sm">
            {t("spatial.actionsEyebrow")}
          </span>

          <h2 className="text-4xl md:text-6xl font-display font-bold text-white mb-6 leading-tight">
            {t("spatial.actionsTitle")}
          </h2>

          <p className="text-lg md:text-xl text-white/80 font-body mb-10 max-w-xl mx-auto leading-relaxed">
            {t("spatial.actionsBody")}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 w-full justify-center max-w-xl mx-auto mb-12">
            <Link
              href={`/${locale}/animal/${animal.slug}/game`}
              className="flex-1 flex items-center justify-center gap-3 bg-primary text-primary-foreground py-4 px-6 rounded-2xl font-body font-semibold text-lg hover:bg-primary/90 transition-all hover:scale-105 active:scale-95 shadow-xl shadow-primary/20"
            >
              <Gamepad2Icon className="w-6 h-6" />
              {t("playGame")}
            </Link>

            <button
              onClick={onSponsor}
              className="flex-1 flex items-center justify-center gap-3 bg-card text-card-foreground border border-border/50 py-4 px-6 rounded-2xl font-body font-semibold text-lg hover:bg-accent transition-all hover:scale-105 active:scale-95 shadow-xl"
            >
              <HeartIcon className="w-6 h-6 text-destructive" />
              {t("sponsor")}
            </button>

            <button
              onClick={onShare}
              className="flex-1 flex items-center justify-center gap-3 bg-card text-card-foreground border border-border/50 py-4 px-6 rounded-2xl font-body font-semibold text-lg hover:bg-accent transition-all hover:scale-105 active:scale-95 shadow-xl"
            >
              <Share2Icon className="w-6 h-6" />
              {t("share")}
            </button>
          </div>

          <div className="flex flex-wrap justify-center gap-3 mb-8">
            {animal.regions?.map((region) => (
              <Link
                key={region.slug}
                href={`/${locale}/map`}
                className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-full text-sm font-body transition-colors border border-white/10"
              >
                <MapPinIcon className="w-4 h-4" />
                {locale === "en" ? region.nameEn : region.nameVi}
              </Link>
            ))}
          </div>

          {animal.greenEnergyScore !== undefined && (
            <div className="inline-block bg-gradient-to-r from-emerald-500/20 to-teal-500/20 border border-emerald-500/30 text-emerald-100 px-6 py-3 rounded-full font-body font-medium shadow-lg shadow-emerald-900/20">
              {t("spatial.energy", {
                score: animal.greenEnergyScore.toLocaleString(),
              })}
            </div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}
