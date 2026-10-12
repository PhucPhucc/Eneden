"use client";

import { ArrowUpRight, MoveHorizontal, PawPrint } from "lucide-react";
import {
  motion,
  type MotionValue,
  useMotionValue,
  useScroll,
  useTransform,
} from "motion/react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { CatalogFeedback } from "@/components/ui/catalog-feedback";
import {
  INK_SHADOW,
  paperCard,
  stickerButton,
  Tape,
} from "@/components/ui/journal";
import { AT_RISK_STATUSES } from "@/data/red-list";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useAllAnimals } from "@/lib/queries";
import { pickGallerySpecies } from "@/lib/species-gallery";
import { cn } from "@/lib/utils";
import type { Animal } from "@/types/animal";

import { useTrackSection } from "../landing-progress";
import { Eyebrow, Magnetic } from "./shared";
import { SpeciesCard } from "./species-card";

/**
 * Extra pinned scroll (px) once the last card is in: it rests there before
 * the next chapter scrolls up, instead of leaving the moment it arrives.
 */
const END_HOLD = 240;

/**
 * Phones and touch screens get a swipe carousel instead of the pinned
 * gallery: there, scrolling down to move cards sideways reads as a swipe
 * that does nothing, and a sideways swipe as a scroll that does nothing.
 */
const SWIPE_QUERY = "(max-width: 767px), (pointer: coarse)";

/** A note taped into the field journal: the way into the species library. */
function ExploreLink({ total }: { total: number }) {
  const t = useTranslations("landing.species");
  const locale = useLocale();

  return (
    <Magnetic className="mt-7">
      <Link
        href={`/${locale}/animal`}
        className={cn(
          "group light relative inline-flex -rotate-2 items-center gap-2 rounded-md border-2 border-ink bg-paper-card px-5 py-3 font-cute text-base font-bold text-ink transition-transform hover:rotate-0",
          INK_SHADOW.sm,
        )}
      >
        <Tape size="sm" className="-top-3 left-1/2 -translate-x-1/2 rotate-3" />
        <PawPrint
          className="size-5 text-primary motion-safe:group-hover:animate-wiggle"
          aria-hidden
        />
        {t("explore", { count: total })}
        <ArrowUpRight
          className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          aria-hidden
        />
      </Link>
    </Magnetic>
  );
}

/** Last stop of the gallery: a kraft page that opens the whole library. */
function MoreCard({ total }: { total: number }) {
  const t = useTranslations("landing.species.more");
  const locale = useLocale();

  return (
    <Link
      href={`/${locale}/animal`}
      className={cn(
        paperCard({ radius: "3xl", shadow: "lg" }),
        "group light flex aspect-[3/4] w-[72vw] shrink-0 rotate-2 flex-col items-center justify-center gap-5 bg-paper bg-(image:--gradient-kraft) bg-size-[18px_18px] p-8 text-center transition-transform hover:-translate-y-1 hover:rotate-0 sm:w-[300px] lg:w-[340px]",
      )}
    >
      <Tape className="-top-3 left-1/2 -translate-x-1/2 -rotate-3" />
      <span
        className={cn(
          "flex size-20 -rotate-6 items-center justify-center rounded-full border-2 border-ink bg-accent text-ink",
          INK_SHADOW.sm,
        )}
      >
        <PawPrint
          className="size-10 motion-safe:animate-wiggle motion-reduce:animate-none"
          aria-hidden
        />
      </span>
      <span className="font-cute text-sm font-semibold tracking-wide text-stamp uppercase">
        {t("eyebrow")}
      </span>
      <span className="font-display text-3xl leading-tight font-bold text-balance text-ink">
        {t("title")}
      </span>
      <span className="text-sm leading-relaxed text-pretty text-ink/70">
        {t("body", { count: total })}
      </span>
      <span className={stickerButton({ tone: "primary", size: "lg" })}>
        {t("cta")}
        <ArrowUpRight className="size-4" aria-hidden />
      </span>
    </Link>
  );
}

function Intro({
  count,
  total,
  className,
}: {
  count?: number;
  total?: number;
  className?: string;
}) {
  const t = useTranslations("landing.species");

  return (
    <div className={cn("w-[78vw] shrink-0 sm:w-[420px]", className)}>
      <Eyebrow>{t("eyebrow")}</Eyebrow>
      <h2 className="font-heading text-[1.7rem] leading-tight text-balance text-white sm:text-5xl">
        {t("title")}
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-pretty text-white/70 sm:mt-5 sm:text-base">
        {t("body")}
      </p>
      {count ? (
        <p className="mt-4 text-xs tracking-[0.16em] text-amber-200/80 uppercase sm:mt-6 sm:text-sm">
          {t("count", { count })}
        </p>
      ) : null}
      {total ? <ExploreLink total={total} /> : null}
    </div>
  );
}

function Gallery({
  species,
  redListCount,
  total,
  progress,
  onMeasure,
}: {
  species: Animal[];
  redListCount: number;
  total: number;
  progress: MotionValue<number>;
  onMeasure: (distance: number) => void;
}) {
  const track = useRef<HTMLDivElement>(null);
  const distance = useMotionValue(0);
  const x = useTransform(
    () =>
      -Math.min(distance.get(), progress.get() * (distance.get() + END_HOLD)),
  );

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const measure = () => {
      const next = Math.max(0, element.scrollWidth - window.innerWidth);
      distance.set(next);
      onMeasure(next);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [distance, onMeasure, species.length]);

  return (
    <motion.div
      ref={track}
      style={{ x }}
      className="flex h-full w-max items-center gap-6 px-4 sm:gap-8 sm:px-8 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]"
    >
      <Intro count={redListCount} total={total} />
      {species.map((animal, index) => (
        <SpeciesCard key={animal.slug} animal={animal} index={index} />
      ))}
      <MoreCard total={total} />
    </motion.div>
  );
}

/**
 * A native sideways scroller: swiping moves the cards, scrolling down moves
 * on with the story, and the bar below shows how far along the row you are.
 */
function Carousel({
  species,
  redListCount,
  total,
}: {
  species: Animal[];
  redListCount: number;
  total: number;
}) {
  const t = useTranslations("landing.species");
  const track = useRef<HTMLUListElement>(null);
  const { scrollXProgress } = useScroll({ container: track });

  return (
    <div className="flex min-h-svh flex-col justify-center gap-6 py-24">
      <Intro
        count={redListCount}
        total={total}
        className="mx-auto w-full max-w-xl px-4 sm:px-8"
      />

      <div>
        <p className="mb-3 flex items-center gap-2 px-4 text-xs font-semibold tracking-[0.14em] text-amber-200/90 uppercase sm:px-8">
          <motion.span
            aria-hidden
            animate={{ x: [0, 6, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          >
            <MoveHorizontal className="size-4" />
          </motion.span>
          {t("swipeHint")}
        </p>
        <ul
          ref={track}
          className="flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto overscroll-x-contain px-4 pt-1 pb-2 [scrollbar-width:none] sm:scroll-px-8 sm:px-8 [&::-webkit-scrollbar]:hidden"
        >
          {species.map((animal, index) => (
            <li key={animal.slug} className="shrink-0 snap-start">
              <SpeciesCard animal={animal} index={index} stagger={false} />
            </li>
          ))}
          <li className="shrink-0 snap-start">
            <MoreCard total={total} />
          </li>
        </ul>
        <div
          aria-hidden
          className="mx-4 mt-4 h-1 overflow-hidden rounded-full bg-white/15 sm:mx-8"
        >
          <motion.div
            style={{ scaleX: scrollXProgress }}
            className="h-full origin-left rounded-full bg-amber-300"
          />
        </div>
      </div>
    </div>
  );
}

export function SpeciesSection() {
  const ref = useRef<HTMLElement>(null);
  const progress = useTrackSection("species", ref);
  const { data: animals, error, isLoading, refetch } = useAllAnimals();
  const [distance, setDistance] = useState(0);
  const swipe = useMediaQuery(SWIPE_QUERY);
  const species = animals ? pickGallerySpecies(animals) : [];
  // Counted over the whole catalog: the gallery only shows the first few.
  const redListCount =
    animals?.filter((animal) => AT_RISK_STATUSES.includes(animal.redListStatus))
      .length ?? 0;

  const ready = !isLoading && !error && species.length > 0;
  const pinned = ready && !swipe;

  return (
    <section
      id="species-library"
      ref={ref}
      className="relative"
      // Pinned range = horizontal travel plus the end hold, so one px of
      // scroll moves the gallery one px.
      style={
        pinned
          ? { height: `calc(100svh + ${distance + END_HOLD}px)` }
          : undefined
      }
    >
      {pinned ? (
        <div className="sticky top-0 h-svh overflow-hidden">
          <Gallery
            species={species}
            redListCount={redListCount}
            total={animals?.length ?? 0}
            progress={progress}
            onMeasure={setDistance}
          />
        </div>
      ) : ready ? (
        <Carousel
          species={species}
          redListCount={redListCount}
          total={animals?.length ?? 0}
        />
      ) : (
        <div className="mx-auto flex min-h-svh max-w-7xl flex-col justify-center gap-8 px-4 sm:px-8">
          <Intro />
          <CatalogFeedback
            loading={isLoading}
            error={error}
            onRetry={() => void refetch()}
          />
        </div>
      )}
    </section>
  );
}
