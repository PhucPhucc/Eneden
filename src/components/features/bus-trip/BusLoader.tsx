"use client";

import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";

import Image from "@/components/ui/image";
import { BUS_TRIP_BUS_SIDE } from "@/data/bus-trip";
import { cn } from "@/lib/utils";

import { TRIP_FONTS } from "./trip-fonts";

/** Start delays (seconds) of the exhaust puffs, staggered over one loop. */
const PUFFS = [0, 0.4, 0.8];

/**
 * Loading state for the event pages: the Eneden bus rumbling along a road,
 * puffing exhaust from its tail. Still under reduced motion.
 */
export function BusLoader({
  large = false,
  className,
}: {
  /** The TV wall, read from across the room. */
  large?: boolean;
  className?: string;
}) {
  const t = useTranslations("busTrip.states");
  const reduced = useReducedMotion();

  return (
    <div
      role="status"
      className={cn("flex flex-col items-center gap-4", className)}
    >
      <div
        aria-hidden
        className={cn("relative", large ? "w-[30rem] max-w-full" : "w-72")}
      >
        {/* The bus faces right; the room on its left is for the smoke. */}
        <div className="relative ml-auto w-[78%]">
          {!reduced &&
            PUFFS.map((delay) => (
              <motion.span
                key={delay}
                className="absolute top-[68%] left-[5%] aspect-square w-[11%] rounded-full border-2 border-trip-earth/25 bg-trip-silver"
                initial={{ x: 0, y: 0, scale: 0.3, opacity: 0 }}
                animate={{
                  x: ["0%", "-320%"],
                  y: ["0%", "-140%"],
                  scale: [0.3, 1.5],
                  opacity: [0, 0.9, 0],
                }}
                transition={{
                  duration: 1.2,
                  delay,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
              />
            ))}
          <motion.div
            className="relative aspect-[960/587]"
            animate={reduced ? undefined : { y: [0, -4, 0] }}
            transition={{ duration: 0.4, repeat: Infinity, ease: "easeInOut" }}
          >
            <Image
              src={BUS_TRIP_BUS_SIDE.src}
              alt=""
              fill
              priority
              sizes={large ? "374px" : "225px"}
              className="object-contain"
            />
          </motion.div>
        </div>
        {/* Road with lane dashes sliding back under the bus. */}
        <div className="relative -mt-1 h-3 rounded-full bg-trip-earth/80">
          <motion.div
            className="absolute inset-x-2 top-[5px] h-0.5 bg-[repeating-linear-gradient(90deg,var(--color-trip-sun)_0_14px,transparent_14px_32px)]"
            animate={
              reduced ? undefined : { backgroundPositionX: ["0px", "-32px"] }
            }
            transition={{ duration: 0.35, repeat: Infinity, ease: "linear" }}
          />
        </div>
      </div>
      <p
        className={cn(
          "font-trip font-semibold text-trip-earth",
          large ? "text-4xl" : "text-lg",
        )}
      >
        {t("loading")}
      </p>
    </div>
  );
}

/** Full-screen loader for the first load, before the page has its own frame. */
export function BusLoadingScreen({ large = false }: { large?: boolean }) {
  return (
    <div
      className={cn(
        TRIP_FONTS,
        "grid min-h-svh place-items-center bg-trip-cream px-4",
      )}
    >
      <BusLoader large={large} />
    </div>
  );
}
