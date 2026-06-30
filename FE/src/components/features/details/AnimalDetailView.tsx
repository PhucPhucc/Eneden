"use client";

import {
  AlertTriangleIcon,
  ArrowLeftIcon,
  BookOpenIcon,
  LightbulbIcon,
  MapPinIcon,
  TrendingDownIcon,
  TrendingUpIcon,
  UsersIcon,
} from "lucide-react";
import { motion, useInView, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useRef } from "react";

import { RedListBadge } from "@/components/ui/RedListBadge";
import type { Locale } from "@/i18n/config";
import { useAnimalBySlug } from "@/lib/queries";
import type { Animal, AnimalFact } from "@/types/animal";

interface AnimalDetailViewProps {
  slug: string;
  locale: Locale;
}

function FactCard({
  fact,
  index,
  locale,
}: {
  fact: AnimalFact;
  index: number;
  locale: Locale;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });
  const shouldReduce = useReducedMotion();
  // const title = locale === "vi" ? fact.titleVi : fact.titleEn;
  // const content = locale === "vi" ? fact.contentVi : fact.contentEn;
  const title = fact.vi;
  const content = fact.en;

  return (
    <motion.div
      ref={ref}
      initial={shouldReduce ? false : { opacity: 0, y: 24 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      className="rounded-2xl border border-border bg-card p-5 flex flex-col gap-3 hover:shadow-md transition-shadow"
    >
      <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        {title}
      </span>
      <p className="text-sm leading-relaxed text-foreground">{content}</p>
    </motion.div>
  );
}

function ThreatItem({ threat, index }: { threat: string; index: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-40px" });
  const shouldReduce = useReducedMotion();

  return (
    <motion.li
      ref={ref}
      initial={shouldReduce ? false : { opacity: 0, x: -20 }}
      animate={isInView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.4, delay: index * 0.07 }}
      className="flex items-start gap-3"
    >
      <span className="mt-0.5 shrink-0 rounded-full p-1.5 bg-[--badge-cr-bg]">
        <AlertTriangleIcon className="size-3.5 text-[--badge-cr-text]" />
      </span>
      <span className="text-sm leading-relaxed text-foreground">{threat}</span>
    </motion.li>
  );
}

function HeroSection({ animal, locale }: { animal: Animal; locale: Locale }) {
  const t = useTranslations("details");
  const name = locale === "vi" ? animal.nameVi : animal.nameEn;

  return (
    <section className="relative h-[70vh] min-h-120 w-full overflow-hidden">
      <Image
        src={animal.heroImage}
        alt={name}
        fill
        className="object-cover"
        priority
        sizes="100vw"
      />
      <div
        className="absolute inset-0"
        style={{ background: "var(--gradient-fade-up)" }}
      />
      <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-12">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="max-w-3xl"
        >
          <p className="mb-2 text-sm font-medium italic text-white/70">
            {t("scientificName")}: {animal.scientificName}
          </p>
          <h1 className="font-display text-4xl font-bold text-white md:text-6xl leading-tight">
            {name}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <RedListBadge
              status={animal.redListStatus}
              className="px-3 py-1 text-sm"
            />
            {animal.population && (
              <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-sm text-white backdrop-blur-sm">
                <UsersIcon className="size-3.5" />
                {animal.population}
              </span>
            )}
            {animal.conservationTrend && (
              <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-sm text-white backdrop-blur-sm">
                {animal.conservationTrend.toLowerCase().includes("decr") ||
                animal.conservationTrend.toLowerCase().includes("giảm") ? (
                  <TrendingDownIcon className="size-3.5 text-red-300" />
                ) : (
                  <TrendingUpIcon className="size-3.5 text-green-300" />
                )}
                {animal.conservationTrend}
              </span>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function DescriptionSection({
  animal,
  locale,
}: {
  animal: Animal;
  locale: Locale;
}) {
  const description =
    locale === "vi" ? animal.descriptionVi : animal.descriptionEn;

  return (
    <section className="mx-auto max-w-3xl px-6 py-12">
      <p className="text-lg leading-relaxed text-foreground/90">
        {description}
      </p>
    </section>
  );
}

function StorySection({ animal, locale }: { animal: Animal; locale: Locale }) {
  const t = useTranslations("details");
  const story = locale === "vi" ? animal.storyVi : animal.storyEn;

  return (
    <section className="border-t border-border bg-muted/40 py-16">
      <div className="mx-auto max-w-3xl px-6">
        <div className="mb-8 flex items-center gap-3">
          <span className="rounded-xl bg-primary/10 p-2.5">
            <BookOpenIcon className="size-5 text-primary" />
          </span>
          <h2 className="font-display text-2xl font-bold text-foreground">
            {t("story")}
          </h2>
        </div>
        <p className="text-base leading-relaxed text-foreground/80 whitespace-pre-line">
          {story}
        </p>
      </div>
    </section>
  );
}

function FactsSection({ animal, locale }: { animal: Animal; locale: Locale }) {
  const t = useTranslations("details");

  if (!animal.facts || animal.facts.length === 0) return null;
  return (
    <section className="py-16">
      <div className="mx-auto max-w-5xl px-6">
        <div className="mb-8 flex items-center gap-3">
          <span className="rounded-xl bg-accent/20 p-2.5">
            <LightbulbIcon className="size-5 text-accent-foreground" />
          </span>
          <h2 className="font-display text-2xl font-bold text-foreground">
            {t("facts")}
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {animal.facts.map((fact, i) => (
            <FactCard key={i} fact={fact} index={i} locale={locale} />
          ))}
        </div>
      </div>
    </section>
  );
}

function ThreatsSection({ animal }: { animal: Animal }) {
  const t = useTranslations("details");

  if (!animal.threats || animal.threats.length === 0) return null;

  return (
    <section className="border-t border-border bg-[var(--badge-cr-bg)]/20 py-16">
      <div className="mx-auto max-w-3xl px-6">
        <div className="mb-8 flex items-center gap-3">
          <span className="rounded-xl bg-[var(--badge-cr-bg)] p-2.5">
            <AlertTriangleIcon className="size-5 text-[var(--badge-cr-text)]" />
          </span>
          <h2 className="font-display text-2xl font-bold text-foreground">
            {t("threats")}
          </h2>
        </div>
        <ul className="flex flex-col gap-4">
          {animal.threats.map((threat, i) => (
            <ThreatItem key={i} threat={threat} index={i} />
          ))}
        </ul>
      </div>
    </section>
  );
}

function GallerySection({
  animal,
  locale,
}: {
  animal: Animal;
  locale: Locale;
}) {
  const t = useTranslations("details");
  const name = locale === "vi" ? animal.nameVi : animal.nameEn;

  if (!animal.galleryImages || animal.galleryImages.length === 0) return null;

  return (
    <section className="border-t border-border py-16">
      <div className="mx-auto max-w-5xl px-6">
        <h2 className="font-display mb-8 text-2xl font-bold text-foreground">
          {t("gallery")}
        </h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {animal.galleryImages.map((src, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="relative aspect-square overflow-hidden rounded-xl bg-muted"
            >
              <Image
                src={src}
                alt={`${name} ${i + 1}`}
                fill
                className="object-cover transition-transform duration-300 hover:scale-110"
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function RegionsSection({
  animal,
  locale,
}: {
  animal: Animal;
  locale: Locale;
}) {
  const t = useTranslations("details");

  if (!animal.regions || animal.regions.length === 0) return null;

  return (
    <section className="border-t border-border bg-muted/40 py-16">
      <div className="mx-auto max-w-5xl px-6">
        <div className="mb-8 flex items-center gap-3">
          <span className="rounded-xl bg-primary/10 p-2.5">
            <MapPinIcon className="size-5 text-primary" />
          </span>
          <h2 className="font-display text-2xl font-bold text-foreground">
            {t("regions")}
          </h2>
        </div>
        <div className="flex flex-wrap gap-3">
          {animal.regions.map((region) => (
            <div
              key={region.id}
              className="rounded-xl border border-border bg-card px-4 py-3 flex items-center gap-2"
            >
              <MapPinIcon className="size-4 text-primary flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {locale === "vi" ? region.nameVi : region.nameEn}
                </p>
                <p className="text-xs text-muted-foreground">
                  {region.province}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function LoadingSkeleton() {
  return (
    <div className="min-h-screen">
      <div className="h-[70vh] w-full animate-pulse bg-muted" />
      <div className="mx-auto max-w-3xl px-6 py-12 space-y-4">
        <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
        <div className="h-8 w-2/3 animate-pulse rounded bg-muted" />
        <div className="space-y-2 pt-4">
          <div className="h-4 w-full animate-pulse rounded bg-muted" />
          <div className="h-4 w-5/6 animate-pulse rounded bg-muted" />
          <div className="h-4 w-4/6 animate-pulse rounded bg-muted" />
        </div>
      </div>
    </div>
  );
}

// main
export function AnimalDetailView({ slug, locale }: AnimalDetailViewProps) {
  const t = useTranslations("details");
  const { data: animal, isLoading, isError } = useAnimalBySlug(slug);

  if (isLoading) return <LoadingSkeleton />;

  if (isError || !animal) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-muted-foreground">{t("error")}</p>
        <Link
          href={`/${locale}/map`}
          className="flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          <ArrowLeftIcon className="size-4" />
          {t("backToMap")}
        </Link>
      </div>
    );
  }

  return (
    <article className="min-h-screen bg-background">
      <div className="fixed top-4 left-4 z-50">
        <Link
          href={`/${locale}/map`}
          className="flex items-center gap-2 rounded-xl bg-background/80 backdrop-blur-md border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors shadow-sm"
        >
          <ArrowLeftIcon className="size-4" />
          {t("backToMap")}
        </Link>
      </div>

      <HeroSection animal={animal} locale={locale} />
      <DescriptionSection animal={animal} locale={locale} />
      {/* <StorySection animal={animal} locale={locale} /> */}
      <FactsSection animal={animal} locale={locale} />
      <ThreatsSection animal={animal} />
      <GallerySection animal={animal} locale={locale} />
      <RegionsSection animal={animal} locale={locale} />
    </article>
  );
}
