"use client";

import { ScanSearchIcon } from "lucide-react";
import { MotionConfig } from "motion/react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { ModelViewer3D } from "@/components/features/animal/ModelViewer3D";
import { ActionSection } from "@/components/features/details/sections/ActionSection";
import { FactsSection } from "@/components/features/details/sections/FactsSection";
import { GallerySection } from "@/components/features/details/sections/GallerySection";
import { HeroSection } from "@/components/features/details/sections/HeroSection";
import { JournalChecklist } from "@/components/features/details/sections/JournalChecklist";
import {
  localized,
  Tape,
} from "@/components/features/details/sections/JournalChrome";
import { JournalTabs } from "@/components/features/details/sections/JournalTabs";
import { ProfileSection } from "@/components/features/details/sections/ProfileSection";
import { QuickQuizSection } from "@/components/features/details/sections/QuickQuizSection";
import { RegionsSection } from "@/components/features/details/sections/RegionsSection";
import { StorySection } from "@/components/features/details/sections/StorySection";
import { ThreatsSection } from "@/components/features/details/sections/ThreatsSection";
import { useDeepAnimalExploration } from "@/hooks/use-deep-animal-exploration";
import type { Locale } from "@/i18n/config";
import {
  describeJournal,
  type JournalChapterId,
  type JournalTaskId,
} from "@/lib/animal-journal";
import { useUserStore } from "@/store/userStore";
import type { Animal } from "@/types/animal";

interface AnimalStaticDetailProps {
  animal: Animal;
  locale: Locale;
  onSponsor: () => void;
}

export function AnimalStaticDetail({
  animal,
  locale,
  onSponsor,
}: AnimalStaticDetailProps) {
  const t = useTranslations("details");
  const [soundPlaying, setSoundPlaying] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [done, setDone] = useState<ReadonlySet<JournalTaskId>>(new Set());
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const trackAnimalShared = useUserStore((state) => state.trackAnimalShared);
  const stampEarned = useUserStore((state) =>
    state.hasStamp(`explore_${animal.slug}`),
  );

  const name = locale === "vi" ? animal.nameVi : animal.nameEn;
  const description =
    locale === "vi" ? animal.descriptionVi : animal.descriptionEn;
  const story = localized(locale, animal.storyVi, animal.storyEn);
  const journal = useMemo(() => describeJournal(animal), [animal]);
  const chapterIndex = (chapter: JournalChapterId) =>
    journal.chapters.indexOf(chapter);

  useDeepAnimalExploration(animal.slug);

  const markDone = useCallback((task: JournalTaskId) => {
    setDone((current) =>
      current.has(task) ? current : new Set(current).add(task),
    );
  }, []);
  const complete = useMemo(
    () => ({
      story: () => markDone("story"),
      profile: () => markDone("profile"),
      facts: () => markDone("facts"),
      quiz: () => markDone("quiz"),
      threats: () => markDone("threats"),
      gallery: () => markDone("gallery"),
    }),
    [markDone],
  );

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      audioRef.current = null;
    };
  }, []);

  const toggleSoundscape = () => {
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
    markDone("sound");
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/${locale}/animal/${animal.slug}`;
    try {
      if (navigator.share) {
        await navigator.share({ url, title: name });
        setShareFeedback(t("shareSuccess"));
      } else {
        await navigator.clipboard.writeText(url);
        setShareFeedback(t("shareFallback"));
      }
      trackAnimalShared(animal.slug);
    } catch {
      setShareFeedback(t("shareFailed"));
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-paper bg-(image:--gradient-kraft) bg-size-[18px_18px] text-ink">
        <JournalTabs chapters={journal.chapters} locale={locale} />
        <HeroSection
          animal={animal}
          locale={locale}
          actionSlot={
            <ActionSection
              animal={animal}
              locale={locale}
              soundPlaying={soundPlaying}
              onSponsor={onSponsor}
              onShare={handleShare}
              onToggleSoundscape={toggleSoundscape}
              hasModel3d={!!animal.model3dUrl}
            />
          }
        />
        {shareFeedback ? (
          <p
            aria-live="polite"
            className="font-cute mx-auto -mt-8 max-w-6xl px-4 text-base font-semibold text-primary sm:px-6"
          >
            {shareFeedback}
          </p>
        ) : null}

        {animal.profile && journal.chapters.includes("profile") ? (
          <ProfileSection
            profile={animal.profile}
            name={name}
            locale={locale}
            index={chapterIndex("profile")}
            onVisit={complete.profile}
          />
        ) : null}

        <StorySection
          description={description}
          story={story}
          scientificName={animal.scientificName}
          habitat={localized(
            locale,
            animal.profile?.habitatVi,
            animal.profile?.habitatEn,
          )}
          regionCount={animal.regions.length}
          index={chapterIndex("story")}
          onVisit={complete.story}
        />

        {animal.model3dUrl && (
          <section
            aria-labelledby="animal-model-3d-heading"
            className="py-10 md:py-14"
          >
            <div className="mx-auto max-w-5xl px-4 sm:px-6">
              <div className="relative rounded-3xl border-2 border-ink bg-paper-card p-4 shadow-[6px_6px_0_0_var(--ink)] sm:p-6">
                <Tape className="-top-3 left-10 -rotate-6" />
                <Tape className="-top-3 right-10 rotate-6" />
                <div className="mb-5 flex items-start gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-accent text-ink">
                    <ScanSearchIcon className="size-5" aria-hidden />
                  </span>
                  <div>
                    <p className="font-cute text-sm font-semibold tracking-wide text-stamp uppercase">
                      {t("journal.model.eyebrow")}
                    </p>
                    <h2
                      id="animal-model-3d-heading"
                      className="font-display text-2xl font-bold text-ink md:text-3xl"
                    >
                      {t("model3d")}
                    </h2>
                    <p className="mt-1 max-w-2xl text-base leading-relaxed text-ink/70">
                      {t("model3dHint")}
                    </p>
                  </div>
                </div>
                <div className="overflow-hidden rounded-2xl border-2 border-dashed border-paper-edge bg-paper">
                  <ModelViewer3D
                    src={animal.model3dUrl}
                    alt={t("model3dAlt", { name })}
                  />
                </div>
              </div>
            </div>
          </section>
        )}

        <FactsSection
          facts={journal.facts}
          locale={locale}
          index={chapterIndex("facts")}
          onAllFlipped={complete.facts}
        />
        <QuickQuizSection
          questions={journal.quiz}
          locale={locale}
          gameHref={`/${locale}/animal/${animal.slug}/game`}
          index={chapterIndex("quiz")}
          onComplete={complete.quiz}
        />
        <ThreatsSection
          threats={animal.threats}
          threatCards={animal.threatCards ?? []}
          locale={locale}
          index={chapterIndex("threats")}
          onHelpOpened={complete.threats}
        />
        <RegionsSection
          regions={animal.regions}
          locale={locale}
          index={chapterIndex("regions")}
        />
        <GallerySection
          galleryImages={animal.galleryImages}
          name={name}
          index={chapterIndex("gallery")}
          onOpened={complete.gallery}
        />
        <JournalChecklist
          tasks={journal.tasks}
          done={done}
          stampEarned={stampEarned}
          locale={locale}
          slug={animal.slug}
          index={chapterIndex("checklist")}
          onShare={handleShare}
          onSponsor={onSponsor}
        />
      </div>
    </MotionConfig>
  );
}
