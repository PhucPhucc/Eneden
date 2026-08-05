"use client";

import { motion, MotionValue } from "motion/react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { Locale } from "@/i18n/config";
import { Animal } from "@/types/animal";

import { useSceneOpacity } from "./scene-utils";

interface FactsDiscoverySceneProps {
  animal: Animal;
  locale: Locale;
  index: number;
  total: number;
  scrollYProgress: MotionValue<number>;
}

export function FactsDiscoveryScene({
  animal,
  locale,
  index,
  total,
  scrollYProgress,
}: FactsDiscoverySceneProps) {
  const t = useTranslations("details");
  const opacity = useSceneOpacity(index, total, scrollYProgress);
  const [activeFact, setActiveFact] = useState<number | null>(null);

  const facts = animal.facts || [];

  return (
    <motion.div
      style={{ opacity }}
      className="absolute inset-0 w-full h-full overflow-hidden flex flex-col items-center justify-center bg-background/95"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/10 via-background to-background pointer-events-none" />

      <div className="relative z-10 w-full max-w-6xl px-6 py-12 flex flex-col h-full justify-center">
        <div className="text-center mb-12">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-block text-primary font-medium text-sm tracking-widest uppercase mb-3"
          >
            {t("spatial.factsEyebrow")}
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="font-display text-4xl md:text-5xl text-foreground"
          >
            {t("spatial.factsTitle")}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-muted-foreground mt-4"
          >
            {t("spatial.factsHint")}
          </motion.p>
        </div>

        <div className="flex overflow-x-auto snap-x snap-mandatory hide-scrollbar gap-6 pb-8 px-4 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-8 md:overflow-visible md:px-0">
          {facts.map((fact, i) => {
            const title = locale === "vi" ? fact.titleVi : fact.titleEn;
            const content = locale === "vi" ? fact.contentVi : fact.contentEn;
            const isActive = activeFact === i;

            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{
                  delay: i * 0.15,
                  type: "spring",
                  stiffness: 100,
                  damping: 20,
                }}
                className="snap-center shrink-0 w-[85vw] md:w-auto bg-card/80 backdrop-blur-md border border-border/50 rounded-2xl p-6 md:p-8 cursor-pointer hover:border-primary/50 transition-colors"
                onClick={() => setActiveFact(isActive ? null : i)}
              >
                <div className="text-primary font-display text-3xl font-bold opacity-30 mb-4">
                  {(i + 1).toString().padStart(2, "0")}
                </div>
                <h3 className="font-display text-xl md:text-2xl text-foreground font-semibold mb-4">
                  {title}
                </h3>

                <motion.div
                  initial={false}
                  animate={{
                    height: isActive ? "auto" : 0,
                    opacity: isActive ? 1 : 0,
                  }}
                  className="overflow-hidden"
                >
                  <p className="font-body text-muted-foreground leading-relaxed pt-2 border-t border-border/50 mt-2">
                    {content}
                  </p>
                </motion.div>

                {!isActive && (
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary mt-4">
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
