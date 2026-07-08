"use client";

import { AlertTriangleIcon } from "lucide-react";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";

import { fadeInUp } from "./sectionMotion";

interface ThreatsSectionProps {
  threats: string[];
}

export function ThreatsSection({ threats }: ThreatsSectionProps) {
  const t = useTranslations("details");

  if (!threats.length) return null;

  return (
    <motion.section
      {...fadeInUp}
      className="border-t border-border bg-(--badge-cr-bg)/20 py-16"
    >
      <div className="mx-auto max-w-3xl px-6">
        <div className="mb-8 flex items-center gap-3">
          <span className="rounded-xl bg-(--badge-cr-bg) p-2.5">
            <AlertTriangleIcon className="size-5 text-(--badge-cr-text)" />
          </span>
          <h2 className="font-display text-2xl font-bold text-foreground">
            {t("threats")}
          </h2>
        </div>
        <ul className="flex flex-col gap-4">
          {threats.map((threat, index) => (
            <motion.li
              key={threat}
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.35, delay: index * 0.05 }}
              className="flex items-start gap-3"
            >
              <span className="mt-0.5 rounded-full bg-(--badge-cr-bg) p-1.5">
                <AlertTriangleIcon className="size-3.5 text-(--badge-cr-text)" />
              </span>
              <span className="text-sm leading-relaxed text-foreground">
                {threat}
              </span>
            </motion.li>
          ))}
        </ul>
      </div>
    </motion.section>
  );
}
