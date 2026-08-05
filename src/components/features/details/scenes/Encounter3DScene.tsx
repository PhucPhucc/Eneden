"use client";

import { motion, MotionValue, useTransform } from "motion/react";
import { useTranslations } from "next-intl";

import { ModelViewer3D } from "@/components/animal/ModelViewer3D";
import type { Locale } from "@/i18n/config";
import type { Animal } from "@/types/animal";

import { useSceneOpacity, useSubProgress } from "./scene-utils";

interface Encounter3DSceneProps {
  animal: Animal;
  locale: Locale;
  index: number;
  total: number;
  scrollYProgress: MotionValue<number>;
}

export function Encounter3DScene({
  animal,
  locale,
  index,
  total,
  scrollYProgress,
}: Encounter3DSceneProps) {
  const t = useTranslations("details");
  const opacity = useSceneOpacity(index, total, scrollYProgress);
  const subProgress = useSubProgress(index, total, scrollYProgress);
  const scale = useTransform(subProgress, [0, 0.2, 0.8, 1], [0.85, 1, 1, 0.85]);

  if (!animal.model3dUrl) {
    return null;
  }

  return (
    <motion.div
      style={{ opacity }}
      className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none bg-[var(--surface-animal-stage)] overflow-hidden"
    >
      <div
        className="absolute inset-0 opacity-30 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at center, var(--color-primary, #10b981) 0%, transparent 60%)",
          animation: "pulse 4s ease-in-out infinite",
        }}
      />

      <div className="z-10 text-center mb-8">
        <h2 className="text-3xl font-display font-bold text-foreground">
          {t("model3d")}
        </h2>
        <p className="text-sm text-muted-foreground mt-2 font-body max-w-xs mx-auto">
          {t("model3dHint")}
        </p>
      </div>

      <motion.div
        style={{ scale }}
        className="relative h-[60vh] w-[min(90vw,600px)] rounded-3xl overflow-hidden pointer-events-auto bg-black/5 shadow-2xl backdrop-blur-sm border border-border/50"
      >
        <ModelViewer3D
          src={animal.model3dUrl}
          alt={t("model3dAlt", {
            name: locale === "en" ? animal.nameEn : animal.nameVi,
          })}
          className="h-full w-full"
        />
      </motion.div>
    </motion.div>
  );
}
