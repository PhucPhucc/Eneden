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

/** Stage 1, after the draw: the ticket is handed over, then the animal chats with the player. */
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
  // Back mid-chat (a reload), the ticket has already been shown.
  const [intro, setIntro] = useState(asked.length === 0);
  const exploreAnimal = useUserStore((state) => state.exploreAnimal);

  // The species counts as explored once the whole chat is read.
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
              <TicketCard {...card} traveler={progress.playerName} />
            </motion.div>
            <span className="text-sm font-semibold text-paper">
              {t("tapToContinue")}
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {!intro && (
        // Messenger-like: the ticket strip, the chat and the button share the
        // screen below the header, so the question chips are never off-screen
        // and only the message log scrolls. Grid rows (not nested flex) so the
        // chat gets a definite height in Safari too; `vh` is the fallback for
        // browsers without `svh`.
        <div className="grid min-h-[28rem] grid-rows-[auto_minmax(0,1fr)] gap-3 [height:calc(100vh-11.5rem)] supports-[height:100svh]:h-[calc(100svh-11.5rem)] sm:[height:calc(100vh-13rem)] sm:supports-[height:100svh]:h-[calc(100svh-13rem)]">
          <motion.div
            className="shrink-0"
            layoutId={TICKET_LAYOUT_ID}
            transition={{ type: "spring", stiffness: 220, damping: 26 }}
          >
            <AnimalTicketCard
              name={card.name}
              image={species.sprites.avatar ?? card.image}
              code={card.code}
            />
          </motion.div>

          <motion.div
            className="grid min-h-0 grid-rows-[minmax(0,1fr)]"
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

          {done && (
            <motion.div
              className="flex shrink-0 flex-col gap-3"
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
            </motion.div>
          )}
        </div>
      )}
    </>
  );
}
