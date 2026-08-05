"use client";

import { motion, MotionValue, useTransform } from "motion/react";
import Image from "next/image";
import { useTranslations } from "next-intl";

import { Locale } from "@/i18n/config";
import { Animal } from "@/types/animal";

import { useSceneOpacity, useSubProgress } from "./scene-utils";

interface StoryNarrativeSceneProps {
  animal: Animal;
  locale: Locale;
  index: number;
  total: number;
  scrollYProgress: MotionValue<number>;
}

export function StoryNarrativeScene({
  animal,
  locale,
  index,
  total,
  scrollYProgress,
}: StoryNarrativeSceneProps) {
  const t = useTranslations("details");
  const opacity = useSceneOpacity(index, total, scrollYProgress);
  const subProgress = useSubProgress(index, total, scrollYProgress);

  const storyText = locale === "vi" ? animal.storyVi : animal.storyEn;
  const paragraphs = storyText.split("\n").filter((p) => p.trim() !== "");

  return (
    <motion.div
      style={{ opacity }}
      className="absolute inset-0 w-full h-full overflow-hidden flex items-center justify-center"
    >
      <div className="absolute inset-0 w-full h-full z-0">
        <Image
          src={animal.heroImage}
          alt="Background"
          fill
          className="object-cover blur-2xl opacity-40 scale-110"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-black/60" />
        <div className="absolute inset-0 fog-layer opacity-30 mix-blend-screen pointer-events-none" />
      </div>

      <div className="relative z-10 w-full max-w-3xl px-6 lg:px-12 py-16 max-h-screen overflow-y-auto hide-scrollbar">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          className="flex flex-col items-center text-center mb-10"
        >
          <span className="px-4 py-1.5 rounded-full bg-accent/20 text-accent font-medium text-sm mb-4 tracking-wide uppercase">
            {t("spatial.storyEyebrow")}
          </span>
        </motion.div>

        <div className="space-y-8 md:space-y-12">
          {paragraphs.map((para, i) => {
            const paraStart = i / paragraphs.length;
            const paraEnd = (i + 1) / paragraphs.length;
            // eslint-disable-next-line react-hooks/rules-of-hooks
            const pOpacity = useTransform(
              subProgress,
              [paraStart, paraEnd],
              [0.1, 1],
            );
            // eslint-disable-next-line react-hooks/rules-of-hooks
            const pY = useTransform(subProgress, [paraStart, paraEnd], [20, 0]);

            return (
              <motion.p
                key={i}
                style={{ opacity: pOpacity, y: pY }}
                className="font-body text-lg md:text-xl lg:text-2xl leading-relaxed text-white/90 text-justify md:text-center"
              >
                {para}
              </motion.p>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
