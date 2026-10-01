import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

export interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  /**
   * Render visible from the first paint. Use for above-the-fold content so the
   * browser can report it as the Largest Contentful Paint.
   */
  instant?: boolean;
}

export function Reveal({
  children,
  className = "",
  delay = 0,
  instant = false,
}: RevealProps) {
  const prefersReducedMotion = useReducedMotion();

  if (instant || prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.55, ease: "easeOut", delay }}
    >
      {children}
    </motion.div>
  );
}
