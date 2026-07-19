"use client";

import { useTranslations } from "next-intl";
import { useRef, useState } from "react";

import { ModelViewer3D } from "@/components/animal/ModelViewer3D";
import { ActionSection } from "@/components/features/details/sections/ActionSection";
import { DescriptionSection } from "@/components/features/details/sections/DescriptionSection";
import { FactsSection } from "@/components/features/details/sections/FactsSection";
import { GallerySection } from "@/components/features/details/sections/GallerySection";
import { HeroSection } from "@/components/features/details/sections/HeroSection";
import { RegionsSection } from "@/components/features/details/sections/RegionsSection";
import { ThreatsSection } from "@/components/features/details/sections/ThreatsSection";
import { useDeepAnimalExploration } from "@/hook/use-deep-animal-exploration";
import type { Locale } from "@/i18n/config";
import { useUserStore } from "@/store/userStore";
import type { Animal } from "@/types/animal";
import type { ParkAnimalRecordWithPark } from "@/types/parkAnimalRecord";

interface AnimalStaticDetailProps {
  animal: Animal;
  locale: Locale;
  onSponsor: () => void;
  parkRecords?: ParkAnimalRecordWithPark[];
}

export function AnimalStaticDetail({
  animal,
  locale,
  onSponsor,
  // parkRecords = [],
}: AnimalStaticDetailProps) {
  const t = useTranslations("details");
  const [soundPlaying, setSoundPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const trackAnimalShared = useUserStore((state) => state.trackAnimalShared);

  const name = locale === "vi" ? animal.nameVi : animal.nameEn;
  const description =
    locale === "vi" ? animal.descriptionVi : animal.descriptionEn;
  // const story = locale === "vi" ? animal.storyVi : animal.storyEn;

  useDeepAnimalExploration(animal.slug);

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

  return (
    <article className="min-h-screen bg-background">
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
            variant="hero"
          />
        }
      />
      <DescriptionSection description={description} />

      {animal.model3dUrl && (
        <section
          aria-labelledby="animal-model-3d-heading"
          className="border-t border-border py-16 md:py-20"
        >
          <div className="mx-auto max-w-5xl px-6">
            <div className="mb-8">
              <h2
                id="animal-model-3d-heading"
                className="font-display text-2xl font-bold text-foreground md:text-3xl"
              >
                {t("model3d")}
              </h2>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
                {t("model3dHint")}
              </p>
            </div>
            <ModelViewer3D
              src={animal.model3dUrl}
              alt={t("model3dAlt", { name })}
            />
          </div>
        </section>
      )}

      {/* <StorySection story={story} /> */}
      <FactsSection facts={animal.facts} locale={locale} />
      <ThreatsSection threats={animal.threats} />
      <GallerySection galleryImages={animal.galleryImages} name={name} />
      <RegionsSection regions={animal.regions} locale={locale} />
      {/* <ManagementSection parkRecords={parkRecords} locale={locale} /> */}
    </article>
  );
}
