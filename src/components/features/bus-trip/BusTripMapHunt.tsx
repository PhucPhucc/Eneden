"use client";

import { ArrowLeftIcon, BookOpenIcon, LocateFixedIcon } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import Image from "@/components/ui/image";
import { busTripPath } from "@/data/bus-trip";
import { cn } from "@/lib/utils";

import { TRIP_FONTS } from "./trip-fonts";

const PILL =
  "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full px-3.5 text-sm font-bold transition-[background-color,scale] duration-200 focus-visible:ring-4 focus-visible:ring-trip-green/40 focus-visible:outline-none active:scale-[0.97]";

/**
 * Stage 1 on the map, at the top on phones so the chat bubble and the unlock
 * toasts at the bottom never cover it: who to find, how the search is going, the hint once
 * enough other pins were opened, and the way back to the bus trip.
 */
export function BusTripMapHunt({
  locale,
  eventCode,
  animalSlug,
  name,
  image,
  found,
  misses,
  hinting,
  onShowHint,
}: {
  locale: string;
  eventCode: string;
  animalSlug: string;
  /** Unknown when the animal has no pin on the map. */
  name?: string;
  image?: string;
  found: boolean;
  misses: number;
  hinting: boolean;
  onShowHint: () => void;
}) {
  const t = useTranslations("busTrip.hunt");
  const reduced = useReducedMotion();
  const label = name ?? animalSlug;
  return (
    <motion.section
      aria-label={t("bannerLabel")}
      className={cn(
        TRIP_FONTS,
        "absolute inset-x-3 top-3 z-30 mx-auto flex max-w-md flex-col gap-2.5 rounded-[22px] border-[1.5px] border-trip-earth/70 bg-trip-card/95 p-3 font-trip text-trip-earth shadow-trip backdrop-blur sm:top-auto sm:bottom-6",
      )}
      initial={reduced ? false : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 220, damping: 22 }}
    >
      <div className="flex items-center gap-3">
        {image && (
          <span className="relative size-14 shrink-0 overflow-hidden rounded-2xl border-[1.5px] border-trip-earth/15 bg-trip-mint">
            <Image
              src={image}
              alt=""
              fill
              sizes="56px"
              className="object-cover"
            />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-extrabold tracking-[0.12em] text-trip-muted uppercase">
            {t("bannerLabel")}
          </p>
          <p className="truncate font-trip-display text-lg leading-tight font-bold">
            {found
              ? t("foundTitle", { name: label })
              : t("find", { name: label })}
          </p>
          <p className="text-xs text-trip-muted" aria-live="polite">
            {found
              ? t("missionFound", { name: label })
              : misses > 0
                ? t("misses", { count: misses })
                : t("tapPins")}
          </p>
        </div>
      </div>
      {hinting && !found && (
        <p className="rounded-xl bg-trip-ticket-light px-3 py-2 text-sm font-semibold">
          {t("hint", { name: label })}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={busTripPath(locale, eventCode)}
          className={cn(
            PILL,
            "border-2 border-trip-earth/70 bg-trip-card hover:bg-trip-ticket-light",
          )}
        >
          <ArrowLeftIcon aria-hidden className="size-4" />
          {t("backToTrip")}
        </Link>
        {found || !name ? (
          <Link
            href={`/${locale}/animal/${animalSlug}`}
            className={cn(
              PILL,
              "ml-auto bg-trip-green text-trip-cream hover:bg-trip-forest",
            )}
          >
            <BookOpenIcon aria-hidden className="size-4" />
            {t("toPage", { name: label })}
          </Link>
        ) : (
          hinting && (
            <button
              type="button"
              onClick={onShowHint}
              className={cn(
                PILL,
                "ml-auto bg-trip-green text-trip-cream hover:bg-trip-forest",
              )}
            >
              <LocateFixedIcon aria-hidden className="size-4" />
              {t("showHint")}
            </button>
          )
        )}
      </div>
    </motion.section>
  );
}
