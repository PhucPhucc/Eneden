"use client";

import { BusIcon, TicketIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import Image from "@/components/ui/image";
import {
  Eyebrow,
  Handwritten,
  INK_SHADOW,
  Polaroid,
  StickerButton,
} from "@/components/ui/journal";
import { openQuestions } from "@/lib/bus-trip";
import { localize } from "@/lib/locale-text";
import { cn } from "@/lib/utils";
import { useUserStore } from "@/store/userStore";

import { AnimalChat } from "./AnimalChat";
import { ticketCode } from "./bus-trip-labels";
import type { StageProps } from "./stage-props";

const INTRO_MS = 2400;
const TICKET_LAYOUT_ID = "bus-trip-ticket";

/** The ticket drawn for this player: large on arrival, then a header strip. */
function TicketCard({
  name,
  scientificName,
  image,
  code,
  compact,
}: {
  name: string;
  scientificName: string;
  image: string;
  code: string;
  compact: boolean;
}) {
  const t = useTranslations("busTrip.ticket");
  if (compact)
    return (
      <div
        className={cn(
          "flex items-center gap-3 rounded-2xl border-2 border-ink bg-paper-card p-2 pr-4",
          INK_SHADOW.sm,
        )}
      >
        <span className="relative size-12 shrink-0 overflow-hidden rounded-xl">
          <Image
            src={image}
            alt=""
            fill
            sizes="48px"
            className="object-cover"
          />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold">{name}</span>
          <span className="flex items-center gap-1 text-xs text-ink/70">
            <TicketIcon aria-hidden className="size-3.5" />
            {t("code", { code })}
          </span>
        </span>
        <span className="rounded-full bg-tape px-2 py-0.5 text-xs font-bold tracking-wide uppercase">
          {t("label")}
        </span>
      </div>
    );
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
    </div>
  );
}

/** Stage 1: the ticket is handed over, then the animal chats with the player. */
export function TicketStage({
  animal,
  species,
  progress,
  locale,
  onUpdate,
}: StageProps) {
  const t = useTranslations("busTrip.ticket");
  const name = localize(animal, "name", locale);
  const asked = progress.asked ?? [];
  const done = openQuestions(species.chat, asked).length === 0;
  // Returning players (or the field flow coming back after table 4) skip the show.
  const [intro, setIntro] = useState(asked.length === 0);
  const exploreAnimal = useUserStore((state) => state.exploreAnimal);

  // The species counts as explored once the whole chat is read; the unlock
  // toast then lands by the buttons instead of over the question chips.
  useEffect(() => {
    if (!done) return;
    exploreAnimal({
      animalSlug: animal.slug,
      name: { vi: animal.nameVi, en: animal.nameEn },
    });
  }, [done, animal.slug, animal.nameVi, animal.nameEn, exploreAnimal]);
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
              <TicketCard {...card} compact={false} />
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
            <TicketCard {...card} compact />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <AnimalChat
              animal={animal}
              species={species}
              asked={asked}
              locale={locale}
              onAsk={(next) => onUpdate({ asked: next })}
            />
          </motion.div>
        </>
      )}

      {!intro && done && (
        <motion.div
          className="flex flex-col gap-3"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <StickerButton
            tone="primary"
            size="lg"
            className="min-h-12 text-base"
            onClick={() => onUpdate({ stage: "stop" })}
          >
            <BusIcon aria-hidden className="size-5" />
            {t("toStop")}
          </StickerButton>
          <StickerButton
            size="lg"
            className="min-h-12"
            onClick={() => onUpdate({ stage: "arrival", via: "field" })}
          >
            {t("fieldDone")}
          </StickerButton>
          <p className="text-center text-sm text-ink/70">{t("fieldNote")}</p>
        </motion.div>
      )}
    </>
  );
}
