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
  type MotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { type ReactNode, useMemo, useRef, useState } from "react";

import { ModelViewer3D } from "@/components/animal/ModelViewer3D";
import { ParkAnimalManagementCard } from "@/components/features/park/ParkAnimalManagementCard";
import { RedListBadge } from "@/components/ui/RedListBadge";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { Locale } from "@/i18n/config";
import { useUserStore } from "@/store/userStore";
import type { Animal, AnimalFact } from "@/types/animal";
import type { ParkAnimalRecordWithPark } from "@/types/parkAnimalRecord";

type ChapterType =
  | "intro"
  | "overview"
  | "story"
  | "facts"
  | "threats"
  | "gallery"
  | "regions"
  | "management"
  | "cta";

interface Chapter {
  id: string;
  type: ChapterType;
  label: string;
  title: string;
  body: string;
  accent: string;
  halo: string;
  position: string;
  panelClasses: string;
  facts?: AnimalFact[];
  galleryImages?: string[];
  regionNames?: string[];
  parkRecords?: ParkAnimalRecordWithPark[];
}

const PANEL_LAYOUTS = [
  {
    position: "top-[10%] right-[5%] md:right-[7%]",
    panelClasses: "max-w-md",
    accent: "color-mix(in oklch, var(--primary) 78%, transparent)",
    halo: "radial-gradient(circle at 72% 30%, color-mix(in oklch, var(--primary) 18%, transparent), transparent 42%)",
  },
  {
    position: "top-[22%] right-[5%] md:right-[7%]",
    panelClasses: "max-w-md",
    accent: "color-mix(in oklch, var(--accent) 90%, transparent)",
    halo: "radial-gradient(circle at 68% 28%, color-mix(in oklch, var(--accent) 18%, transparent), transparent 44%)",
  },
  {
    position: "top-[34%] right-[5%] md:right-[7%]",
    panelClasses: "max-w-md",
    accent: "color-mix(in oklch, var(--chart-3) 88%, transparent)",
    halo: "radial-gradient(circle at 70% 70%, color-mix(in oklch, var(--chart-3) 20%, transparent), transparent 46%)",
  },
  {
    position: "top-[16%] right-[5%] md:right-[7%]",
    panelClasses: "max-w-lg",
    accent: "color-mix(in oklch, var(--destructive) 82%, transparent)",
    halo: "radial-gradient(circle at 72% 38%, color-mix(in oklch, var(--destructive) 20%, transparent), transparent 48%)",
  },
] as const;

function layoutForIndex(index: number) {
  return PANEL_LAYOUTS[index % PANEL_LAYOUTS.length];
}

function useChapterOpacity(
  index: number,
  total: number,
  scrollYProgress: MotionValue<number>,
) {
  const segment = 1 / total;
  const fade = segment * 0.35;
  const start = index * segment;
  const end = (index + 1) * segment;

  return useTransform(
    scrollYProgress,
    [Math.max(0, start), start + fade, end - fade, Math.min(1, end)],
    [0, 1, 1, 0],
  );
}

function Model3DStage({
  animal,
  name,
  show3d,
  placeholder,
}: {
  animal: Animal;
  name: string;
  show3d: boolean;
  placeholder: string;
}) {
  const hasModel = Boolean(animal.model3dUrl);

  return (
    <div className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center px-6 md:justify-start md:pl-[8%]">
      <div
        className={`relative h-[min(52vh,440px)] w-[min(88vw,440px)] overflow-hidden rounded-3xl border border-border/50 bg-[var(--surface-animal-stage)] shadow-sm ${
          hasModel ? "pointer-events-auto" : ""
        }`}
      >
        {hasModel && show3d ? (
          <ModelViewer3D
            src={animal.model3dUrl!}
            alt={name}
            className="h-full md:h-full"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
            <BoxIcon className="size-10 text-muted-foreground/40" />
            <p className="max-w-xs font-body text-sm text-muted-foreground">
              {placeholder}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function ChapterAccentGlow({
  index,
  total,
  scrollYProgress,
  halo,
  shouldReduce,
}: {
  index: number;
  total: number;
  scrollYProgress: MotionValue<number>;
  halo: string;
  shouldReduce: boolean | null;
}) {
  const opacity = useChapterOpacity(index, total, scrollYProgress);
  const glowOpacity = useTransform(
    opacity,
    [0, 1],
    [0, shouldReduce ? 0.2 : 0.35],
  );

  return (
    <motion.div
      className="pointer-events-none absolute inset-0"
      style={{ opacity: glowOpacity, background: halo }}
    />
  );
}

function ScrollChapterLayer({
  index,
  total,
  scrollYProgress,
  activeIndex,
  className,
  children,
}: {
  index: number;
  total: number;
  scrollYProgress: MotionValue<number>;
  activeIndex: number;
  className?: string;
  children: ReactNode;
}) {
  const opacity = useChapterOpacity(index, total, scrollYProgress);

  return (
    <motion.div
      className={`${className ?? ""} ${
        activeIndex === index ? "pointer-events-auto" : "pointer-events-none"
      }`}
      style={{ opacity }}
    >
      {children}
    </motion.div>
  );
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
  parkRecords: ParkAnimalRecordWithPark[],
): Chapter[] {
  const name = locale === "vi" ? animal.nameVi : animal.nameEn;
  const description =
    locale === "vi" ? animal.descriptionVi : animal.descriptionEn;
  const story = locale === "vi" ? animal.storyVi : animal.storyEn;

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
    });
  };

  pushChapter({
    id: "intro",
    type: "intro",
    label: t("chapterIntro"),
    title: name,
    body: animal.scientificName,
  });

  if (description.trim()) {
    pushChapter({
      id: "overview",
      type: "overview",
      label: t("chapterOverview"),
      title: name,
      body: description,
    });
  }

  if (isMeaningfulText(story)) {
    pushChapter({
      id: "story",
      type: "story",
      label: t("story"),
      title: name,
      body: story,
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
    });
  }

  if (animal.galleryImages.length > 1) {
    pushChapter({
      id: "gallery",
      type: "gallery",
      label: t("gallery"),
      title: t("gallery"),
      body: "",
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
      regionNames,
    });
  }

  if (parkRecords.length > 0) {
    pushChapter({
      id: "management",
      type: "management",
      label: t("chapterManagement"),
      title: t("chapterManagement"),
      body: t("chapterManagementBody"),
      parkRecords,
    });
  }

  pushChapter({
    id: "cta",
    type: "cta",
    label: t("chapterAction"),
    title: t("chapterAction"),
    body: "",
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
  parkRecords?: ParkAnimalRecordWithPark[];
}

export function AnimalScrollytelling({
  animal,
  locale,
  show3d,
  onToggle3d,
  onSponsor,
  parkRecords = [],
}: AnimalScrollytellingProps) {
  const t = useTranslations("details");
  const shouldReduce = useReducedMotion();
  const sectionRef = useRef<HTMLDivElement>(null);
  const exploredRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [soundPlaying, setSoundPlaying] = useState(false);
  const [selectedFact, setSelectedFact] = useState<AnimalFact | null>(null);
  const [factSheetOpen, setFactSheetOpen] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const trackAnimalExplored = useUserStore(
    (state) => state.trackAnimalExplored,
  );
  const trackAnimalShared = useUserStore((state) => state.trackAnimalShared);

  const chapters = useMemo(
    () => buildChapters(animal, locale, t, parkRecords),
    [animal, locale, t, parkRecords],
  );

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const idx = Math.min(
      Math.max(0, Math.round(v * chapters.length - 0.5)),
      chapters.length - 1,
    );
    setActiveIndex(idx);

    if (!exploredRef.current && v >= 0.65) {
      exploredRef.current = true;
      trackAnimalExplored(animal.slug);
    }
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
    trackAnimalShared(animal.slug);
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
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-background">
        {/* Static background + subtle chapter accent glow */}
        <div className="absolute inset-0 bg-[var(--gradient-hero)]" />
        {chapters.map((chapter, idx) => (
          <ChapterAccentGlow
            key={chapter.id}
            index={idx}
            total={chapters.length}
            scrollYProgress={scrollYProgress}
            halo={chapter.halo}
            shouldReduce={shouldReduce}
          />
        ))}

        <Model3DStage
          animal={animal}
          name={name}
          show3d={show3d}
          placeholder={t("model3dPlaceholder")}
        />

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
          if (chapter.type === "facts" && chapter.facts) {
            return (
              <ScrollChapterLayer
                key={chapter.id}
                index={idx}
                total={chapters.length}
                scrollYProgress={scrollYProgress}
                activeIndex={activeIndex}
                className="absolute inset-0 z-10 flex items-center justify-center px-6 md:justify-end md:pr-[8%]"
              >
                <div className="w-full max-w-md rounded-2xl border border-border/50 bg-card/90 p-6 shadow-lg backdrop-blur-md md:p-8">
                  <span
                    className="mb-4 inline-flex items-center gap-2 rounded-full bg-accent/15 px-3 py-0.5 font-body text-xs font-medium uppercase tracking-wide"
                    style={{ color: chapter.accent }}
                  >
                    <LightbulbIcon className="size-3.5" />
                    {chapter.label}
                  </span>
                  <h2 className="font-display mb-2 text-2xl font-bold text-foreground md:text-3xl">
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
                        <li key={`${title}-${i}`}>
                          <button
                            type="button"
                            onClick={() => openFactDetail(fact)}
                            className="group flex w-full items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/80 px-4 py-3 text-left transition-colors hover:border-primary/40 hover:bg-muted/80"
                          >
                            <span className="font-body text-sm font-medium text-foreground">
                              {title}
                            </span>
                            <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </ScrollChapterLayer>
            );
          }

          if (chapter.type === "gallery" && chapter.galleryImages) {
            return (
              <ScrollChapterLayer
                key={chapter.id}
                index={idx}
                total={chapters.length}
                scrollYProgress={scrollYProgress}
                activeIndex={activeIndex}
                className="absolute inset-0 z-10 flex items-center justify-center px-6 md:justify-end md:pr-[6%]"
              >
                <div className="w-full max-w-lg">
                  <span
                    className="mb-4 inline-block rounded-full bg-accent/15 px-3 py-0.5 font-body text-xs font-medium uppercase tracking-wide"
                    style={{ color: chapter.accent }}
                  >
                    {chapter.label}
                  </span>
                  <h2 className="font-display mb-6 text-2xl font-bold text-foreground md:text-3xl">
                    {chapter.title}
                  </h2>
                  <div className="grid grid-cols-2 gap-3">
                    {chapter.galleryImages.map((src, i) => (
                      <div
                        key={src + i}
                        className="relative aspect-square overflow-hidden rounded-xl border border-border/60 bg-card"
                      >
                        <Image
                          src={src}
                          alt={`${name} ${i + 1}`}
                          fill
                          className="object-cover"
                          sizes="(max-width: 768px) 50vw, 25vw"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </ScrollChapterLayer>
            );
          }

          if (chapter.type === "management" && chapter.parkRecords) {
            return (
              <ScrollChapterLayer
                key={chapter.id}
                index={idx}
                total={chapters.length}
                scrollYProgress={scrollYProgress}
                activeIndex={activeIndex}
                className="absolute inset-0 z-10 flex items-center justify-center overflow-y-auto px-6 py-24 md:justify-end md:pr-[6%]"
              >
                <div className="w-full max-w-lg">
                  <span
                    className="mb-4 inline-block rounded-full bg-accent/15 px-3 py-0.5 font-body text-xs font-medium uppercase tracking-wide"
                    style={{ color: chapter.accent }}
                  >
                    {chapter.label}
                  </span>
                  <h2 className="font-display mb-2 text-2xl font-bold text-foreground md:text-3xl">
                    {chapter.title}
                  </h2>
                  <p className="mb-5 font-body text-sm text-muted-foreground">
                    {chapter.body}
                  </p>
                  <div className="flex max-h-[55vh] flex-col gap-4 overflow-y-auto pr-1">
                    {chapter.parkRecords.map((record) => (
                      <ParkAnimalManagementCard
                        key={record.id}
                        record={record}
                        locale={locale}
                        title={
                          locale === "vi"
                            ? record.parkNameVi
                            : record.parkNameEn
                        }
                        titleHref={`/${locale}/park/${record.parkSlug}`}
                      />
                    ))}
                  </div>
                </div>
              </ScrollChapterLayer>
            );
          }

          if (chapter.type === "cta") {
            return (
              <ScrollChapterLayer
                key={chapter.id}
                index={idx}
                total={chapters.length}
                scrollYProgress={scrollYProgress}
                activeIndex={activeIndex}
                className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-5 px-6 md:items-end md:pr-[8%]"
              >
                <div className="flex w-full max-w-md flex-col items-center gap-5 md:items-start">
                  <span className="inline-block rounded-full bg-accent/15 px-3 py-0.5 font-body text-xs font-medium uppercase tracking-wide text-accent-foreground">
                    {chapter.label}
                  </span>
                  <h2 className="font-display text-center text-3xl font-bold text-foreground md:text-left md:text-4xl">
                    {name}
                  </h2>
                  <p className="text-center text-sm text-muted-foreground md:text-left md:text-base">
                    {t("chapterActionBody")}
                  </p>
                  <div className="flex flex-col items-center gap-3 sm:flex-row sm:flex-wrap md:justify-start">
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
                </div>
              </ScrollChapterLayer>
            );
          }

          return (
            <ScrollChapterLayer
              key={chapter.id}
              index={idx}
              total={chapters.length}
              scrollYProgress={scrollYProgress}
              activeIndex={activeIndex}
              className={`absolute z-10 ${chapter.position} ${chapter.panelClasses}`}
            >
              <div className="rounded-2xl border border-border/50 bg-card/90 p-6 shadow-lg backdrop-blur-md md:p-8">
                <span
                  className="mb-4 inline-block rounded-full bg-accent/15 px-3 py-0.5 font-body text-xs font-medium uppercase tracking-wide"
                  style={{ color: chapter.accent }}
                >
                  {chapter.label}
                </span>

                <h2 className="font-display mb-3 text-2xl leading-tight tracking-tight text-foreground md:text-3xl">
                  {chapter.title}
                </h2>

                {chapter.type === "intro" && (
                  <div className="mb-4 flex flex-wrap items-center gap-2">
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
                  </div>
                )}

                {chapter.type === "intro" && (
                  <p className="mb-4 font-body text-sm italic text-muted-foreground">
                    {t("scientificName")}: {chapter.body}
                  </p>
                )}

                {chapter.type !== "intro" && chapter.body && (
                  <p
                    className={`font-body text-sm leading-relaxed text-muted-foreground md:text-base ${
                      chapter.type === "threats" ? "whitespace-pre-line" : ""
                    }`}
                  >
                    {chapter.body}
                  </p>
                )}

                {chapter.type === "regions" && chapter.regionNames && (
                  <ul className="mt-4 flex flex-col gap-2">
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
                  </ul>
                )}

                {chapter.type === "threats" && (
                  <div className="mt-3 flex items-center gap-2 text-destructive">
                    <AlertTriangleIcon className="size-4" />
                    <span className="text-xs font-medium uppercase tracking-wide">
                      {t("threats")}
                    </span>
                  </div>
                )}

                {chapter.type === "intro" && (
                  <div className="mt-5 flex flex-wrap gap-2">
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
                  </div>
                )}

                <div
                  className="mt-5 h-px"
                  style={{ background: chapter.accent }}
                />
              </div>
            </ScrollChapterLayer>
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
        <SheetContent side="right" className="overflow-y-auto rounded-tl-2xl">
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
