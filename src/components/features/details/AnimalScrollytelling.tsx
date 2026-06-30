"use client";

import {
  AlertTriangleIcon,
  BoxIcon,
  ChevronRightIcon,
  Gamepad2Icon,
  HeartIcon,
  LightbulbIcon,
  MapPinIcon,
  Share2Icon,
  TrendingDownIcon,
  TrendingUpIcon,
  UsersIcon,
  Volume2Icon,
} from "lucide-react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useMemo, useRef, useState } from "react";

import { ModelViewer3D } from "@/components/animal/ModelViewer3D";
import { ParallaxLayer } from "@/components/features/landing/parallax-layer";
import { RedListBadge } from "@/components/ui/RedListBadge";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { Locale } from "@/i18n/config";
import type { Animal, AnimalFact } from "@/types/animal";

type ChapterType =
  | "intro"
  | "overview"
  | "story"
  | "facts"
  | "threats"
  | "gallery"
  | "regions"
  | "cta";

interface Chapter {
  id: string;
  type: ChapterType;
  label: string;
  title: string;
  body: string;
  image: string;
  accent: string;
  halo: string;
  position: string;
  panelClasses: string;
  facts?: AnimalFact[];
  galleryImages?: string[];
  regionNames?: string[];
}

const PANEL_LAYOUTS = [
  {
    position: "top-[14%] left-[6%] md:left-[10%]",
    panelClasses: "max-w-lg",
    accent: "color-mix(in oklch, var(--primary) 78%, transparent)",
    halo: "radial-gradient(circle at 28% 30%, color-mix(in oklch, var(--primary) 18%, transparent), transparent 42%)",
  },
  {
    position: "top-[20%] right-[6%] md:right-[8%]",
    panelClasses: "max-w-md",
    accent: "color-mix(in oklch, var(--accent) 90%, transparent)",
    halo: "radial-gradient(circle at 68% 28%, color-mix(in oklch, var(--accent) 18%, transparent), transparent 44%)",
  },
  {
    position: "bottom-[16%] left-[6%] md:left-[8%]",
    panelClasses: "max-w-md",
    accent: "color-mix(in oklch, var(--chart-3) 88%, transparent)",
    halo: "radial-gradient(circle at 34% 70%, color-mix(in oklch, var(--chart-3) 20%, transparent), transparent 46%)",
  },
  {
    position: "top-[18%] right-[6%] md:right-[10%]",
    panelClasses: "max-w-lg",
    accent: "color-mix(in oklch, var(--destructive) 82%, transparent)",
    halo: "radial-gradient(circle at 72% 38%, color-mix(in oklch, var(--destructive) 20%, transparent), transparent 48%)",
  },
] as const;

function layoutForIndex(index: number) {
  return PANEL_LAYOUTS[index % PANEL_LAYOUTS.length];
}

function isMeaningfulText(value: string | null | undefined): value is string {
  if (!value) return false;
  const trimmed = value.trim();
  return trimmed.length > 3 && !/^h+e+h+e+$/i.test(trimmed);
}

function buildChapters(
  animal: Animal,
  locale: Locale,
  t: ReturnType<typeof useTranslations>,
): Chapter[] {
  const name = locale === "vi" ? animal.nameVi : animal.nameEn;
  const description =
    locale === "vi" ? animal.descriptionVi : animal.descriptionEn;
  const story = locale === "vi" ? animal.storyVi : animal.storyEn;
  const heroImage = animal.heroImage;
  const gallery =
    animal.galleryImages.length > 0 ? animal.galleryImages : [heroImage];

  const chapters: Chapter[] = [];
  let layoutIndex = 0;

  const pushChapter = (
    chapter: Omit<Chapter, keyof ReturnType<typeof layoutForIndex>> &
      Partial<Pick<Chapter, "position" | "panelClasses" | "accent" | "halo">>,
  ) => {
    const layout = layoutForIndex(layoutIndex++);
    chapters.push({
      ...layout,
      ...chapter,
      image: chapter.image || heroImage,
    });
  };

  pushChapter({
    id: "intro",
    type: "intro",
    label: t("chapterIntro"),
    title: name,
    body: animal.scientificName,
    image: heroImage,
  });

  if (description.trim()) {
    pushChapter({
      id: "overview",
      type: "overview",
      label: t("chapterOverview"),
      title: name,
      body: description,
      image: heroImage,
    });
  }

  if (isMeaningfulText(story)) {
    pushChapter({
      id: "story",
      type: "story",
      label: t("story"),
      title: name,
      body: story,
      image: gallery[1] ?? heroImage,
    });
  }

  const validFacts = animal.facts.filter((fact) => {
    const title = locale === "vi" ? fact.titleVi : fact.titleEn;
    const body = locale === "vi" ? fact.contentVi : fact.contentEn;
    return title.trim() || body.trim();
  });

  if (validFacts.length > 0) {
    pushChapter({
      id: "facts",
      type: "facts",
      label: t("facts"),
      title: t("facts"),
      body: "",
      image: gallery[2] ?? gallery[0] ?? heroImage,
      facts: validFacts,
    });
  }

  if (animal.threats.length > 0) {
    pushChapter({
      id: "threats",
      type: "threats",
      label: t("threats"),
      title: t("threats"),
      body: animal.threats.map((threat) => `• ${threat}`).join("\n"),
      image: gallery[gallery.length - 1] ?? heroImage,
    });
  }

  if (animal.galleryImages.length > 1) {
    pushChapter({
      id: "gallery",
      type: "gallery",
      label: t("gallery"),
      title: t("gallery"),
      body: "",
      image: gallery[0],
      galleryImages: animal.galleryImages,
    });
  }

  if (animal.regions.length > 0) {
    const regionNames = animal.regions.map((r) =>
      locale === "vi" ? r.nameVi : r.nameEn,
    );
    pushChapter({
      id: "regions",
      type: "regions",
      label: t("regions"),
      title: t("regions"),
      body: regionNames.join(" · "),
      image: animal.regions[0]?.heroImage || heroImage,
      regionNames,
    });
  }

  pushChapter({
    id: "cta",
    type: "cta",
    label: t("chapterAction"),
    title: t("chapterAction"),
    body: "",
    image: heroImage,
  });

  return chapters;
}

function TrendBadge({ trend }: { trend: string }) {
  const isDecreasing =
    trend.toLowerCase().includes("decr") ||
    trend.toLowerCase().includes("giảm");

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 text-xs text-foreground">
      {isDecreasing ? (
        <TrendingDownIcon className="size-3.5 text-destructive" />
      ) : (
        <TrendingUpIcon className="size-3.5 text-primary" />
      )}
      {trend}
    </span>
  );
}

interface AnimalScrollytellingProps {
  animal: Animal;
  locale: Locale;
  show3d: boolean;
  onToggle3d: () => void;
  onSponsor: () => void;
}

export function AnimalScrollytelling({
  animal,
  locale,
  show3d,
  onToggle3d,
  onSponsor,
}: AnimalScrollytellingProps) {
  const t = useTranslations("details");
  const shouldReduce = useReducedMotion();
  const sectionRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [soundPlaying, setSoundPlaying] = useState(false);
  const [selectedFact, setSelectedFact] = useState<AnimalFact | null>(null);
  const [factSheetOpen, setFactSheetOpen] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const chapters = useMemo(
    () => buildChapters(animal, locale, t),
    [animal, locale, t],
  );

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const layerScrollY = useTransform(scrollYProgress, [0, 1], [0, 1000]);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.08, 1.22]);
  const imageOpacity = useTransform(
    scrollYProgress,
    [0, 0.15, 0.85, 1],
    [1, 0.92, 0.88, 0.82],
  );
  const driftY = useTransform(scrollYProgress, [0, 0.5, 1], [-30, 20, -12]);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const idx = Math.min(Math.floor(v * chapters.length), chapters.length - 1);
    setActiveIndex(idx);
  });

  const name = locale === "vi" ? animal.nameVi : animal.nameEn;

  const openFactDetail = (fact: AnimalFact) => {
    setSelectedFact(fact);
    setFactSheetOpen(true);
  };

  const closeFactDetail = (open: boolean) => {
    setFactSheetOpen(open);
    if (!open) setSelectedFact(null);
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/${locale}/animal/${animal.slug}`;
    if (navigator.share) {
      await navigator.share({ url, title: name });
    } else {
      await navigator.clipboard.writeText(url);
    }
  };

  const toggleSoundscape = () => {
    if (!animal.soundscapeUrl) return;
    if (!audioRef.current) {
      audioRef.current = new Audio(animal.soundscapeUrl);
      audioRef.current.loop = true;
    }
    if (soundPlaying) {
      audioRef.current.pause();
      setSoundPlaying(false);
    } else {
      void audioRef.current.play();
      setSoundPlaying(true);
    }
  };

  return (
    <section
      ref={sectionRef}
      className="relative bg-background"
      style={{ height: `${chapters.length * 100}vh` }}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Background layers */}
        <div className="absolute inset-0">
          {chapters.map((chapter, idx) => (
            <motion.div
              key={chapter.id}
              className="absolute inset-0"
              animate={{ opacity: activeIndex === idx ? 1 : 0 }}
              transition={{
                duration: shouldReduce ? 0 : 0.9,
                ease: "easeInOut",
              }}
            >
              {activeIndex === idx &&
              show3d &&
              animal.model3dUrl &&
              chapter.type === "intro" ? (
                <div className="absolute inset-0 bg-muted">
                  <ModelViewer3D src={animal.model3dUrl} alt={name} />
                </div>
              ) : (
                <motion.div
                  className="absolute inset-0"
                  style={
                    shouldReduce
                      ? undefined
                      : { scale: activeIndex === idx ? imageScale : 1 }
                  }
                >
                  <Image
                    src={chapter.image}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="100vw"
                    priority={idx === 0}
                  />
                </motion.div>
              )}
              <div
                className="absolute inset-0 bg-background/55"
                style={{ opacity: activeIndex === idx ? 1 : 0 }}
              />
              <ParallaxLayer
                speed={0}
                scrollY={layerScrollY}
                className="absolute inset-0 pointer-events-none"
                style={{ background: chapter.halo }}
                animate={{ opacity: activeIndex === idx ? 0.45 : 0 }}
                transition={{ duration: 0.8 }}
              />
            </motion.div>
          ))}

          <motion.div
            className="absolute inset-0 pointer-events-none"
            style={shouldReduce ? undefined : { opacity: imageOpacity }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-background/20" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-transparent to-background/80" />
        </div>

        {/* Progress rail */}
        <div className="absolute right-5 top-1/2 z-20 flex -translate-y-1/2 flex-col gap-2.5 md:right-8">
          {chapters.map((chapter, idx) => (
            <motion.div
              key={chapter.id}
              title={chapter.label}
              className="rounded-full origin-center"
              animate={{
                height: activeIndex === idx ? 28 : 10,
                width: 8,
                backgroundColor:
                  activeIndex === idx
                    ? "var(--accent)"
                    : "color-mix(in oklch, var(--foreground) 22%, transparent)",
              }}
              transition={{ duration: shouldReduce ? 0 : 0.35 }}
            />
          ))}
        </div>

        <div className="absolute right-5 bottom-8 z-20 md:right-8">
          <motion.p
            key={activeIndex}
            className="font-body text-xs font-medium tracking-widest text-muted-foreground"
            initial={shouldReduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {String(activeIndex + 1).padStart(2, "0")} /{" "}
            {String(chapters.length).padStart(2, "0")}
          </motion.p>
        </div>

        {/* Chapter panels */}
        {chapters.map((chapter, idx) => {
          const isActive = activeIndex === idx;
          const isPast = activeIndex > idx;

          if (chapter.type === "facts" && chapter.facts) {
            return (
              <motion.div
                key={chapter.id}
                className="absolute right-1/5 top-1/3 z-10 flex items-center justify-center px-6 pointer-events-none"
                animate={{
                  opacity: isActive ? 1 : 0,
                  y: isActive ? 0 : isPast ? 24 : -24,
                  pointerEvents: isActive ? "auto" : "none",
                }}
                transition={{ duration: shouldReduce ? 0 : 0.55 }}
              >
                <div className="w-full max-w-lg rounded-2xl border border-border/50 bg-card/80 p-6 shadow-lg backdrop-blur-md md:p-8">
                  <motion.span
                    className="mb-4 inline-flex items-center gap-2 rounded-full bg-accent/15 px-3 py-0.5 font-body text-xs font-medium uppercase tracking-wide"
                    style={{ color: chapter.accent }}
                  >
                    <LightbulbIcon className="size-3.5" />
                    {chapter.label}
                  </motion.span>
                  <h2 className="font-display mb-2 text-3xl font-bold text-foreground md:text-4xl">
                    {chapter.title}
                  </h2>
                  <p className="mb-5 font-body text-sm text-muted-foreground">
                    {t("factsTapHint")}
                  </p>
                  <ul className="flex flex-col gap-2">
                    {chapter.facts.map((fact, i) => {
                      const title =
                        locale === "vi" ? fact.titleVi : fact.titleEn;
                      return (
                        <motion.li
                          key={`${title}-${i}`}
                          initial={
                            shouldReduce ? false : { opacity: 0, x: -12 }
                          }
                          animate={isActive ? { opacity: 1, x: 0 } : {}}
                          transition={{
                            delay: shouldReduce ? 0 : i * 0.06,
                            duration: 0.35,
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => openFactDetail(fact)}
                            className="group flex w-full items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/60 px-4 py-3 text-left transition-colors hover:border-primary/40 hover:bg-muted/80"
                          >
                            <span className="font-body text-sm font-medium text-foreground md:text-base">
                              {title}
                            </span>
                            <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                          </button>
                        </motion.li>
                      );
                    })}
                  </ul>
                </div>
              </motion.div>
            );
          }

          if (chapter.type === "gallery" && chapter.galleryImages) {
            return (
              <motion.div
                key={chapter.id}
                className="absolute inset-0 z-10 flex items-center justify-center px-6 pointer-events-none"
                animate={{
                  opacity: isActive ? 1 : 0,
                  y: isActive ? 0 : isPast ? 24 : -24,
                  pointerEvents: isActive ? "auto" : "none",
                }}
                transition={{ duration: shouldReduce ? 0 : 0.55 }}
              >
                <div className="w-full max-w-4xl">
                  <motion.span
                    className="mb-4 inline-block rounded-full bg-accent/15 px-3 py-0.5 font-body text-xs font-medium uppercase tracking-wide"
                    style={{ color: chapter.accent }}
                  >
                    {chapter.label}
                  </motion.span>
                  <h2 className="font-display mb-6 text-3xl font-bold text-foreground md:text-4xl">
                    {chapter.title}
                  </h2>
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                    {chapter.galleryImages.map((src, i) => (
                      <motion.div
                        key={src + i}
                        className="relative aspect-square overflow-hidden rounded-xl border border-border/60 bg-card/80 backdrop-blur-sm"
                        initial={
                          shouldReduce ? false : { opacity: 0, scale: 0.94 }
                        }
                        animate={isActive ? { opacity: 1, scale: 1 } : {}}
                        transition={{
                          delay: shouldReduce ? 0 : i * 0.06,
                          duration: 0.4,
                        }}
                      >
                        <Image
                          src={src}
                          alt={`${name} ${i + 1}`}
                          fill
                          className="object-cover"
                          sizes="(max-width: 768px) 50vw, 33vw"
                        />
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            );
          }

          if (chapter.type === "cta") {
            return (
              <motion.div
                key={chapter.id}
                className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-5 px-6 pointer-events-none"
                animate={{
                  opacity: isActive ? 1 : 0,
                  scale: isActive ? 1 : 0.96,
                  pointerEvents: isActive ? "auto" : "none",
                }}
                transition={{ duration: shouldReduce ? 0 : 0.55 }}
              >
                <motion.span className="inline-block rounded-full bg-accent/15 px-3 py-0.5 font-body text-xs font-medium uppercase tracking-wide text-accent-foreground">
                  {chapter.label}
                </motion.span>
                <h2 className="font-display text-center text-3xl font-bold text-foreground md:text-5xl">
                  {name}
                </h2>
                <p className="max-w-md text-center text-sm text-muted-foreground md:text-base">
                  {t("chapterActionBody")}
                </p>
                <div className="flex flex-col items-center gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
                  <Link
                    href={`/${locale}/animal/${animal.slug}/game`}
                    className="flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                  >
                    <Gamepad2Icon className="size-4" />
                    {t("playGame")}
                  </Link>
                  <button
                    type="button"
                    onClick={onSponsor}
                    className="flex items-center gap-2 rounded-xl border border-border bg-card/90 px-6 py-3 text-sm font-medium backdrop-blur-sm hover:bg-muted"
                  >
                    <HeartIcon className="size-4 text-red-500" />
                    {t("sponsor")}
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    className="flex items-center gap-2 rounded-xl border border-border bg-card/90 px-6 py-3 text-sm font-medium backdrop-blur-sm hover:bg-muted"
                  >
                    <Share2Icon className="size-4" />
                    {t("share")}
                  </button>
                </div>
                {animal.greenEnergyScore != null && (
                  <p className="text-sm text-muted-foreground">
                    {t("greenEnergy", { score: animal.greenEnergyScore })}
                  </p>
                )}
              </motion.div>
            );
          }

          return (
            <motion.div
              key={chapter.id}
              className={`absolute z-10 ${chapter.position} ${chapter.panelClasses}`}
              style={shouldReduce ? undefined : { y: isActive ? driftY : 0 }}
              animate={{
                opacity: isActive ? 1 : 0,
                scale: isActive ? 1 : 0.96,
                y: isActive ? 0 : isPast ? 28 : -28,
                pointerEvents: isActive ? "auto" : "none",
              }}
              transition={{
                duration: shouldReduce ? 0 : 0.55,
                ease: [0.25, 0.1, 0.25, 1],
              }}
            >
              <div className="rounded-2xl border border-border/50 bg-card/75 p-6 shadow-lg backdrop-blur-md md:p-8">
                <motion.span
                  className="mb-4 inline-block rounded-full bg-accent/15 px-3 py-0.5 font-body text-xs font-medium uppercase tracking-wide"
                  style={{ color: chapter.accent }}
                  animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 8 }}
                  transition={{ duration: 0.35, delay: isActive ? 0.08 : 0 }}
                >
                  {chapter.label}
                </motion.span>

                <motion.h2
                  className="font-display mb-3 text-3xl leading-tight tracking-tight text-foreground md:text-4xl"
                  animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 10 }}
                  transition={{ duration: 0.4, delay: isActive ? 0.12 : 0 }}
                >
                  {chapter.title}
                </motion.h2>

                {chapter.type === "intro" && (
                  <motion.div
                    className="mb-4 flex flex-wrap items-center gap-2"
                    animate={{ opacity: isActive ? 1 : 0 }}
                    transition={{ delay: isActive ? 0.16 : 0 }}
                  >
                    <RedListBadge
                      status={animal.redListStatus}
                      className="px-2.5 py-0.5 text-xs"
                    />
                    {animal.population && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-xs text-foreground">
                        <UsersIcon className="size-3" />
                        {animal.population}
                      </span>
                    )}
                    {animal.conservationTrend && (
                      <TrendBadge trend={animal.conservationTrend} />
                    )}
                  </motion.div>
                )}

                {chapter.type === "intro" && (
                  <motion.p
                    className="mb-4 font-body text-sm italic text-muted-foreground"
                    animate={{ opacity: isActive ? 1 : 0 }}
                    transition={{ delay: isActive ? 0.2 : 0 }}
                  >
                    {t("scientificName")}: {chapter.body}
                  </motion.p>
                )}

                {chapter.type !== "intro" && chapter.body && (
                  <motion.p
                    className={`font-body text-sm leading-relaxed text-muted-foreground md:text-base ${
                      chapter.type === "threats" ? "whitespace-pre-line" : ""
                    }`}
                    animate={{
                      opacity: isActive ? 1 : 0,
                      y: isActive ? 0 : 12,
                    }}
                    transition={{ duration: 0.45, delay: isActive ? 0.2 : 0 }}
                  >
                    {chapter.body}
                  </motion.p>
                )}

                {chapter.type === "regions" && chapter.regionNames && (
                  <motion.ul
                    className="mt-4 flex flex-col gap-2"
                    animate={{ opacity: isActive ? 1 : 0 }}
                    transition={{ delay: isActive ? 0.24 : 0 }}
                  >
                    {animal.regions.map((region) => (
                      <li
                        key={region.slug}
                        className="flex items-center gap-2 text-sm text-foreground"
                      >
                        <MapPinIcon className="size-4 shrink-0 text-primary" />
                        <span>
                          {locale === "vi" ? region.nameVi : region.nameEn}
                          <span className="text-muted-foreground">
                            {" "}
                            — {region.province}
                          </span>
                        </span>
                      </li>
                    ))}
                  </motion.ul>
                )}

                {chapter.type === "threats" && (
                  <motion.div
                    className="mt-3 flex items-center gap-2 text-destructive"
                    animate={{ opacity: isActive ? 1 : 0 }}
                  >
                    <AlertTriangleIcon className="size-4" />
                    <span className="text-xs font-medium uppercase tracking-wide">
                      {t("threats")}
                    </span>
                  </motion.div>
                )}

                {chapter.type === "intro" && (
                  <motion.div
                    className="mt-5 flex flex-wrap gap-2"
                    animate={{ opacity: isActive ? 1 : 0 }}
                    transition={{ delay: isActive ? 0.28 : 0 }}
                  >
                    {animal.model3dUrl && (
                      <button
                        type="button"
                        onClick={onToggle3d}
                        className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/80 px-3 py-1.5 text-xs font-medium hover:bg-muted"
                      >
                        <BoxIcon className="size-3.5" />
                        {show3d ? t("view2d") : t("view3d")}
                      </button>
                    )}
                    {animal.soundscapeUrl && (
                      <button
                        type="button"
                        onClick={toggleSoundscape}
                        className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/80 px-3 py-1.5 text-xs font-medium hover:bg-muted"
                      >
                        <Volume2Icon className="size-3.5" />
                        {soundPlaying ? t("soundscapeOff") : t("soundscapeOn")}
                      </button>
                    )}
                  </motion.div>
                )}

                <motion.div
                  className="mt-5 h-px origin-left"
                  style={{ background: chapter.accent }}
                  animate={{
                    scaleX: isActive ? 1 : 0,
                    opacity: isActive ? 1 : 0,
                  }}
                  transition={{ duration: 0.7, delay: isActive ? 0.32 : 0 }}
                />
              </div>
            </motion.div>
          );
        })}

        {/* Scroll hint */}
        <motion.div
          className="absolute bottom-6 left-1/2 z-20 -translate-x-1/2"
          animate={{ opacity: activeIndex < chapters.length - 1 ? 0.5 : 0 }}
        >
          <p className="mb-1 text-center font-body text-[10px] uppercase tracking-widest text-muted-foreground">
            {t("scrollHint")}
          </p>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            className="mx-auto text-muted-foreground/50"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M12 5v14M5 12l7 7 7-7" />
          </svg>
        </motion.div>
      </div>

      <Sheet open={factSheetOpen} onOpenChange={closeFactDetail}>
        <SheetContent side="right" className="overflow-y-auto rounded-t-2xl">
          {selectedFact && (
            <>
              <SheetHeader className="pr-10 text-left">
                <SheetTitle className="font-display text-xl leading-snug md:text-2xl">
                  {locale === "vi"
                    ? selectedFact.titleVi
                    : selectedFact.titleEn}
                </SheetTitle>
                <SheetDescription className="sr-only">
                  {t("facts")}
                </SheetDescription>
              </SheetHeader>
              <p className="px-4 pb-6 font-body text-sm leading-relaxed text-foreground/90 md:text-base">
                {locale === "vi"
                  ? selectedFact.contentVi
                  : selectedFact.contentEn}
              </p>
            </>
          )}
        </SheetContent>
      </Sheet>
    </section>
  );
}
