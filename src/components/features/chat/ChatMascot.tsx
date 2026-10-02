"use client";

import { useAnimate } from "motion/react";
import {
  type Ref,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

import { cn } from "@/lib/utils";

// Adapted from the page-mascot skill (nilbuild/page-mascot): two 3x3 sprite
// sheets, one of head directions and one of expressions, swapped by
// background-position. Source sheets live in characters/eneden-deer/.

const DIRECTIONS = [
  "up-left",
  "up",
  "up-right",
  "left",
  "center",
  "right",
  "down-left",
  "down",
  "down-right",
] as const;

const REACTIONS = [
  "blink",
  "heart",
  "sparkle",
  "surprised",
  "starstruck",
  "bashful",
  "sleepy",
  "dizzy",
  "delighted",
] as const;

export type MascotDirection = (typeof DIRECTIONS)[number];
export type MascotReaction = (typeof REACTIONS)[number];

// Clockwise from the right, matching atan2 with y pointing down.
const CLOCKWISE: MascotDirection[] = [
  "right",
  "down-right",
  "down",
  "down-left",
  "left",
  "up-left",
  "up",
  "up-right",
];
const SECTOR = (Math.PI * 2) / CLOCKWISE.length;
const HYSTERESIS = 0.12;
const DEAD_ZONE = 70;

const PAYOFFS: MascotReaction[] = ["heart", "sparkle", "delighted"];
const BOOP_PAYOFF_MS = 120;
const BOOP_END_MS = 560;
const SQUASH_S = 0.42;
const DIZZY_AFTER = 4;
const DIZZY_WINDOW_MS = 1600;
const DIZZY_END_MS = 1100;

// Static class names so Tailwind can see every cell position.
const CELL_POSITION = [
  "bg-position-[0%_0%]",
  "bg-position-[50%_0%]",
  "bg-position-[100%_0%]",
  "bg-position-[0%_50%]",
  "bg-position-[50%_50%]",
  "bg-position-[100%_50%]",
  "bg-position-[0%_100%]",
  "bg-position-[50%_100%]",
  "bg-position-[100%_100%]",
] as const;

const LAYER = "absolute inset-0 bg-size-[300%_300%] bg-no-repeat";

export type ChatMascotHandle = {
  boop: () => void;
};

type ChatMascotProps = {
  className?: string;
  /** Overrides the cursor-tracked head direction. */
  direction?: MascotDirection;
  /** Expression to hold while no boop is playing. */
  reaction?: MascotReaction | null;
  ref?: Ref<ChatMascotHandle>;
  /** Turn the head toward the pointer. Off for small repeated avatars. */
  track?: boolean;
};

export function ChatMascot({
  className,
  direction,
  reaction = null,
  ref,
  track = true,
}: ChatMascotProps) {
  const [squashRef, animate] = useAnimate<HTMLSpanElement>();
  const timersRef = useRef<number[]>([]);
  const boopsRef = useRef({ count: 0, at: 0 });
  const dizzyUntilRef = useRef(0);
  const [trackedDirection, setTrackedDirection] =
    useState<MascotDirection>("center");
  const [boopReaction, setBoopReaction] = useState<MascotReaction | null>(null);

  useEffect(() => {
    if (!track) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return;
    }

    let sector = -1;
    let pointer: { x: number; y: number } | null = null;

    const aim = () => {
      const element = squashRef.current;
      if (!element || !pointer) return;

      const box = element.getBoundingClientRect();
      const dx = pointer.x - (box.left + box.width / 2);
      const dy = pointer.y - (box.top + box.height / 2);

      if (Math.hypot(dx, dy) < DEAD_ZONE) {
        sector = -1;
        setTrackedDirection("center");
        return;
      }

      // Hold the current sector until the pointer is well past its edge.
      const angle = Math.atan2(dy, dx);
      if (
        sector !== -1 &&
        Math.abs(wrapAngle(angle - sector * SECTOR)) < SECTOR / 2 + HYSTERESIS
      ) {
        return;
      }

      sector =
        (Math.round(angle / SECTOR) + CLOCKWISE.length) % CLOCKWISE.length;
      setTrackedDirection(CLOCKWISE[sector]);
    };

    const handlePointerMove = (event: PointerEvent) => {
      pointer = { x: event.clientX, y: event.clientY };
      aim();
    };

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    window.addEventListener("scroll", aim, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("scroll", aim);
    };
  }, [squashRef, track]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => timers.forEach(window.clearTimeout);
  }, []);

  useImperativeHandle(ref, () => ({
    boop: () => {
      // Once dizzy, it stays dizzy until it wears off; extra boops are ignored.
      const now = Date.now();
      if (now < dizzyUntilRef.current) return;

      timersRef.current.forEach(window.clearTimeout);
      timersRef.current = [];

      const later = (ms: number, next: MascotReaction | null) => {
        timersRef.current.push(
          window.setTimeout(() => setBoopReaction(next), ms),
        );
      };

      const boops = boopsRef.current;
      boops.count = now - boops.at < DIZZY_WINDOW_MS ? boops.count + 1 : 1;
      boops.at = now;

      if (boops.count >= DIZZY_AFTER) {
        boops.count = 0;
        dizzyUntilRef.current = now + DIZZY_END_MS;
        setBoopReaction("dizzy");
        later(DIZZY_END_MS, null);
      } else {
        setBoopReaction("blink");
        later(BOOP_PAYOFF_MS, PAYOFFS[(boops.count - 1) % PAYOFFS.length]);
        later(BOOP_END_MS, null);
      }

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }

      if (squashRef.current) {
        void animate(
          squashRef.current,
          {
            scaleX: [1, 1.1, 0.95, 1.03, 1],
            scaleY: [1, 0.86, 1.08, 0.97, 1],
          },
          { duration: SQUASH_S, times: [0, 0.18, 0.45, 0.72, 1] },
        );
      }
    },
  }));

  const shownReaction = boopReaction ?? reaction;
  const shownDirection = direction ?? trackedDirection;

  return (
    <span
      aria-hidden="true"
      className={cn("relative block select-none", className)}
    >
      <span
        ref={squashRef}
        className="relative block size-full origin-[50%_78%]"
      >
        <span
          className={cn(
            LAYER,
            "bg-[url(/mascots/eneden-deer-directions.webp)]",
            CELL_POSITION[DIRECTIONS.indexOf(shownDirection)],
            shownReaction && "opacity-0",
          )}
        />
        {/* Always mounted so the sheet is fetched up front, never on the first boop. */}
        <span
          className={cn(
            LAYER,
            "bg-[url(/mascots/eneden-deer-reactions.webp)]",
            CELL_POSITION[REACTIONS.indexOf(shownReaction ?? "blink")],
            !shownReaction && "opacity-0",
          )}
        />
      </span>
    </span>
  );
}

function wrapAngle(angle: number) {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}
