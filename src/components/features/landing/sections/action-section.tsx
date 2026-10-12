"use client";

import { ArrowDown } from "lucide-react";
import { motion, type MotionValue, useTransform } from "motion/react";
import { useTranslations } from "next-intl";

import { useVisitorCount } from "@/components/providers/visitor-count-provider";

import { PinnedSection } from "./pinned-section";
import { CountUp, Eyebrow } from "./shared";

function ActionContent({ progress }: { progress: MotionValue<number> }) {
  const t = useTranslations("landing.action");
  const visitors = useVisitorCount();
  const headOpacity = useTransform(progress, [0.42, 0.55], [0, 1]);
  const headY = useTransform(progress, [0.42, 0.55], [30, 0]);
  const eyebrowOpacity = useTransform(progress, [0, 0.1], [0, 1]);
  const nextOpacity = useTransform(progress, [0.6, 0.72], [0, 1]);

  return (
    <div className="relative h-full">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
      <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-8 sm:px-8 sm:pb-10 md:pb-16">
        <motion.div
          style={{ opacity: eyebrowOpacity }}
          className="absolute top-24 left-4 sm:top-32 sm:left-8"
        >
          <Eyebrow>{t("eyebrow")}</Eyebrow>
        </motion.div>

        <div className="relative">
          <motion.div
            style={{ opacity: headOpacity, y: headY }}
            className="max-w-3xl"
          >
            <h2 className="font-heading text-[1.7rem] leading-tight text-balance text-white sm:text-5xl lg:text-6xl">
              {t("title")}
            </h2>
            <p className="mt-3 max-w-xl text-sm sm:mt-4 leading-relaxed text-pretty text-white/70 sm:text-base">
              {t("body")}
            </p>
            <p className="mt-3 max-w-xl font-heading text-base leading-snug text-balance text-amber-200 sm:text-xl">
              {t("closing")}
            </p>
          </motion.div>

          {/* The notebook page below scrolls up over the scene. */}
          <motion.a
            href="#notebook"
            style={{ opacity: nextOpacity }}
            className="mt-5 inline-flex items-center gap-2 rounded-full border border-amber-200/40 bg-amber-200/10 px-4 py-2 sm:mt-8 sm:px-5 sm:py-2.5 font-cute text-base font-semibold text-amber-100 transition-colors hover:bg-amber-200/20"
          >
            {t("next")}
            <ArrowDown
              className="size-4 motion-safe:animate-bounce"
              aria-hidden
            />
          </motion.a>

          {visitors !== null ? (
            <motion.p
              style={{ opacity: headOpacity }}
              className="mt-4 text-[10px] tracking-[0.14em] sm:mt-6 sm:text-xs text-white/55 uppercase"
            >
              {t.rich("visitors", {
                count: visitors,
                n: () => (
                  <span className="font-heading text-lg tracking-normal text-amber-200 tabular-nums">
                    <CountUp value={visitors} />
                  </span>
                ),
              })}
            </motion.p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function ActionSection() {
  return (
    <PinnedSection
      id="action"
      section="action"
      className="h-[220vh] md:h-[300vh]"
    >
      {(progress) => <ActionContent progress={progress} />}
    </PinnedSection>
  );
}
