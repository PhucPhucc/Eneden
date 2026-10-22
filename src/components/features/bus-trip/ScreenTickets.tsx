"use client";

import { CheckIcon, TicketIcon } from "lucide-react";
import { motion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef } from "react";

import Image from "@/components/ui/image";
import {
  Chip,
  DASHED_RULE,
  Handwritten,
  Polaroid,
  RubberStamp,
  stampSlam,
  TapeCorners,
  tiltAt,
  TILTS,
} from "@/components/ui/journal";
import type { CompletionRecord } from "@/lib/bus-trip-completion";
import { localize } from "@/lib/locale-text";
import { cn } from "@/lib/utils";
import type { Animal } from "@/types/animal";

import { ScreenCard } from "./ScreenCard";
import { ScreenWetland } from "./ScreenWetland";

/**
 * Tickets in wall order: a scattered grid of paper polaroids over the wetland.
 * The grid scrolls for older tickets and jumps back to the top on each arrival.
 */
export function ScreenTickets({
  wall,
  highlight,
  animalOf,
  className,
}: {
  wall: { record: CompletionRecord; rank?: number }[];
  highlight: string | null;
  animalOf: (slug: string) => Animal | undefined;
  className?: string;
}) {
  const t = useTranslations("busTrip.screen");
  const list = useRef<HTMLUListElement>(null);
  // The newest ticket lands first, so bring it into view if someone scrolled down.
  useEffect(() => {
    if (highlight) list.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, [highlight]);
  return (
    <ScreenCard
      icon={TicketIcon}
      title={t("tickets.title")}
      lead={t("tickets.lead")}
      className={className}
    >
      <ScreenWetland className="absolute inset-0 size-full" />
      {/* layoutScroll keeps the arrival's shared-layout flight right when scrolled. */}
      <motion.ul
        ref={list}
        layoutScroll
        className="relative grid h-full min-h-0 auto-rows-min grid-cols-4 content-start gap-x-5 gap-y-6 overflow-x-hidden overflow-y-auto overscroll-contain px-4 pt-6 pb-4 [scrollbar-gutter:stable] xl:grid-cols-5"
      >
        {wall.length === 0 && (
          <li className="col-span-full justify-self-start rounded-2xl bg-paper-card/90 px-5 py-3 shadow-sm">
            <Handwritten size="lg" tone="muted">
              {t("empty")}
            </Handwritten>
          </li>
        )}
        {wall.map(({ record, rank }, index) => (
          <motion.li
            key={record.ticketId}
            layoutId={`ticket-${record.ticketId}`}
            // Top-aligned so the highlight hugs the frame, not the row height.
            className={cn(
              "relative self-start",
              tiltAt(index, TILTS.scattered),
              record.ticketId === highlight && "z-10 scale-105",
            )}
          >
            <TicketCard
              record={record}
              animal={animalOf(record.animalSlug)}
              rank={rank}
              selected={record.ticketId === highlight}
            />
          </motion.li>
        ))}
      </motion.ul>
    </ScreenCard>
  );
}

/** A passenger's polaroid on the wall; the large one is stamped on arrival. */
export function TicketCard({
  record,
  animal,
  rank,
  large = false,
  selected = false,
}: {
  record: CompletionRecord;
  animal?: Animal;
  /** Leaderboard rank; field trips and low scores have none. */
  rank?: number;
  large?: boolean;
  /** The latest arrival on the wall: outlined and labelled on the frame. */
  selected?: boolean;
}) {
  const t = useTranslations("busTrip.screen");
  const locale = useLocale();
  const name = animal ? localize(animal, "name", locale) : "";
  return (
    <Polaroid
      size={large ? "md" : "sm"}
      aspect="aspect-square"
      aria-current={selected || undefined}
      pins={
        large ? (
          <TapeCorners />
        ) : selected ? (
          <>
            {/* Drawn inside the frame so it hugs the paper, not the list item. */}
            <span
              aria-hidden
              className="pointer-events-none absolute -inset-1.5 z-10 border-4 border-stamp"
            />
            <Chip className="absolute -top-3 left-1/2 z-10 -translate-x-1/2 border-stamp bg-paper-card px-2 py-0.5 text-xs font-bold whitespace-nowrap text-stamp">
              {t("latest")}
            </Chip>
          </>
        ) : undefined
      }
      caption={
        <span className="flex w-full flex-col items-center">
          <span
            className={cn(
              "font-display font-bold text-ink",
              large ? "text-4xl" : "text-lg",
            )}
          >
            {!large && rank
              ? t("rankTicket", { rank, number: record.ticketNo })
              : t("ticketNo", { number: record.ticketNo })}
          </span>
          <span
            className={cn(
              "truncate text-ink/70",
              large ? "text-2xl" : "text-xs",
            )}
          >
            {large ? `${name} · ${t(`via.${record.via}`)}` : name}
          </span>
          {large && record.score !== undefined && (
            <span className="font-display text-3xl font-bold text-stamp tabular-nums">
              {rank
                ? t("rankScore", { rank, score: record.score })
                : t("points", { score: record.score })}
            </span>
          )}
          {record.pledge && (
            <figure
              aria-label={t("pledged")}
              className={cn(
                "mt-1 flex w-full flex-col border-t-2 pt-1 text-left whitespace-normal text-ink",
                DASHED_RULE,
                large ? "gap-1 text-xl" : "text-[0.65rem] leading-tight",
              )}
            >
              <blockquote
                className={cn(
                  "font-cute break-words",
                  !large && "line-clamp-4",
                )}
              >
                {t("pledgeQuote", { text: record.pledge.text })}
              </blockquote>
              <figcaption className="self-end truncate font-cute text-ink/80">
                {t("signedBy", { name: record.pledge.name })}
              </figcaption>
            </figure>
          )}
        </span>
      }
    >
      {animal && (
        <Image
          src={animal.heroImage}
          alt=""
          fill
          sizes={large ? "416px" : "160px"}
          className="object-cover"
        />
      )}
      {large && (
        <motion.span {...stampSlam(-12)} className="absolute right-3 bottom-3">
          <RubberStamp size="lg" className="bg-paper-card/80">
            <CheckIcon aria-hidden className="size-5" />
            <span className="px-1 text-[0.6rem] leading-tight font-bold uppercase">
              {t("arrived")}
            </span>
          </RubberStamp>
        </motion.span>
      )}
    </Polaroid>
  );
}
