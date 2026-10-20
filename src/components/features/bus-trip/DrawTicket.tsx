"use client";

import { BusIcon, TicketIcon } from "lucide-react";
import { motion } from "motion/react";

import { cn } from "@/lib/utils";

import { TripLeaf } from "./trip-art";

/** Grain and a warm light falloff, so the ticket reads as card stock. */
const TICKET_PAPER =
  "bg-trip-ticket bg-[radial-gradient(120%_80%_at_25%_10%,rgb(255_250_225/0.75),transparent_60%),repeating-linear-gradient(115deg,rgb(73_48_31/0.025)_0_2px,transparent_2px_6px)]";

/** Half-circle bite out of a ticket's edge, in the page colour. */
export function TicketNotch({
  side,
  className,
}: {
  side: "left" | "right";
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "absolute top-1/2 size-[22px] -translate-y-1/2 rounded-full border-2 border-trip-earth bg-trip-cream",
        className,
        side === "left"
          ? "-left-[11px] [clip-path:inset(0_0_0_50%)]"
          : "-right-[11px] [clip-path:inset(0_50%_0_0)]",
      )}
    />
  );
}

/**
 * One face-down ticket on the draw table. `layoutId` lets the picked ticket
 * grow into the reveal card; `tilt` is its resting angle in degrees.
 */
export function DrawTicket({
  index,
  layoutId,
  tilt,
  label,
  disabled,
  onPick,
}: {
  index: number;
  layoutId: string;
  tilt: number;
  label: string;
  disabled: boolean;
  onPick: () => void;
}) {
  return (
    // The float lives on a wrapper so it never fights hover and tap.
    <div
      className="motion-safe:animate-trip-float"
      style={{ animationDelay: `${index * -0.85}s` }}
    >
      <motion.button
        layoutId={layoutId}
        type="button"
        aria-label={label}
        disabled={disabled}
        onClick={onPick}
        initial={{ opacity: 0, y: 28, rotate: 0 }}
        animate={{ opacity: 1, y: 0, rotate: tilt }}
        whileHover={{ y: -6 }}
        whileTap={{ scale: 0.97 }}
        transition={{
          type: "spring",
          stiffness: 320,
          damping: 24,
          delay: 0.15 + index * 0.06,
        }}
        className={cn(
          "group relative block aspect-5/6 w-full cursor-pointer rounded-[20px] border-2 border-trip-earth text-trip-earth shadow-trip transition-shadow duration-300 ease-out",
          "hover:shadow-trip-lift focus-visible:ring-4 focus-visible:ring-trip-green/45 focus-visible:ring-offset-2 focus-visible:ring-offset-trip-cream focus-visible:outline-none",
          "disabled:cursor-default",
          "[@media(max-height:720px)]:aspect-[7/6]",
          TICKET_PAPER,
        )}
      >
        <span className="absolute inset-2.5 flex flex-col items-center justify-center gap-2.5 rounded-[14px] border-2 border-dashed border-trip-earth/35">
          <span className="grid size-14 place-items-center rounded-full bg-trip-ticket-light shadow-trip-soft ring-2 ring-trip-earth/15 transition-transform duration-300 ease-out group-hover:-rotate-6">
            <BusIcon aria-hidden className="size-7" strokeWidth={2.1} />
          </span>
          <TicketIcon
            aria-hidden
            className="size-5 text-trip-earth/55"
            strokeWidth={2}
          />
        </span>
        <TicketNotch side="left" />
        <TicketNotch side="right" />
        <TripLeaf className="absolute bottom-3.5 left-3.5 size-4 -rotate-12 opacity-80" />
        <TripLeaf
          tone="forest"
          className="absolute right-3.5 bottom-3.5 size-4 -scale-x-100 rotate-12 opacity-80"
        />
      </motion.button>
    </div>
  );
}
