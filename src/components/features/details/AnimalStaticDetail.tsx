"use client";

import { useRef, useState } from "react";

import { ActionSection } from "@/components/features/details/sections/ActionSection";
import { DescriptionSection } from "@/components/features/details/sections/DescriptionSection";
import { FactsSection } from "@/components/features/details/sections/FactsSection";
import { GallerySection } from "@/components/features/details/sections/GallerySection";
import { HeroSection } from "@/components/features/details/sections/HeroSection";
import { ManagementSection } from "@/components/features/details/sections/ManagementSection";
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
  parkRecords = [],
}: AnimalStaticDetailProps) {
  const [soundPlaying, setSoundPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const trackAnimalShared = useUserStore((state) => state.trackAnimalShared);

  const name = locale === "vi" ? animal.nameVi : animal.nameEn;
  const description =
    locale === "vi" ? animal.descriptionVi : animal.descriptionEn;
  const story = locale === "vi" ? animal.storyVi : animal.storyEn;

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
            variant="hero"
          />
        }
      />
      <DescriptionSection description={description} />

      {/* <StorySection story={story} /> */}
      <FactsSection facts={animal.facts} locale={locale} />
      <ThreatsSection threats={animal.threats} />
      <GallerySection galleryImages={animal.galleryImages} name={name} />
      <RegionsSection regions={animal.regions} locale={locale} />
      <ManagementSection parkRecords={parkRecords} locale={locale} />
    </article>
  );
}
