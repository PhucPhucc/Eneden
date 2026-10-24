"use client";

import { Hand } from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";

import { INK_SHADOW } from "@/components/ui/journal";
import { cn } from "@/lib/utils";

const RADIUS = 48;

/**
 * Thumb stick: the further it is pushed, the faster the ranger moves, so a
 * light push sneaks. Reports a vector of length 0–1.
 */
export function TouchJoystick({
  label,
  onMove,
}: {
  label: string;
  onMove: (x: number, y: number) => void;
}) {
  const base = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  const update = (clientX: number, clientY: number) => {
    const box = base.current?.getBoundingClientRect();
    if (!box) return;
    let dx = clientX - (box.left + box.width / 2);
    let dy = clientY - (box.top + box.height / 2);
    const length = Math.hypot(dx, dy);
    if (length > RADIUS) {
      dx = (dx / length) * RADIUS;
      dy = (dy / length) * RADIUS;
    }
    setKnob({ x: dx, y: dy });
    onMove(dx / RADIUS, dy / RADIUS);
  };
  const reset = () => {
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };

  return (
    <div
      ref={base}
      role="img"
      aria-label={label}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        update(event.clientX, event.clientY);
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          update(event.clientX, event.clientY);
        }
      }}
      onPointerUp={reset}
      onPointerCancel={reset}
      onLostPointerCapture={reset}
      className="relative size-32 touch-none rounded-full border-2 border-ink/60 bg-paper-card/55 select-none"
    >
      <motion.span
        animate={{ x: knob.x, y: knob.y }}
        transition={{ duration: 0 }}
        className={cn(
          "absolute top-[calc(50%-1.75rem)] left-[calc(50%-1.75rem)] size-14 rounded-full border-2 border-ink bg-accent",
          INK_SHADOW.sm,
        )}
      />
    </div>
  );
}

/** Hold-to-act button for touch screens. */
export function ActionButton({
  label,
  active,
  onHold,
}: {
  label: string;
  /** Something is in reach, so pressing would do something. */
  active: boolean;
  onHold: (held: boolean) => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        onHold(true);
      }}
      onPointerUp={() => onHold(false)}
      onPointerCancel={() => onHold(false)}
      onLostPointerCapture={() => onHold(false)}
      onContextMenu={(event) => event.preventDefault()}
      className={cn(
        "grid size-20 touch-none place-items-center rounded-full border-2 border-ink transition-colors select-none active:translate-y-0.5 active:shadow-none",
        INK_SHADOW.sm,
        active
          ? "bg-primary text-primary-foreground"
          : "bg-paper-card text-ink/70",
      )}
    >
      <Hand className="size-8" aria-hidden />
    </button>
  );
}
