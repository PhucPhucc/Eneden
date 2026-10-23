"use client";

import { BusIcon, TicketIcon } from "lucide-react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
} from "motion/react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import Image from "@/components/ui/image";
import { Polaroid } from "@/components/ui/journal";
import { cn } from "@/lib/utils";

import { BusStationScenery } from "./BusStationScenery";
import { DrawTicket, TicketNotch } from "./DrawTicket";
import { TitleBanner, TripLeaf, TripSpark } from "./trip-art";

/** One animal that could have been drawn, as the draw screen shows it. */
export interface DrawCandidate {
  slug: string;
  name: string;
  image: string;
}

/** Face-down tickets on the table, laid out as a 2×2 grid. */
const MAX_TICKETS = 4;
const TICKET_TILT = [-3, 2, 3, -2];
/** The roll slows down frame by frame and stops on the drawn animal. */
const ROLL_FRAMES = 14;
const ROLL_FIRST_MS = 60;
const ROLL_SLOWDOWN = 1.15;
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

type Phase = "pick" | "roll" | "done";

/**
 * Before stage 1: the player picks one of the face-down tickets and the
 * photos roll until they stop on the animal already drawn for this ticket.
 * The pick is only the gesture; the animal was drawn (and saved) before.
 */
export function DrawStage({
  pool,
  drawnSlug,
  onDone,
}: {
  pool: DrawCandidate[];
  drawnSlug: string;
  onDone: () => void;
}) {
  const t = useTranslations("busTrip.draw");
  const reduced = useReducedMotion();
  const [picked, setPicked] = useState<number | null>(null);
  const drawnIndex = Math.max(
    0,
    pool.findIndex((entry) => entry.slug === drawnSlug),
  );
  // Counts down to 0, which is the drawn animal.
  const [framesLeft, setFramesLeft] = useState(0);
  const phase: Phase =
    picked === null ? "pick" : framesLeft > 0 ? "roll" : "done";
  const shown =
    pool[
      (((drawnIndex - framesLeft) % pool.length) + pool.length) % pool.length
    ];
  const drawn = pool[drawnIndex];
  const tickets = Math.min(Math.max(pool.length, 1), MAX_TICKETS);

  const pick = (index: number) => {
    setPicked(index);
    setFramesLeft(reduced || pool.length < 2 ? 0 : ROLL_FRAMES - 1);
  };

  useEffect(() => {
    if (framesLeft === 0) return;
    const step = ROLL_FRAMES - 1 - framesLeft;
    const timer = window.setTimeout(
      () => setFramesLeft((left) => left - 1),
      ROLL_FIRST_MS * ROLL_SLOWDOWN ** step,
    );
    return () => window.clearTimeout(timer);
  }, [framesLeft]);

  if (!drawn) return null;
  return (
    <LayoutGroup>
      <motion.header
        className="flex flex-col items-center gap-4 text-center font-trip"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE_OUT }}
      >
        <TitleBanner>{t("title")}</TitleBanner>
        <p
          className={cn(
            "max-w-[34ch] text-[0.95rem] leading-relaxed text-balance text-trip-muted",
            // Short phones: once a ticket is picked, make room for the reveal.
            phase !== "pick" && "[@media(max-height:760px)]:hidden",
          )}
        >
          {t("lead", { count: pool.length })}
        </p>
      </motion.header>

      <div className="relative z-10 flex min-h-[20rem] flex-col items-center justify-center gap-4 font-trip">
        <AnimatePresence mode="popLayout">
          {phase === "pick" ? (
            <motion.div
              key="tickets"
              className="flex w-full flex-col items-center gap-5"
              exit={{ opacity: 0 }}
            >
              <div className="grid w-full max-w-[20rem] grid-cols-2 gap-3.5 px-3 sm:max-w-[22rem] sm:gap-5">
                {Array.from({ length: tickets }, (_, index) => (
                  <DrawTicket
                    key={index}
                    index={index}
                    layoutId={`bus-trip-draw-${index}`}
                    tilt={TICKET_TILT[index] ?? 0}
                    label={t("pick", { number: index + 1 })}
                    // One pick only: the other tickets go dead while they leave.
                    disabled={picked !== null}
                    onPick={() => pick(index)}
                  />
                ))}
              </div>
              <p className="flex items-center gap-2.5 text-sm font-semibold text-trip-muted">
                <TripSpark
                  flip
                  className="h-3.5 w-4 motion-safe:animate-trip-breathe"
                />
                {t("hint")}
                <TripSpark className="h-3.5 w-4 motion-safe:animate-trip-breathe" />
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="reveal"
              layoutId={`bus-trip-draw-${picked ?? 0}`}
              className="relative flex w-[min(18rem,85vw)] flex-col items-center gap-3 rounded-[24px] border-2 border-trip-earth bg-trip-card px-5 pb-5 text-trip-earth shadow-trip-lift"
              style={{ transformPerspective: 900 }}
              // The ticket turns over as it grows into the reveal card.
              initial={{ rotate: TICKET_TILT[picked ?? 0] ?? 0, rotateY: -90 }}
              animate={
                phase === "done"
                  ? { rotate: [0, -3, 0], scale: [1, 1.06, 1], rotateY: 0 }
                  : { rotate: 0, rotateY: 0 }
              }
              transition={
                phase === "done"
                  ? { duration: 0.45, ease: "easeOut" }
                  : { duration: 0.4, ease: EASE_OUT }
              }
            >
              <span
                aria-hidden
                className="-mx-5 flex h-11 items-center justify-center gap-2 self-stretch rounded-t-[22px] border-b-2 border-dashed border-trip-earth/30 bg-trip-ticket"
              >
                <TripLeaf className="size-4 -scale-x-100" />
                <BusIcon className="size-5" strokeWidth={2.2} />
                <TripLeaf tone="forest" className="size-4" />
              </span>
              <TicketNotch side="left" className="top-11" />
              <TicketNotch side="right" className="top-11" />
              <Polaroid
                aspect="aspect-4/5"
                // Smaller on short phones so "Take the ticket" stays on screen.
                className="mt-1 w-44 -rotate-2 [@media(max-height:700px)]:w-24 [@media(min-height:701px)_and_(max-height:760px)]:w-32"
                caption={
                  <span className="truncate">
                    {phase === "done" ? drawn.name : shown.name}
                  </span>
                }
              >
                {/* Every photo is mounted so the roll never waits on a download. */}
                {pool.map((entry) => (
                  <Image
                    key={entry.slug}
                    src={entry.image}
                    alt=""
                    fill
                    sizes="176px"
                    className={cn(
                      "object-cover",
                      (phase === "done" ? drawn : shown).slug === entry.slug
                        ? "opacity-100"
                        : "opacity-0",
                      phase === "roll" && "blur-[1px]",
                    )}
                  />
                ))}
              </Polaroid>
              <div
                role="status"
                className="min-h-14 text-center text-sm font-semibold text-trip-muted"
              >
                {phase === "roll" ? (
                  t("rolling")
                ) : (
                  <>
                    <span className="block text-xs tracking-[0.12em] uppercase">
                      {t("result")}
                    </span>
                    <span className="block font-trip-display text-[1.75rem] leading-tight font-extrabold text-balance text-trip-earth">
                      {drawn.name}
                    </span>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {phase === "done" && (
          <motion.div
            className="flex flex-col items-center gap-4 text-center"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.35, ease: EASE_OUT }}
          >
            <p className="max-w-[30ch] leading-relaxed text-pretty text-trip-earth/85">
              {t("together", { name: drawn.name })}
            </p>
            <button
              type="button"
              onClick={onDone}
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-trip-green px-6 text-base font-bold text-trip-cream shadow-trip transition-[background-color,scale,box-shadow] duration-200 ease-out hover:bg-trip-forest hover:shadow-trip-lift focus-visible:ring-4 focus-visible:ring-trip-green/40 focus-visible:ring-offset-2 focus-visible:ring-offset-trip-cream focus-visible:outline-none active:scale-[0.97]"
            >
              <TicketIcon aria-hidden className="size-5" />
              {t("take")}
            </button>
          </motion.div>
        )}
      </div>

      <BusStationScenery
        stopLabel={t("stopSign")}
        className="-mx-4 mt-auto h-[clamp(7.5rem,18svh,12.5rem)] sm:mask-x-from-85% [@media(max-height:720px)]:h-28"
      />
    </LayoutGroup>
  );
}
