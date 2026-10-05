"use client";

import { motion, type MotionValue, useTransform } from "motion/react";

import { hashNoise } from "@/lib/seeded-random";

import { floatPose, wavePolygon } from "./intro-layout";

export const WORD = ["E", "N", "E", "D", "E", "N"] as const;

/** Deterministic pseudo-random in [0, 1) so SSR and client agree. */
function seeded(index: number, salt: number) {
  return Math.round(hashNoise(index, salt) * 1000) / 1000;
}

const FIREFLIES = Array.from({ length: 28 }, (_, index) => ({
  left: `${(seeded(index, 1) * 100).toFixed(1)}%`,
  top: `${(18 + seeded(index, 2) * 74).toFixed(1)}%`,
  large: seeded(index, 3) > 0.72,
  duration: 4 + seeded(index, 4) * 5,
  delay: seeded(index, 5) * 5,
  drift: (seeded(index, 6) - 0.5) * 48,
}));

export function Letter({
  index,
  fill,
  float,
  time,
  calm,
}: {
  index: number;
  fill: MotionValue<number>;
  float: MotionValue<number>;
  time: MotionValue<number>;
  calm: boolean;
}) {
  const clipPath = useTransform([time, fill], ([t, level]: number[]) =>
    wavePolygon(level, t / 1000, index * 0.9, calm ? 0 : 6),
  );
  const y = useTransform(
    [time, float],
    ([t, strength]: number[]) => floatPose(t / 1000, index, strength).y,
  );
  const rotate = useTransform(
    [time, float],
    ([t, strength]: number[]) => floatPose(t / 1000, index, strength).rotate,
  );

  return (
    <motion.span
      className="relative inline-block"
      initial={{ opacity: 0, y: 70, scale: 0.85 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        type: "spring",
        stiffness: 80,
        damping: 13,
        delay: index * 0.07,
        opacity: { duration: 0.8, delay: index * 0.08 },
      }}
    >
      <motion.span
        style={{ y, rotate }}
        className="relative inline-block origin-bottom"
      >
        <span className="text-transparent [-webkit-text-stroke:1.5px_rgba(243,230,196,0.5)]">
          {WORD[index]}
        </span>
        <motion.span
          aria-hidden
          style={{ clipPath }}
          className="absolute inset-0 bg-gradient-to-t from-amber-400 via-[#f3e6c4] to-[#fffaf0] bg-clip-text text-transparent"
        >
          {WORD[index]}
        </motion.span>
      </motion.span>
    </motion.span>
  );
}

export function Fireflies() {
  return (
    <>
      {FIREFLIES.map((firefly, index) => (
        <motion.span
          key={index}
          aria-hidden
          style={{ left: firefly.left, top: firefly.top }}
          className={`absolute rounded-full bg-amber-200 shadow-[0_0_8px_2px_rgba(252,211,77,0.55)] ${
            firefly.large ? "size-1.5" : "size-1"
          }`}
          initial={{ opacity: 0 }}
          animate={{
            opacity: [0, 0.9, 0],
            x: [0, firefly.drift],
            y: [0, -36],
          }}
          transition={{
            duration: firefly.duration,
            delay: firefly.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </>
  );
}
