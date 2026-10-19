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
import {
  Handwritten,
  INK_SHADOW,
  JournalHeading,
  Polaroid,
  StickerButton,
} from "@/components/ui/journal";
import { cn } from "@/lib/utils";

/** One animal that could have been drawn, as the draw screen shows it. */
export interface DrawCandidate {
  slug: string;
  name: string;
  image: string;
}

/** Face-down tickets on the table; more would not fit a phone. */
const MAX_TICKETS = 5;
const TICKET_TILT = [-9, -4, 2, 6, 10];
/** The roll slows down frame by frame and stops on the drawn animal. */
const ROLL_FRAMES = 14;
const ROLL_FIRST_MS = 60;
const ROLL_SLOWDOWN = 1.15;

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
      <div className="flex flex-col items-center gap-3 text-center">
        <JournalHeading level={1} size="section">
          {t("title")}
        </JournalHeading>
        <p className="max-w-md text-ink/80">
          {t("lead", { count: pool.length })}
        </p>
      </div>

      <div className="flex min-h-[26rem] flex-col items-center justify-center gap-6">
        <AnimatePresence mode="popLayout">
          {phase === "pick" ? (
            <motion.div
              key="tickets"
              className="flex flex-col items-center gap-5"
              exit={{ opacity: 0 }}
            >
              <div className="flex justify-center px-2">
                {Array.from({ length: tickets }, (_, index) => (
                  <motion.button
                    key={index}
                    layoutId={`bus-trip-draw-${index}`}
                    type="button"
                    aria-label={t("pick", { number: index + 1 })}
                    onClick={() => pick(index)}
                    initial={{ opacity: 0, y: 40, rotate: 0 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      rotate: TICKET_TILT[index] ?? 0,
                    }}
                    whileHover={{ y: -14 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ delay: index * 0.07 }}
                    className={cn(
                      "-mx-1 flex h-24 w-16 flex-col items-center justify-center rounded-2xl border-2 border-ink bg-tape p-1.5 sm:h-40 sm:w-28 sm:p-2",
                      "focus-visible:ring-4 focus-visible:ring-primary focus-visible:outline-none",
                      INK_SHADOW.sm,
                    )}
                  >
                    <span className="flex size-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-ink/40">
                      <BusIcon
                        aria-hidden
                        className="size-6 text-ink/80 sm:size-8"
                      />
                      <TicketIcon aria-hidden className="size-5 text-ink/60" />
                    </span>
                  </motion.button>
                ))}
              </div>
              <p className="text-sm font-semibold text-ink/70">{t("hint")}</p>
            </motion.div>
          ) : (
            <motion.div
              key="reveal"
              layoutId={`bus-trip-draw-${picked ?? 0}`}
              className={cn(
                "flex w-[min(18rem,85vw)] flex-col items-center gap-3 rounded-3xl border-2 border-ink bg-paper-card px-5 pt-5 pb-5",
                INK_SHADOW.lg,
              )}
              initial={{ rotate: TICKET_TILT[picked ?? 0] ?? 0 }}
              animate={
                phase === "done"
                  ? { rotate: [0, -3, 0], scale: [1, 1.06, 1] }
                  : { rotate: 0 }
              }
              transition={
                phase === "done"
                  ? { duration: 0.45, ease: "easeOut" }
                  : undefined
              }
            >
              <Polaroid
                aspect="aspect-4/5"
                className="w-44 -rotate-2"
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
                className="min-h-14 text-center text-sm font-semibold text-ink/70"
              >
                {phase === "roll" ? (
                  t("rolling")
                ) : (
                  <>
                    <span className="block text-xs tracking-widest uppercase">
                      {t("result")}
                    </span>
                    <Handwritten size="lg" className="block text-ink">
                      {drawn.name}
                    </Handwritten>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {phase === "done" && (
          <motion.div
            className="flex flex-col items-center gap-3 text-center"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
          >
            <p className="max-w-sm text-ink/80">
              {t("together", { name: drawn.name })}
            </p>
            <StickerButton
              tone="primary"
              size="lg"
              className="min-h-12 text-base"
              onClick={onDone}
            >
              <TicketIcon aria-hidden className="size-5" />
              {t("take")}
            </StickerButton>
          </motion.div>
        )}
      </div>
    </LayoutGroup>
  );
}
