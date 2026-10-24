"use client";

import {
  ArrowLeft,
  Camera,
  Footprints,
  HeartHandshake,
  Moon,
  ShieldAlert,
  TreePine,
} from "lucide-react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";

import { JournalSiteShell } from "@/components/features/landing/journal-site-shell";
import { CatalogFeedback } from "@/components/ui/catalog-feedback";
import {
  Chip,
  Eyebrow,
  Handwritten,
  IconBadge,
  JournalHeading,
  PaperCard,
  ProgressBar,
  statTile,
  StickerButton,
  stickerButton,
  STICKY_NOTE,
  tiltAt,
} from "@/components/ui/journal";
import { STATUS_UNLOCK } from "@/data/ranger";
import { TRAM_CHIM } from "@/data/ranger-zones";
import { cloudinaryImageUrl } from "@/lib/cloudinary";
import { useAllAnimals } from "@/lib/queries";
import {
  createExpedition,
  type Expedition,
  type ExpeditionSummary,
  type ExpeditionWorld,
} from "@/lib/ranger-expedition";
import { createRangerProgress, zoneHealth } from "@/lib/ranger-progress";
import { zoneSpecies } from "@/lib/ranger-spawn";
import { parseZoneMap, reachableTiles } from "@/lib/ranger-world";
import { cn } from "@/lib/utils";
import { useRangerStore, useRangerStoreHydrated } from "@/store/rangerStore";
import { useUserStore } from "@/store/userStore";
import type { RedListStatus } from "@/types/region";

import type { RangerImages } from "./ranger-renderer";
import { RangerPlayfield } from "./RangerPlayfield";

const ZONE = TRAM_CHIM;
const MAP = parseZoneMap(ZONE.rows);
const REACHABLE = reachableTiles(MAP);
const DEER_SHEET = "/mascots/eneden-deer-directions.webp";

type Phase =
  | { kind: "hub" }
  | { kind: "playing"; expedition: Expedition; world: ExpeditionWorld }
  | {
      kind: "summary";
      summary: ExpeditionSummary;
      health: number;
      unlocked: RedListStatus[];
    };

function loadImage(src: string, onLoad: (image: HTMLImageElement) => void) {
  const image = new Image();
  image.decoding = "async";
  image.onload = () => onLoad(image);
  image.src = src;
}

/** Statuses whose unlock threshold lies between two health values. */
function newlyUnlocked(before: number, after: number): RedListStatus[] {
  return (Object.entries(STATUS_UNLOCK) as [RedListStatus, number][])
    .filter(([, threshold]) => before < threshold && after >= threshold)
    .map(([status]) => status);
}

export function RangerGame() {
  const t = useTranslations("ranger");
  const status = useTranslations("landing.species.status");
  const locale = useLocale();
  const { data, error, isLoading, refetch } = useAllAnimals();
  const hydrated = useRangerStoreHydrated();
  const progress = useRangerStore((state) => state.progress);
  const finishExpedition = useRangerStore((state) => state.finishExpedition);
  const imagesRef = useRef<RangerImages>({ species: new Map() });
  const [phase, setPhase] = useState<Phase>({ kind: "hub" });

  const animals = useMemo(() => data ?? [], [data]);
  const percent = new Intl.NumberFormat(locale, {
    style: "percent",
    maximumFractionDigits: 0,
  });
  const species = useMemo(() => zoneSpecies(animals, ZONE), [animals]);
  const health = progress ? zoneHealth(progress, ZONE.id) : 0;
  const seen = species.filter(({ animal }) => progress?.photos[animal.slug]);
  const rescued = Object.values(progress?.rescues ?? {}).reduce(
    (sum, count) => sum + count,
    0,
  );

  // Sprites: the deer sheet and a small copy of each zone species' photo.
  useEffect(() => {
    const images = imagesRef.current;
    if (!images.deer) loadImage(DEER_SHEET, (image) => (images.deer = image));
    for (const { animal } of species) {
      if (images.species.has(animal.slug) || !animal.heroImage) continue;
      loadImage(cloudinaryImageUrl(animal.heroImage, 256), (image) =>
        images.species.set(animal.slug, image),
      );
    }
  }, [species]);

  const start = () => {
    const world: ExpeditionWorld = {
      map: MAP,
      reachable: REACHABLE,
      species,
      health,
    };
    const seed = (progress ?? createRangerProgress()).seed;
    setPhase({
      kind: "playing",
      expedition: createExpedition(world, seed),
      world,
    });
  };

  const finish = (summary: ExpeditionSummary) => {
    const next = finishExpedition(ZONE.id, summary);
    const after = zoneHealth(next, ZONE.id);
    const passport = useUserStore.getState();
    for (const slug of new Set(summary.rescued)) {
      const animal = animals.find((item) => item.slug === slug);
      if (animal) {
        passport.rescueAnimal({
          animalSlug: slug,
          name: { vi: animal.nameVi, en: animal.nameEn },
        });
      }
    }
    setPhase({
      kind: "summary",
      summary,
      health: after,
      unlocked: newlyUnlocked(health, after),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const loading = isLoading || !hydrated;

  return (
    <JournalSiteShell className="px-4 pb-20 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <Link
          href={`/${locale}`}
          className={cn(stickerButton({ size: "sm", raised: false }), "mb-8")}
        >
          <ArrowLeft className="size-4" aria-hidden />
          {t("back")}
        </Link>

        <header className="mb-8 flex items-start gap-4">
          <IconBadge
            icon={TreePine}
            tilt
            shadow="sm"
            className="mt-2 hidden sm:flex"
          />
          <div className="max-w-3xl">
            <Eyebrow tone="primary">{t("eyebrow")}</Eyebrow>
            <JournalHeading level={1} size="hero" className="mt-2">
              {t("title")}
            </JournalHeading>
            {phase.kind === "hub" ? (
              <Handwritten size="lg" tone="muted" className="mt-4">
                {t("intro")}
              </Handwritten>
            ) : null}
          </div>
        </header>

        {loading || error || !animals.length ? (
          <CatalogFeedback
            variant="journal"
            loading={loading}
            error={error}
            onRetry={() => void refetch()}
          />
        ) : phase.kind === "playing" ? (
          <RangerPlayfield
            key={phase.expedition.seed}
            expedition={phase.expedition}
            world={phase.world}
            animals={animals}
            images={imagesRef}
            albumHas={(slug) => Boolean(progress?.photos[slug])}
            onFinish={finish}
          />
        ) : phase.kind === "summary" ? (
          <PaperCard className="mx-auto max-w-2xl p-6 sm:p-8">
            <JournalHeading level={2} size="section">
              {t("summary.title")}
            </JournalHeading>
            <ul className="mt-6 grid grid-cols-3 gap-3">
              {[
                {
                  label: t("summary.traps"),
                  value: `${phase.summary.trapsCleared}/${phase.summary.trapsTotal}`,
                },
                {
                  label: t("summary.rescued"),
                  value: String(phase.summary.rescued.length),
                },
                {
                  label: t("summary.photos"),
                  value: String(phase.summary.photos.length),
                },
              ].map((stat, index) => (
                <li
                  key={stat.label}
                  className={cn(statTile(index), tiltAt(index))}
                >
                  <span className="font-display text-3xl font-bold">
                    {stat.value}
                  </span>
                  <span className="text-xs text-ink/70">{stat.label}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-col gap-2 text-ink/90">
              {phase.summary.newPhotos.length ? (
                <p>
                  {t("summary.newPhotos", {
                    count: phase.summary.newPhotos.length,
                  })}
                </p>
              ) : null}
              {phase.summary.choices ? (
                <p>
                  {t("summary.choices", {
                    right: phase.summary.rightChoices,
                    total: phase.summary.choices,
                  })}
                </p>
              ) : null}
              <p className="font-semibold">
                {t("summary.health", {
                  gain: phase.summary.healthGain,
                  total: Math.round(phase.health),
                })}
              </p>
              <ProgressBar
                value={phase.health}
                max={100}
                label={t("hub.health")}
                className="w-full"
              />
            </div>
            {phase.unlocked.map((unlocked) => (
              <p
                key={unlocked}
                className={cn(STICKY_NOTE, "mt-5 -rotate-1 rounded-lg")}
              >
                {t("summary.unlocked", { status: status(unlocked) })}
              </p>
            ))}
            <StickerButton
              tone="primary"
              size="lg"
              className="mt-8"
              onClick={start}
            >
              <Footprints className="size-5" aria-hidden />
              {t("summary.again")}
            </StickerButton>
          </PaperCard>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
            <PaperCard className="p-6 sm:p-8">
              <Chip>{t("hub.province")}</Chip>
              <JournalHeading level={2} size="section" className="mt-3">
                {t("hub.zone")}
              </JournalHeading>
              <p className="mt-2 text-ink/80">{t("hub.zoneIntro")}</p>

              <div className="mt-6">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-cute font-semibold">
                    {t("hub.health")}
                  </span>
                  <span className="font-display text-2xl font-bold">
                    {percent.format(health / 100)}
                  </span>
                </div>
                <ProgressBar
                  value={health}
                  max={100}
                  label={t("hub.health")}
                  className="mt-2 w-full"
                />
                <p className="mt-2 text-sm text-ink/70">
                  {t("hub.healthHint")}
                </p>
              </div>

              <ul className="mt-6 flex flex-wrap gap-2">
                <li>
                  <Chip variant="solid">
                    {t("hub.seen", {
                      count: seen.length,
                      total: species.length,
                    })}
                  </Chip>
                </li>
                <li>
                  <Chip variant="solid">
                    {t("hub.rescued", { count: rescued })}
                  </Chip>
                </li>
                <li>
                  <Chip variant="solid">
                    {t("hub.expeditions", {
                      count: progress?.zones[ZONE.id]?.expeditions ?? 0,
                    })}
                  </Chip>
                </li>
              </ul>

              {species.length ? (
                <StickerButton
                  tone="primary"
                  size="lg"
                  className="mt-8"
                  onClick={start}
                >
                  <Footprints className="size-5" aria-hidden />
                  {t("hub.start")}
                </StickerButton>
              ) : (
                <p className="mt-8 font-cute text-ink/70">
                  {t("hub.noSpecies")}
                </p>
              )}
            </PaperCard>

            <PaperCard variant="dashed" className="p-6">
              <JournalHeading level={2} size="small">
                {t("hub.howTo")}
              </JournalHeading>
              <ul className="mt-4 flex flex-col gap-3 text-sm">
                {(
                  [
                    [ShieldAlert, "traps"],
                    [HeartHandshake, "rescue"],
                    [Camera, "photo"],
                    [Moon, "night"],
                  ] as const
                ).map(([Icon, key]) => (
                  <li key={key} className="flex items-start gap-2">
                    <Icon
                      className="mt-0.5 size-4 shrink-0 text-primary"
                      aria-hidden
                    />
                    {t(`hub.goals.${key}`)}
                  </li>
                ))}
              </ul>
              <ul className="mt-5 flex flex-col gap-1.5 border-t-2 border-dashed border-paper-edge pt-4 text-sm text-ink/80">
                <li>{t("hub.controls.move")}</li>
                <li>{t("hub.controls.sneak")}</li>
                <li>{t("hub.controls.action")}</li>
                <li>{t("hub.controls.touch")}</li>
              </ul>
            </PaperCard>
          </div>
        )}
      </div>
    </JournalSiteShell>
  );
}
