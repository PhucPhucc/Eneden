"use client";

import { MessageCircleIcon, TrophyIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef } from "react";

import Image from "@/components/ui/image";
import type { LeaderboardEntry } from "@/lib/bus-trip-completion";
import { localize } from "@/lib/locale-text";
import { cn } from "@/lib/utils";
import type { Animal } from "@/types/animal";
import type { BusTripChatEntry } from "@/types/bus-trip";

import { ScreenCard } from "./ScreenCard";

/** Gold, silver and bronze badges; the rest stay plain. */
const MEDAL: Record<number, string> = {
  1: "bg-trip-sun text-trip-earth ring-trip-earth/25",
  2: "bg-trip-silver text-trip-earth ring-trip-earth/20",
  3: "bg-trip-bronze text-trip-earth ring-trip-earth/20",
};

/**
 * Every fetched road score, scrolling; the latest arrival is marked and
 * scrolled into view.
 */
export function ScreenLeaderboard({
  board,
  highlight,
  animalOf,
}: {
  board: LeaderboardEntry[];
  highlight: string | null;
  animalOf: (slug: string) => Animal | undefined;
}) {
  const t = useTranslations("busTrip.screen");
  const list = useRef<HTMLOListElement>(null);
  const latest = board.find((entry) => entry.record.ticketId === highlight);

  // Centre the latest arrival in the list without scrolling the page itself.
  useEffect(() => {
    const container = list.current;
    const row = highlight
      ? container?.querySelector<HTMLElement>(`[data-ticket="${highlight}"]`)
      : null;
    if (!container || !row) return;
    container.scrollTo({
      top: row.offsetTop - (container.clientHeight - row.offsetHeight) / 2,
      behavior: "smooth",
    });
  }, [highlight]);

  return (
    <ScreenCard
      icon={TrophyIcon}
      title={t("leaderboard")}
      tone="plain"
      className="flex-1"
      bodyClassName="overflow-hidden"
    >
      {board.length === 0 ? (
        <p className="m-2.5 px-2 py-3 font-trip-display text-xl font-bold text-trip-earth/70">
          {t("leaderboardEmpty")}
        </p>
      ) : (
        <motion.ol
          ref={list}
          layoutScroll
          className="relative flex h-full flex-col gap-1.5 overflow-y-auto overscroll-contain p-2.5 [scrollbar-gutter:stable]"
        >
          {board.map((entry) => (
            <LeaderboardRow
              key={entry.record.ticketId}
              entry={entry}
              animal={animalOf(entry.record.animalSlug)}
              highlighted={entry === latest}
            />
          ))}
        </motion.ol>
      )}
    </ScreenCard>
  );
}

function LeaderboardRow({
  entry: { record, rank },
  animal,
  highlighted,
}: {
  entry: LeaderboardEntry;
  animal?: Animal;
  highlighted: boolean;
}) {
  const t = useTranslations("busTrip.screen");
  const locale = useLocale();
  const animalName = animal ? localize(animal, "name", locale) : "";
  return (
    <motion.li
      layout
      data-ticket={record.ticketId}
      aria-current={highlighted || undefined}
      initial={{ opacity: 0, x: 16 }}
      animate={
        highlighted
          ? { opacity: 1, x: 0, scale: [1, 1.04, 1] }
          : { opacity: 1, x: 0, scale: 1 }
      }
      transition={
        highlighted ? { duration: 1.2, repeat: 2 } : { duration: 0.35 }
      }
      className={cn(
        "flex shrink-0 items-center gap-2.5 rounded-2xl px-2.5 py-1.5 transition-colors",
        rank === 1
          ? "bg-trip-sun/55"
          : "odd:bg-trip-mint/45 hover:bg-trip-mint",
        highlighted && "ring-3 ring-trip-berry",
      )}
    >
      <span
        aria-label={t("rank", { rank })}
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-full text-lg font-extrabold tabular-nums ring-2",
          MEDAL[rank] ?? "bg-trip-card text-trip-forest ring-trip-forest/20",
        )}
      >
        {rank}
      </span>
      <span className="relative size-10 shrink-0 overflow-hidden rounded-full bg-trip-mint ring-2 ring-trip-card">
        {animal && (
          <Image
            src={animal.heroImage}
            alt=""
            fill
            sizes="40px"
            className="object-cover"
          />
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col leading-tight">
        <span className="truncate text-[1.05rem] font-bold text-trip-earth">
          {record.pledge?.name ?? t("ticketNo", { number: record.ticketNo })}
        </span>
        <span className="truncate text-sm text-trip-earth/70">
          {record.pledge
            ? `${t("ticketNo", { number: record.ticketNo })} · ${animalName}`
            : animalName}
        </span>
      </span>
      <span className="shrink-0 text-lg font-extrabold text-trip-forest tabular-nums">
        {t("points", { score: record.score ?? 0 })}
      </span>
    </motion.li>
  );
}

/** While nobody is arriving, the side panel takes turns with the animals' Q&A. */
export function ScreenIdleSpecies({
  animal,
  entry,
  locale,
}: {
  animal: Animal;
  entry: BusTripChatEntry;
  locale: string;
}) {
  return (
    <ScreenCard
      icon={MessageCircleIcon}
      title={localize(animal, "name", locale)}
      tone="plain"
      className="flex-1"
      bodyClassName="overflow-hidden p-3"
      action={
        <span className="relative size-12 shrink-0 overflow-hidden rounded-full bg-trip-mint ring-2 ring-trip-sun">
          <Image
            src={animal.heroImage}
            alt=""
            fill
            sizes="48px"
            className="object-cover"
          />
        </span>
      }
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={`${animal.slug}-${entry.id}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="flex flex-col gap-3"
        >
          <p className="max-w-[85%] self-end rounded-3xl rounded-br-md bg-trip-forest px-4 py-2.5 text-base leading-snug font-semibold text-trip-cream">
            {localize(entry, "question", locale)}
          </p>
          {/* Full width, no clamp: the longest answers run about 220 characters. */}
          <p className="rounded-3xl rounded-bl-md bg-trip-mint px-4 py-2.5 text-base leading-snug text-trip-earth">
            {localize(entry, "answer", locale)}
          </p>
        </motion.div>
      </AnimatePresence>
    </ScreenCard>
  );
}
