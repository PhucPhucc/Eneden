import type { Transition } from "motion/react";

/** Default section entrance: rise 24px once, when a fifth is visible. */
export const fadeInUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.45, ease: "easeOut" },
} as const;

/** Entrance for items in a grid; pass the index to stagger by 60ms. */
export function revealUp({
  index = 0,
  y = 20,
  amount = 0.3,
  duration = 0.4,
}: { index?: number; y?: number; amount?: number; duration?: number } = {}) {
  return {
    initial: { opacity: 0, y },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount },
    transition: { duration, delay: index * 0.06 },
  } as const;
}

/** The "stamp slam" spring: overshoot, then settle at a slight angle. */
export const STAMP_SPRING: Transition = {
  type: "spring",
  stiffness: 260,
  damping: 14,
};

/** A stamp that slams down to `rotate` degrees. */
export function stampSlam(rotate = -2) {
  return {
    initial: { opacity: 0, scale: 0.6, rotate: rotate - 4 },
    animate: { opacity: 1, scale: 1, rotate },
    transition: STAMP_SPRING,
  } as const;
}
