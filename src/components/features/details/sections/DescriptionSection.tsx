"use client";

import { motion } from "motion/react";

import { fadeInUp } from "./sectionMotion";

interface DescriptionSectionProps {
  description: string;
}

export function DescriptionSection({ description }: DescriptionSectionProps) {
  return (
    <section className="mx-auto max-w-5xl px-6 py-12">
      <motion.p
        {...fadeInUp}
        className="text-lg leading-relaxed text-foreground/90"
      >
        {description}
      </motion.p>
    </section>
  );
}
