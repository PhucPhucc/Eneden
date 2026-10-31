"use client";

import { ScanSearchIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { ModelViewer3D } from "@/components/features/animal/ModelViewer3D";
import { ActionSection } from "@/components/features/details/sections/ActionSection";
import { AnimalShareCard } from "@/components/features/details/sections/AnimalShareCard";
import { EcologySection } from "@/components/features/details/sections/EcologySection";
import { FactsSection } from "@/components/features/details/sections/FactsSection";
import { GallerySection } from "@/components/features/details/sections/GallerySection";
import { HeroSection } from "@/components/features/details/sections/HeroSection";
import { JournalChecklist } from "@/components/features/details/sections/JournalChecklist";
import { JournalOutlineProvider } from "@/components/features/details/sections/JournalChrome";
import { JournalTabs } from "@/components/features/details/sections/JournalTabs";
import { ProfileSection } from "@/components/features/details/sections/ProfileSection";
import { ProtectionSection } from "@/components/features/details/sections/ProtectionSection";
import { QuickQuizSection } from "@/components/features/details/sections/QuickQuizSection";
import { RegionsSection } from "@/components/features/details/sections/RegionsSection";
import { SourcesSection } from "@/components/features/details/sections/SourcesSection";
import { StorySection } from "@/components/features/details/sections/StorySection";
import { ThreatsSection } from "@/components/features/details/sections/ThreatsSection";
import { ShareDialog } from "@/components/features/share/ShareDialog";
import {
  ChapterHeading,
  Fold,
  JournalPage,
  PaperCard,
  TapeCorners,
} from "@/components/ui/journal";
import { useDeepAnimalExploration } from "@/hooks/use-deep-animal-exploration";
import { PHONE_QUERY, useMediaQuery } from "@/hooks/use-media-query";
import type { Locale } from "@/i18n/config";
import { hasPlayableGames } from "@/lib/animal-games";
import {
  describeJournal,
  type JournalChapterId,
  type JournalTaskId,
  phoneTasks,
} from "@/lib/animal-journal";
import {
  getJournalTasksDone,
  hasProgressEvent,
  progressKeys,
} from "@/lib/gamification";
import { localize, localized } from "@/lib/locale-text";
import { useUserStore, useUserStoreHydrated } from "@/store/userStore";
import type { Animal } from "@/types/animal";

interface AnimalStaticDetailProps {
  animal: Animal;
  locale: Locale;
}

export function AnimalStaticDetail({
  animal,
  locale,
}: AnimalStaticDetailProps) {
  const t = useTranslations("details");
  const tShare = useTranslations("share");
  const [soundPlaying, setSoundPlaying] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  // Progress lives in localStorage, so wait for it to avoid a hydration flash.
  const hydrated = useUserStoreHydrated();
  const events = useUserStore((state) => state.events);
  const completeJournalTask = useUserStore(
    (state) => state.completeJournalTask,
  );
  const syncJournal = useUserStore((state) => state.syncJournal);
  const shareAnimal = useUserStore((state) => state.shareAnimal);

  const name = localize(animal, "name", locale);
  const description = localize(animal, "description", locale);
  const story = localized(locale, animal.storyVi, animal.storyEn);
  const journal = useMemo(() => describeJournal(animal), [animal]);
  // A phone hides some chapters (CSS), so their tasks leave its checklist
  // too, or the journal stamp could never be earned there. False while
  // hydrating, which only matters far below the fold.
  const phone = useMediaQuery(PHONE_QUERY);
  const tasks = useMemo(
    () => (phone ? phoneTasks(journal.tasks) : journal.tasks),
    [phone, journal.tasks],
  );
  const chapterIndex = (chapter: JournalChapterId) =>
    journal.chapters.indexOf(chapter);
  const stampName = useMemo(
    () => ({ vi: animal.nameVi, en: animal.nameEn }),
    [animal.nameVi, animal.nameEn],
  );
  const done = useMemo<ReadonlySet<JournalTaskId>>(
    () => (hydrated ? getJournalTasksDone(events, animal.slug) : new Set()),
    [hydrated, events, animal.slug],
  );
  const journalStamped =
    hydrated &&
    hasProgressEvent(events, () => progressKeys.journal(animal.slug));

  useDeepAnimalExploration(animal);

  // The task list follows the catalog; if it shrank, finish the journal now.
  useEffect(() => {
    if (!hydrated) return;
    syncJournal({
      animalSlug: animal.slug,
      tasks,
      name: stampName,
    });
  }, [hydrated, animal.slug, tasks, stampName, syncJournal]);

  const markDone = useCallback(
    (task: JournalTaskId) =>
      completeJournalTask({
        animalSlug: animal.slug,
        task,
        tasks,
        name: stampName,
      }),
    [animal.slug, tasks, stampName, completeJournalTask],
  );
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

  const openShare = () => {
    setShareUrl(`${window.location.origin}/${locale}/animal/${animal.slug}`);
  };
  const sharePayload = shareUrl
    ? {
        url: shareUrl,
        title: tShare("animal.metaTitle", { name }),
        text: tShare("animal.text", {
          name,
          status: t(`redListStatus.${animal.redListStatus}`).toLocaleLowerCase(
            locale,
          ),
        }),
      }
    : null;

  return (
    <JournalPage>
      <JournalOutlineProvider chapters={journal.chapters}>
        <JournalTabs chapters={journal.chapters} locale={locale} />
        <HeroSection
          animal={animal}
          locale={locale}
          actionSlot={
            <ActionSection
              animal={animal}
              locale={locale}
              soundPlaying={soundPlaying}
              onShare={openShare}
              onToggleSoundscape={toggleSoundscape}
            />
          }
        />

        {journal.chapters.includes("profile") ? (
          <ProfileSection
            profile={animal.profile}
            guide={{
              identification: animal.identification,
              diet: animal.dietDetails,
              habitat: animal.habitatDetails,
              reproduction: animal.reproduction,
            }}
            name={name}
            locale={locale}
            index={chapterIndex("profile")}
            onVisit={tasks.includes("profile") ? complete.profile : undefined}
          />
        ) : null}

        <StorySection
          description={description}
          story={story}
          scientificName={animal.scientificName}
          taxonomy={animal.taxonomy}
          subspecies={animal.subspecies}
          locale={locale}
          regionCount={animal.regions.length}
          index={chapterIndex("story")}
          onVisit={complete.story}
        />

        {animal.model3dUrl && (
          <section
            aria-labelledby="animal-model-3d-heading"
            className="py-8 md:py-14"
          >
            <div className="mx-auto max-w-5xl px-4 sm:px-6">
              <PaperCard className="p-4 sm:p-6">
                <TapeCorners />
                <ChapterHeading
                  id="animal-model-3d-heading"
                  icon={ScanSearchIcon}
                  eyebrow={t("journal.model.eyebrow")}
                  title={t("model3d")}
                  hint={t("model3dHint")}
                />
                {/* Folded on phones, the lazy viewer never loads the file
                  until the reader opens it. */}
                <Fold label={t("model3dOpen")}>
                  <div className="overflow-hidden rounded-2xl border-2 border-dashed border-paper-edge bg-paper">
                    <ModelViewer3D
                      src={animal.model3dUrl}
                      alt={t("model3dAlt", { name })}
                    />
                  </div>
                </Fold>
              </PaperCard>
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
        {animal.ecologicalRoles?.length ? (
          <EcologySection
            roles={animal.ecologicalRoles}
            locale={locale}
            index={chapterIndex("ecology")}
          />
        ) : null}
        <ThreatsSection
          threats={animal.threats}
          threatCards={animal.threatCards ?? []}
          locale={locale}
          index={chapterIndex("threats")}
          onHelpOpened={complete.threats}
        />
        {animal.protection && journal.chapters.includes("status") ? (
          <ProtectionSection
            redListStatus={animal.redListStatus}
            protection={animal.protection}
            locale={locale}
            index={chapterIndex("status")}
          />
        ) : null}
        <RegionsSection
          regions={animal.regions}
          world={animal.worldDistribution}
          mekong={animal.mekongDistribution}
          locale={locale}
          index={chapterIndex("regions")}
        />
        <GallerySection
          galleryImages={animal.galleryImages}
          credits={animal.imageCredits}
          name={name}
          index={chapterIndex("gallery")}
          onOpened={complete.gallery}
        />
        <SourcesSection sources={animal.sources ?? []} />
        <JournalChecklist
          tasks={tasks}
          done={done}
          journalStamped={journalStamped}
          hasGames={hasPlayableGames(animal)}
          locale={locale}
          slug={animal.slug}
          index={chapterIndex("checklist")}
          onShare={openShare}
        />
        {sharePayload ? (
          <ShareDialog
            open
            onOpenChange={(open) => !open && setShareUrl(null)}
            payload={sharePayload}
            downloadName={`eneden-${animal.slug}`}
            onShared={() =>
              shareAnimal({ animalSlug: animal.slug, name: stampName })
            }
            card={
              <AnimalShareCard
                animal={animal}
                locale={locale}
                displayUrl={sharePayload.url.replace(/^https?:\/\//, "")}
              />
            }
          />
        ) : null}
      </JournalOutlineProvider>
    </JournalPage>
  );
}
