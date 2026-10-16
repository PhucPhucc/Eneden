"use client";

import { ArrowLeft, ArrowUpRight, Gamepad2, PawPrint } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import { JournalSiteShell } from "@/components/features/landing/journal-site-shell";
import { CatalogFeedback } from "@/components/ui/catalog-feedback";
import Image from "@/components/ui/image";
import {
  chip,
  Eyebrow,
  Handwritten,
  IconBadge,
  InkStamp,
  JournalHeading,
  paperCard,
  polaroid,
  POLAROID_WINDOW,
  RED_LIST_STAMP_TONE,
  STAMP_SPRING,
  stickerButton,
  STICKY_NOTE,
  Tape,
  tiltAt,
  TILTS,
} from "@/components/ui/journal";
import { hasPlayableGames } from "@/lib/animal-games";
import { localize } from "@/lib/locale-text";
import { useAllAnimals } from "@/lib/queries";
import {
  countByStatus,
  filterByStatus,
  sortLibrarySpecies,
} from "@/lib/species-library";
import { cn } from "@/lib/utils";
import type { Animal } from "@/types/animal";
import type { RedListStatus } from "@/types/region";

function SpeciesTile({ animal, index }: { animal: Animal; index: number }) {
  const t = useTranslations("library");
  const status = useTranslations("landing.species.status");
  const locale = useLocale();
  const name = localize(animal, "name", locale);
  const tagline = localize(animal, "tagline", locale);

  return (
    <motion.li
      layout
      initial={{ opacity: 0, scale: 0.85, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.85 }}
      transition={{ ...STAMP_SPRING, delay: Math.min(index, 8) * 0.04 }}
      className={tiltAt(index)}
    >
      <Link
        href={`/${locale}/animal/${animal.slug}`}
        className={cn(
          paperCard({ radius: "2xl", shadow: "md" }),
          "group flex h-full flex-col p-3 pb-4 transition-transform hover:-translate-y-1.5 hover:rotate-0 focus-visible:ring-4 focus-visible:ring-ring focus-visible:outline-none",
        )}
      >
        <Tape
          size="sm"
          className={cn(
            "-top-3 left-1/2 z-10 -translate-x-1/2",
            tiltAt(index + 1, TILTS.scattered),
          )}
        />
        <span className={cn(polaroid({ size: "sm" }), "block")}>
          <span className={cn(POLAROID_WINDOW, "aspect-4/5")}>
            <Image
              src={animal.heroImage}
              alt={name}
              fill
              sizes="(min-width: 1024px) 270px, (min-width: 640px) 45vw, 90vw"
              className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
            />
            <span className="absolute top-2 left-2 -rotate-3 rounded-md bg-paper-card px-1.5 py-1 shadow-md">
              <InkStamp
                size="sm"
                tone={RED_LIST_STAMP_TONE[animal.redListStatus]}
                className="text-[11px] font-bold tracking-wide"
              >
                {animal.redListStatus}
                {" · "}
                {status(animal.redListStatus)}
              </InkStamp>
            </span>
            {hasPlayableGames(animal) ? (
              <span className="absolute right-2 bottom-2 inline-flex rotate-3 items-center gap-1 rounded-full border-2 border-ink bg-accent px-2.5 py-0.5 font-cute text-xs font-bold text-ink">
                <Gamepad2
                  className="size-3.5 motion-safe:group-hover:animate-wiggle"
                  aria-hidden
                />
                {t("hasGame")}
              </span>
            ) : null}
          </span>
        </span>
        <span className="flex flex-1 flex-col px-1 pt-4">
          <JournalHeading level={2} size="small">
            {name}
          </JournalHeading>
          <span className="mt-1 text-sm text-ink/70 italic">
            {animal.scientificName}
          </span>
          {tagline ? (
            <span className="mt-2 line-clamp-2 font-cute text-base leading-snug text-ink/80">
              {tagline}
            </span>
          ) : null}
          <span className="mt-auto inline-flex items-center gap-1.5 pt-4 font-cute text-base font-bold text-primary">
            <PawPrint
              className="size-4 motion-safe:group-hover:animate-wiggle"
              aria-hidden
            />
            {t("viewDetail")}
            <ArrowUpRight
              className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden
            />
          </span>
        </span>
      </Link>
    </motion.li>
  );
}

function StatusFilter({
  animals,
  selected,
  onSelect,
}: {
  animals: Animal[];
  selected: RedListStatus | null;
  onSelect: (status: RedListStatus | null) => void;
}) {
  const t = useTranslations("library");
  const status = useTranslations("landing.species.status");
  const options = [
    { key: "all", value: null, label: t("all"), count: animals.length },
    ...countByStatus(animals).map((entry) => ({
      key: entry.status,
      value: entry.status,
      label: `${entry.status} · ${status(entry.status)}`,
      count: entry.count,
    })),
  ];

  return (
    <div
      role="group"
      aria-label={t("filterLabel")}
      className="flex flex-wrap gap-2"
    >
      {options.map((option) => {
        const active = option.value === selected;
        return (
          <button
            key={option.key}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(option.value)}
            className={cn(
              chip({ variant: "toggle", selected: active }),
              "font-cute text-sm transition-transform hover:-translate-y-0.5",
              active && "-rotate-2",
            )}
          >
            {option.label}
            <span className="rounded-full bg-ink/10 px-1.5 text-xs">
              {option.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function SpeciesLibrary() {
  const t = useTranslations("library");
  const locale = useLocale();
  const { data, error, isLoading, refetch } = useAllAnimals();
  const [selected, setSelected] = useState<RedListStatus | null>(null);
  const animals = useMemo(
    () => sortLibrarySpecies(data ?? [], locale),
    [data, locale],
  );
  const visible = filterByStatus(animals, selected);

  return (
    <JournalSiteShell className="px-4 pb-20 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <Link
          href={`/${locale}`}
          className={cn(stickerButton({ size: "sm", raised: false }), "mb-10")}
        >
          <ArrowLeft className="size-4" aria-hidden />
          {t("back")}
        </Link>

        <header className="mb-10 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="flex items-start gap-4">
            <IconBadge
              icon={PawPrint}
              tilt
              shadow="sm"
              className="mt-2 hidden sm:flex"
            />
            <div className="max-w-3xl">
              <Eyebrow tone="primary">{t("eyebrow")}</Eyebrow>
              <JournalHeading level={1} size="hero" className="mt-2">
                {t("title")}
              </JournalHeading>
              <Handwritten size="lg" tone="muted" className="mt-4">
                {t("intro")}
              </Handwritten>
            </div>
          </div>
          {animals.length ? (
            <motion.p
              initial={{ opacity: 0, scale: 0.6, rotate: 0 }}
              animate={{ opacity: 1, scale: 1, rotate: 3 }}
              transition={STAMP_SPRING}
              className={cn(STICKY_NOTE, "w-fit max-w-60 shrink-0")}
            >
              <Tape className="-top-3 left-1/2 -translate-x-1/2 -rotate-2 bg-paper-card/70" />
              <span className="block font-display text-4xl font-bold">
                {t("count", { count: animals.length })}
              </span>
              <span className="mt-1 block font-cute text-sm text-ink/80">
                {t("note")}
              </span>
            </motion.p>
          ) : null}
        </header>

        {isLoading || error || !animals.length ? (
          <CatalogFeedback
            variant="journal"
            loading={isLoading}
            error={error}
            onRetry={() => void refetch()}
          />
        ) : (
          <>
            <StatusFilter
              animals={animals}
              selected={selected}
              onSelect={setSelected}
            />
            <p
              aria-live="polite"
              className="mt-4 font-cute text-sm text-ink/70"
            >
              {t("showing", { count: visible.length })}
            </p>
            <motion.ul
              layout
              className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4"
            >
              <AnimatePresence mode="popLayout">
                {visible.map((animal, index) => (
                  <SpeciesTile
                    key={animal.slug}
                    animal={animal}
                    index={index}
                  />
                ))}
              </AnimatePresence>
            </motion.ul>
          </>
        )}
      </div>
    </JournalSiteShell>
  );
}
