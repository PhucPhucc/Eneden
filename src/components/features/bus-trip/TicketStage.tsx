"use client";

import { BookOpenIcon, MapIcon, TicketIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import Image from "@/components/ui/image";
import {
  Eyebrow,
  Handwritten,
  INK_SHADOW,
  Polaroid,
  stickerButton,
} from "@/components/ui/journal";
import { localize } from "@/lib/locale-text";
import { usePrefetchMapRegions } from "@/lib/queries";
import { cn } from "@/lib/utils";

import { AnimalTicketCard } from "./AnimalTicketCard";
import { ticketCode } from "./bus-trip-labels";
import type { StageProps } from "./stage-props";

const INTRO_MS = 2400;
const TICKET_LAYOUT_ID = "bus-trip-ticket";

/** The ticket drawn for this player, large on arrival. */
function TicketCard({
  name,
  scientificName,
  image,
  code,
  traveler,
}: {
  name: string;
  scientificName: string;
  image: string;
  code: string;
  /** The player, typed before the draw. */
  traveler?: string;
}) {
  const t = useTranslations("busTrip.ticket");
  return (
    <div
      className={cn(
        "relative flex w-[min(20rem,85vw)] flex-col items-center gap-3 rounded-3xl border-2 border-ink bg-paper-card px-6 pt-6 pb-5 text-center",
        INK_SHADOW.lg,
      )}
    >
      <Eyebrow>{t("title")}</Eyebrow>
      <Polaroid
        aspect="aspect-4/5"
        className="w-44 -rotate-2"
        caption={<span className="truncate">{name}</span>}
      >
        <Image
          src={image}
          alt=""
          fill
          sizes="176px"
          className="object-cover"
          priority
        />
      </Polaroid>
      {/* Perforation with punched notches, like a tear-off ticket. */}
      <div aria-hidden className="relative my-1 w-full">
        <div className="border-t-2 border-dashed border-ink/30" />
        <span className="absolute -top-3 -left-9 size-6 rounded-full border-2 border-ink bg-paper" />
        <span className="absolute -top-3 -right-9 size-6 rounded-full border-2 border-ink bg-paper" />
      </div>
      <p className="text-xs font-semibold tracking-widest text-ink/70 uppercase">
        {t("passenger")}
      </p>
      <Handwritten size="lg">{name}</Handwritten>
      <p className="text-sm text-ink/70 italic">{scientificName}</p>
      <p className="flex items-center gap-1 font-mono text-sm font-bold">
        <TicketIcon aria-hidden className="size-4" />
        {t("code", { code })}
      </p>
      {traveler && (
        <p className="line-clamp-2 max-w-full text-sm break-words text-ink/80">
          {t("traveler", { name: traveler })}
        </p>
      )}
    </div>
  );
}

/**
 * Stage 1, after the draw: the ticket is handed over and the animal turns
 * out to be lost. The player finds its "?" on the map, reads its page to the
 * end and agrees there to take it home, which leads on to stage 2.
 */
export function TicketStage({ animal, species, progress, locale }: StageProps) {
  const t = useTranslations("busTrip.ticket");
  const tHunt = useTranslations("busTrip.hunt");
  const reduced = useReducedMotion();
  const name = localize(animal, "name", locale);
  // The map's "?" pins are ready by the time the player gets there.
  usePrefetchMapRegions(!progress.found);
  // Back from the map, the ticket has already been shown.
  const [intro, setIntro] = useState(
    !progress.found && progress.misses === undefined,
  );
  useEffect(() => {
    if (!intro) return;
    const timer = window.setTimeout(() => setIntro(false), INTRO_MS);
    return () => window.clearTimeout(timer);
  }, [intro]);

  const card = {
    name,
    scientificName: animal.scientificName,
    image: species.sprites.standing ?? animal.heroImage,
    code: ticketCode(progress.ticketId),
  };

  return (
    <>
      <AnimatePresence>
        {intro && (
          <motion.button
            key="ticket-intro"
            type="button"
            aria-label={t("tapToContinue")}
            onClick={() => setIntro(false)}
            className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-6 bg-ink/45 p-6 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              layoutId={TICKET_LAYOUT_ID}
              initial={{ scale: 0.4, rotate: -12, y: 120 }}
              animate={{ scale: 1, rotate: 0, y: 0 }}
              transition={{ type: "spring", stiffness: 180, damping: 16 }}
            >
              <TicketCard {...card} traveler={progress.playerName} />
            </motion.div>
            <span className="text-sm font-semibold text-paper">
              {t("tapToContinue")}
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {!intro && (
        <>
          <motion.div
            layoutId={TICKET_LAYOUT_ID}
            transition={{ type: "spring", stiffness: 220, damping: 26 }}
          >
            <AnimalTicketCard
              name={card.name}
              image={species.sprites.avatar ?? card.image}
              code={card.code}
            />
          </motion.div>

          <motion.section
            aria-labelledby="bus-trip-mission"
            className="relative flex flex-col items-center gap-4 overflow-hidden rounded-[24px] border-[1.5px] border-trip-earth/70 bg-trip-card px-5 pt-6 pb-5 text-center font-trip text-trip-earth shadow-trip-soft"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <motion.span
              className="relative block size-36 overflow-hidden rounded-full border-[1.5px] border-trip-earth/20 bg-trip-mint"
              animate={
                reduced || progress.found ? undefined : { rotate: [-3, 3, -3] }
              }
              transition={{
                duration: 1.6,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <Image
                src={
                  species.sprites.avatar ??
                  species.sprites.wrongWay ??
                  card.image
                }
                alt=""
                fill
                sizes="144px"
                className="object-cover"
              />
            </motion.span>
            <h2
              id="bus-trip-mission"
              className="font-trip-display text-2xl leading-tight font-bold text-balance"
            >
              {progress.found
                ? tHunt("foundTitle", { name })
                : tHunt("missionTitle", { name })}
            </h2>
            <p className="max-w-[38ch] text-[15px] leading-relaxed text-trip-earth/85">
              {progress.found
                ? tHunt("missionFound", { name })
                : tHunt("missionBody", { name })}
            </p>
            <Link
              href={
                progress.found
                  ? `/${locale}/animal/${animal.slug}`
                  : `/${locale}/map`
              }
              className={cn(
                stickerButton({ tone: "primary", size: "lg" }),
                "min-h-12 w-full text-base",
              )}
            >
              {progress.found ? (
                <BookOpenIcon aria-hidden className="size-5" />
              ) : (
                <MapIcon aria-hidden className="size-5" />
              )}
              {progress.found ? tHunt("toPage", { name }) : tHunt("toMap")}
            </Link>
          </motion.section>
        </>
      )}
    </>
  );
}
