"use client";

import { motion, useReducedMotion } from "motion/react";

export const sectionClass = "relative scroll-mt-24 px-4 py-16 sm:px-6 md:py-24";
export const containerWide = "mx-auto max-w-6xl";

/** "01 · Eyebrow" label above each chapter heading. */
export function chapterLabel(position: number, label: string) {
  return `${String(position).padStart(2, "0")} · ${label}`;
}

export function FadeIn({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const prefersReducedMotion = useReducedMotion();

  // Always render the same motion element so SSR and hydration agree; a plain
  // <div> branch for reduced motion kept the server's opacity: 0 forever.
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : { duration: 0.6, ease: "easeOut", delay }
      }
    >
      {children}
    </motion.div>
  );
}
