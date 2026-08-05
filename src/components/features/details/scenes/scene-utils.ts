import { MotionValue, useTransform } from "motion/react";

export function useSceneOpacity(
  index: number,
  total: number,
  scrollYProgress: MotionValue<number>,
) {
  const step = 1 / total;
  const start = index * step;
  const end = (index + 1) * step;
  const fadeInEnd = start + step * 0.2;
  const fadeOutStart = end - step * 0.2;

  return useTransform(
    scrollYProgress,
    [start, fadeInEnd, fadeOutStart, end],
    [0, 1, 1, 0],
  );
}

export function useSubProgress(
  index: number,
  total: number,
  scrollYProgress: MotionValue<number>,
) {
  const step = 1 / total;
  const start = index * step;
  const end = (index + 1) * step;

  return useTransform(scrollYProgress, [start, end], [0, 1]);
}
