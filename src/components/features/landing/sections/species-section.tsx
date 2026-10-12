"use client";

import { MoveHorizontal } from "lucide-react";
import {
  motion,
  type MotionValue,
  useMotionValue,
  useScroll,
  useTransform,
} from "motion/react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { CatalogFeedback } from "@/components/ui/catalog-feedback";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useAllAnimals } from "@/lib/queries";
import { pickGallerySpecies } from "@/lib/species-gallery";
import { cn } from "@/lib/utils";
import type { Animal } from "@/types/animal";

import { useTrackSection } from "../landing-progress";
import { Eyebrow } from "./shared";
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

function Intro({ count, className }: { count?: number; className?: string }) {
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
    </div>
  );
}

function Gallery({
  species,
  progress,
  onMeasure,
}: {
  species: Animal[];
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
      <Intro count={species.length} />
      {species.map((animal, index) => (
        <SpeciesCard key={animal.slug} animal={animal} index={index} />
      ))}
    </motion.div>
  );
}

/**
 * A native sideways scroller: swiping moves the cards, scrolling down moves
 * on with the story, and the bar below shows how far along the row you are.
 */
function Carousel({ species }: { species: Animal[] }) {
  const t = useTranslations("landing.species");
  const track = useRef<HTMLUListElement>(null);
  const { scrollXProgress } = useScroll({ container: track });

  return (
    <div className="flex min-h-svh flex-col justify-center gap-6 py-24">
      <Intro
        count={species.length}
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
            progress={progress}
            onMeasure={setDistance}
          />
        </div>
      ) : ready ? (
        <Carousel species={species} />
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
