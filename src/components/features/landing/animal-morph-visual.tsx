"use client";

import {
  AnimatePresence,
  motion,
  type MotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { useMemo } from "react";

import { ANIMAL_MORPH_FRAMES } from "./animal-morph-data";
import {
  buildPieceTimeline,
  MORPH_INPUT_RANGE,
} from "./animal-morph-keyframes";

interface AnimalMorphVisualProps {
  progress: MotionValue<number>;
  activeIndex: number;
  animalName: string;
  scientificName: string;
}

interface AnimatedPieceProps {
  pieceId: string;
  detail: boolean;
  progress: MotionValue<number>;
}

function AnimatedPiece({ pieceId, detail, progress }: AnimatedPieceProps) {
  const timeline = useMemo(() => buildPieceTimeline(pieceId), [pieceId]);
  const points = useTransform(progress, MORPH_INPUT_RANGE, timeline.points);
  const fill = useTransform(progress, MORPH_INPUT_RANGE, timeline.fills);
  const opacity = useTransform(progress, MORPH_INPUT_RANGE, timeline.opacities);

  return (
    <motion.polygon
      points={points}
      fill={fill}
      opacity={opacity}
      className={detail ? "hidden sm:block" : undefined}
    />
  );
}

export function AnimalMorphVisual({
  progress,
  activeIndex,
  animalName,
  scientificName,
}: AnimalMorphVisualProps) {
  const prefersReducedMotion = useReducedMotion();
  const safeActiveIndex = Math.min(
    Math.max(Number.isFinite(activeIndex) ? Math.trunc(activeIndex) : 0, 0),
    ANIMAL_MORPH_FRAMES.length - 1,
  );
  const activeFrame = ANIMAL_MORPH_FRAMES[safeActiveIndex];

  return (
    <figure className="flex h-full w-full flex-col items-center">
      <svg
        viewBox="0 0 500 500"
        aria-hidden="true"
        focusable="false"
        className="block h-full w-full"
      >
        {prefersReducedMotion ? (
          <AnimatePresence initial={false} mode="wait">
            <motion.g
              key={activeFrame.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {activeFrame.pieces.map((piece) => (
                <polygon
                  key={piece.id}
                  points={piece.points
                    .map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`)
                    .join(" ")}
                  fill={piece.fill}
                  opacity={piece.opacity}
                  className={piece.detail ? "hidden sm:block" : undefined}
                />
              ))}
            </motion.g>
          </AnimatePresence>
        ) : (
          ANIMAL_MORPH_FRAMES[0].pieces.map((piece) => (
            <AnimatedPiece
              key={piece.id}
              pieceId={piece.id}
              detail={piece.detail}
              progress={progress}
            />
          ))
        )}
      </svg>

      <AnimatePresence initial={false} mode="wait">
        <motion.figcaption
          key={`${safeActiveIndex}-${animalName}-${scientificName}`}
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: prefersReducedMotion ? 0 : -6 }}
          transition={{ duration: 0.2 }}
          className="mt-2 text-center"
        >
          <span className="block font-display text-2xl leading-tight text-foreground">
            {animalName}
          </span>
          <span className="mt-1 block font-body text-sm italic text-muted-foreground">
            {scientificName}
          </span>
        </motion.figcaption>
      </AnimatePresence>
    </figure>
  );
}
