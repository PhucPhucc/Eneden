"use client";

import {
  ArrowLeftIcon,
  BoxIcon,
  Gamepad2Icon,
  HeartIcon,
  ImageIcon,
  Share2Icon,
  Volume2Icon,
  XIcon,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";

import { ModelViewer3D } from "@/components/features/animal/ModelViewer3D";
import { SponsorshipModal } from "@/components/features/animal/SponsorshipModal";
import { CatalogFeedback } from "@/components/ui/catalog-feedback";
import { RedListBadge } from "@/components/ui/RedListBadge";
import type { Locale } from "@/i18n/config";
import { useAnimalBySlug } from "@/lib/queries";
import { useUserStore } from "@/store/userStore";

interface SpatialAnimalExperienceProps {
  slug: string;
  locale: Locale;
}

type ViewMode = "habitat" | "model";

export function SpatialAnimalExperience({
  slug,
  locale,
}: SpatialAnimalExperienceProps) {
  const t = useTranslations("details");
  const {
    data: animal,
    isLoading,
    isError,
    error,
    refetch,
  } = useAnimalBySlug(slug);
  const shouldReduceMotion = useReducedMotion();
  const [viewMode, setViewMode] = useState<ViewMode>("habitat");
  const [soundPlaying, setSoundPlaying] = useState(false);
  const [sponsorOpen, setSponsorOpen] = useState(false);
  const [activeFactIndex, setActiveFactIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const trackAnimalShared = useUserStore((state) => state.trackAnimalShared);
  const trackAnimalSponsored = useUserStore(
    (state) => state.trackAnimalSponsored,
  );

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightboxIndex(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxIndex]);

  const habitatImages = useMemo(
    () => (animal ? [animal.heroImage, ...animal.galleryImages] : []),
    [animal],
  );

  if (isLoading) {
    return <div className="min-h-dvh animate-pulse bg-muted" />;
  }

  if (isError || !animal) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-5 px-6 text-center">
        <CatalogFeedback error={error} onRetry={() => void refetch()} />
        <Link
          href={`/${locale}/map`}
          className="rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
        >
          {t("backToMap")}
        </Link>
      </main>
    );
  }

  const name = locale === "vi" ? animal.nameVi : animal.nameEn;
  const story = locale === "vi" ? animal.storyVi : animal.storyEn;
  const activeFact = animal.facts[activeFactIndex];
  const gallery = habitatImages.slice(0, 5);

  const toggleSound = () => {
    if (!animal.soundscapeUrl) return;
    if (!audioRef.current) {
      audioRef.current = new Audio(animal.soundscapeUrl);
      audioRef.current.loop = true;
    }

    if (soundPlaying) {
      audioRef.current.pause();
      setSoundPlaying(false);
      return;
    }

    void audioRef.current.play();
    setSoundPlaying(true);
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/${locale}/spatial-animal/${animal.slug}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: name, text: story, url });
        setShareFeedback(t("spatial.shareSuccess"));
      } else {
        await navigator.clipboard.writeText(url);
        setShareFeedback(t("spatial.shareFallback"));
      }
      trackAnimalShared(animal.slug);
    } catch {
      setShareFeedback(t("spatial.shareFailed"));
    }
  };

  return (
    <main className="min-h-dvh overflow-x-clip bg-[#07130f] text-white">
      <section className="relative min-h-dvh overflow-hidden">
        <div className="absolute inset-0">
          {viewMode === "model" && animal.model3dUrl ? (
            <ModelViewer3D
              src={animal.model3dUrl}
              alt={t("model3dAlt", { name })}
              presentation="immersive"
            />
          ) : (
            <Image
              src={animal.heroImage}
              alt={name}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          )}
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(2,11,7,.76),transparent_38%,rgba(2,11,7,.92))]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_20%,rgba(211,174,74,.16),transparent_28%)]" />
        </div>

        <nav className="absolute inset-x-0 top-0 z-20 flex items-center justify-between p-4 sm:p-6">
          <Link
            href={`/${locale}/animal/${animal.slug}`}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/25 px-3 py-2 text-xs font-semibold backdrop-blur-md transition-colors hover:bg-white/10"
          >
            <ArrowLeftIcon className="size-4" />
            {t("spatial.exit")}
          </Link>
          <span className="rounded-full border border-amber-200/25 bg-black/25 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-100 backdrop-blur-md">
            {t("spatial.beta")}
          </span>
        </nav>

        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="absolute inset-x-0 bottom-0 z-10 mx-auto max-w-7xl p-5 sm:p-8 lg:p-12"
        >
          <div className="max-w-2xl rounded-3xl border border-white/15 bg-black/30 p-5 backdrop-blur-xl sm:p-7">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-200">
              {t("spatial.habitat")}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <h1 className="font-display text-4xl leading-none sm:text-6xl">
                {name}
              </h1>
              <RedListBadge
                status={animal.redListStatus}
                className="border border-white/20 bg-black/25 text-white"
              />
            </div>
            <p className="mt-3 text-sm italic text-white/70">
              {animal.scientificName}
            </p>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
              {story}
            </p>
          </div>
        </motion.div>

        <div className="absolute right-4 bottom-5 z-20 flex flex-col gap-2 sm:right-7 sm:bottom-8">
          <button
            type="button"
            onClick={() => setViewMode("habitat")}
            className={`rounded-full border p-3 backdrop-blur-md transition-colors ${viewMode === "habitat" ? "border-amber-200 bg-amber-200 text-emerald-950" : "border-white/20 bg-black/25 text-white hover:bg-white/10"}`}
            aria-label={t("spatial.imageView")}
          >
            <ImageIcon className="size-5" />
          </button>
          {animal.model3dUrl ? (
            <button
              type="button"
              onClick={() => setViewMode("model")}
              className={`rounded-full border p-3 backdrop-blur-md transition-colors ${viewMode === "model" ? "border-amber-200 bg-amber-200 text-emerald-950" : "border-white/20 bg-black/25 text-white hover:bg-white/10"}`}
              aria-label={t("spatial.modelView")}
            >
              <BoxIcon className="size-5" />
            </button>
          ) : null}
          {animal.soundscapeUrl ? (
            <button
              type="button"
              onClick={toggleSound}
              className="rounded-full border border-white/20 bg-black/25 p-3 text-white backdrop-blur-md transition-colors hover:bg-white/10"
              aria-label={
                soundPlaying ? t("spatial.soundOff") : t("spatial.soundOn")
              }
            >
              <Volume2Icon className="size-5" />
            </button>
          ) : null}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-5 py-20 sm:px-8 lg:grid-cols-[.9fr_1.1fr] lg:items-start lg:py-28">
        <div className="lg:sticky lg:top-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
            {t("spatial.factsEyebrow")}
          </p>
          <h2 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">
            {t("spatial.factsTitle")}
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/65">
            {t("spatial.factsHint")}
          </p>
        </div>
        <div className="grid gap-3">
          {animal.facts.map((fact, index) => {
            const title = locale === "vi" ? fact.titleVi : fact.titleEn;
            const content = locale === "vi" ? fact.contentVi : fact.contentEn;
            const selected = index === activeFactIndex;
            return (
              <button
                key={`${fact.titleVi}-${index}`}
                type="button"
                onClick={() => setActiveFactIndex(index)}
                className={`rounded-2xl border p-5 text-left transition-colors ${selected ? "border-amber-200/60 bg-amber-100/10" : "border-white/10 bg-white/5 hover:bg-white/10"}`}
              >
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-200">
                  {t("factLabel", { index: index + 1 })}
                </span>
                <h3 className="mt-2 font-display text-2xl">{title}</h3>
                {selected ? (
                  <p className="mt-3 text-sm leading-relaxed text-white/70">
                    {content}
                  </p>
                ) : null}
              </button>
            );
          })}
          {activeFact ? null : <p className="text-white/60">{t("loading")}</p>}
        </div>
      </section>

      {gallery.length > 1 ? (
        <section className="border-y border-white/10 bg-white/5 px-5 py-20 sm:px-8 lg:py-28">
          <div className="mx-auto max-w-7xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
              {t("spatial.galleryEyebrow")}
            </p>
            <h2 className="mt-3 font-display text-4xl sm:text-5xl">
              {t("spatial.galleryTitle")}
            </h2>
            <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
              {gallery.map((src, index) => (
                <button
                  key={`${src}-${index}`}
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  className="group relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/10 text-left focus:outline-none focus:ring-2 focus:ring-amber-200"
                  aria-label={t("spatial.galleryOpen", { index: index + 1 })}
                >
                  <Image
                    src={src}
                    alt={`${name} ${index + 1}`}
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </button>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="mx-auto max-w-4xl px-5 py-20 text-center sm:px-8 lg:py-28">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
          {t("spatial.actionsEyebrow")}
        </p>
        <h2 className="mt-3 font-display text-4xl sm:text-5xl">
          {t("spatial.actionsTitle")}
        </h2>
        <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-white/65 sm:text-base">
          {t("spatial.actionsBody")}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href={`/${locale}/animal/${animal.slug}/game`}
            className="inline-flex items-center gap-2 rounded-full bg-amber-200 px-5 py-3 text-sm font-semibold text-emerald-950 transition-transform hover:-translate-y-0.5"
          >
            <Gamepad2Icon className="size-4" />
            {t("playGame")}
          </Link>
          <button
            type="button"
            onClick={() => setSponsorOpen(true)}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
          >
            <HeartIcon className="size-4" />
            {t("sponsor")}
          </button>
          <button
            type="button"
            onClick={() => void handleShare()}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
          >
            <Share2Icon className="size-4" />
            {t("share")}
          </button>
        </div>
        {shareFeedback ? (
          <p aria-live="polite" className="mt-4 text-sm text-amber-100">
            {shareFeedback}
          </p>
        ) : null}
      </section>

      {lightboxIndex !== null ? (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-5"
          role="dialog"
          aria-modal="true"
          aria-label={t("spatial.lightboxLabel", {
            index: lightboxIndex + 1,
            name,
          })}
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            className="absolute top-5 right-5 rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
            aria-label={t("spatial.close")}
          >
            <XIcon className="size-5" />
          </button>
          <div className="relative h-[min(78dvh,900px)] w-full max-w-5xl">
            <Image
              src={gallery[lightboxIndex]}
              alt={`${name} ${lightboxIndex + 1}`}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>
        </div>
      ) : null}

      <SponsorshipModal
        animal={animal}
        locale={locale}
        open={sponsorOpen}
        onClose={() => setSponsorOpen(false)}
        onSponsored={trackAnimalSponsored}
      />
    </main>
  );
}
