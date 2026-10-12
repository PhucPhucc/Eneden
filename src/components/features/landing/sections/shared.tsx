"use client";

import {
  animate,
  motion,
  type MotionValue,
  useInView,
  useSpring,
  useTransform,
} from "motion/react";
import {
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

import { COARSE_POINTER_QUERY, useMediaQuery } from "@/hooks/use-media-query";
import type { RedListStatus } from "@/types/region";

export const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

/**
 * Splits text into words for per-word animation, gluing the last two words
 * with a non-breaking space so the final line never holds a lone word.
 */
export function splitWords(text: string) {
  const words = text.split(" ");
  if (words.length < 3) return words;
  const last = words.pop();
  words[words.length - 1] += `\u00A0${last}`;
  return words;
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] sm:mb-5 sm:text-[11px] sm:tracking-[0.22em] text-amber-200/90 backdrop-blur pointer-coarse:bg-black/30 pointer-coarse:backdrop-blur-none">
      <span className="size-1.5 rounded-full bg-amber-300 shadow-[0_0_10px_#fcd34d]" />
      {children}
    </p>
  );
}

/** Pulls its child toward the cursor, springing back on leave. */
export function Magnetic({
  children,
  strength = 0.3,
  className = "",
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const spring = { stiffness: 220, damping: 16, mass: 0.4 };
  const x = useSpring(0, spring);
  const y = useSpring(0, spring);

  function handleMove(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    x.set((event.clientX - (rect.left + rect.width / 2)) * strength);
    y.set((event.clientY - (rect.top + rect.height / 2)) * strength);
  }

  function reset() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

/** Counts up from 0 the first time it scrolls into view. */
export function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, {
      duration: 1.8,
      ease: EASE_OUT_EXPO,
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [inView, value]);

  return <span ref={ref}>{display.toLocaleString()}</span>;
}

/**
 * Touch devices skip animated `filter: blur`: re-blurring text on every
 * scroll frame, over a live 3D scene, is what makes phones stutter.
 */
export function useSharpMotion() {
  return useMediaQuery(COARSE_POINTER_QUERY);
}

/** One word whose opacity (and blur, with a fine pointer) follows scroll. */
function ScrollWord({
  word,
  progress,
  range,
  sharp,
}: {
  word: string;
  progress: MotionValue<number>;
  range: [number, number];
  sharp: boolean;
}) {
  const opacity = useTransform(progress, range, [0.12, 1]);
  const blur = useTransform(progress, range, [6, 0]);
  const filter = useTransform(blur, (value) => `blur(${value}px)`);

  return (
    <motion.span
      // A new element once the pointer is known, so no blur from the
      // hydration render lingers.
      key={sharp ? "sharp" : "blurred"}
      style={sharp ? { opacity } : { opacity, filter }}
      className="mr-[0.25em] inline-block"
    >
      {word}
    </motion.span>
  );
}

export function ScrollRevealText({
  text,
  progress,
  from,
  to,
}: {
  text: string;
  progress: MotionValue<number>;
  from: number;
  to: number;
}) {
  const words = splitWords(text);
  const step = (to - from) / words.length;
  const sharp = useSharpMotion();

  return (
    <>
      {words.map((word, index) => (
        <ScrollWord
          key={`${word}-${index}`}
          word={word}
          progress={progress}
          range={[from + step * index, from + step * (index + 1.5)]}
          sharp={sharp}
        />
      ))}
    </>
  );
}

export const STATUS_STYLES: Record<
  RedListStatus,
  { badge: string; ring: string; glow: string }
> = {
  EX: {
    badge: "bg-zinc-500 text-white",
    ring: "border-zinc-400/50",
    glow: "from-zinc-400/30",
  },
  EW: {
    badge: "bg-zinc-600 text-white",
    ring: "border-zinc-400/50",
    glow: "from-zinc-400/30",
  },
  CR: {
    badge: "bg-red-600 text-white",
    ring: "border-red-500/60",
    glow: "from-red-500/40",
  },
  EN: {
    badge: "bg-orange-500 text-white",
    ring: "border-orange-400/60",
    glow: "from-orange-400/40",
  },
  VU: {
    badge: "bg-amber-400 text-amber-950",
    ring: "border-amber-300/60",
    glow: "from-amber-300/40",
  },
  NT: {
    badge: "bg-lime-400 text-lime-950",
    ring: "border-lime-300/50",
    glow: "from-lime-300/30",
  },
  LC: {
    badge: "bg-emerald-500 text-white",
    ring: "border-emerald-400/50",
    glow: "from-emerald-400/30",
  },
};
