"use client";

import {
  CameraIcon,
  Gamepad2Icon,
  Share2Icon,
  Volume2Icon,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { ArFallbackNote } from "@/components/features/details/sections/ArFallbackNote";
import { StickerButton, stickerButton } from "@/components/ui/journal";
import { useArLaunch } from "@/hooks/use-ar-launch";
import type { Locale } from "@/i18n/config";
import { localize } from "@/lib/locale-text";
import type { Animal } from "@/types/animal";

interface ActionSectionProps {
  animal: Animal;
  locale: Locale;
  soundPlaying: boolean;
  onShare: () => void;
  onToggleSoundscape: () => void;
}

const MODEL_HEADING_ID = "animal-model-3d-heading";

function scrollToModel() {
  document
    .getElementById(MODEL_HEADING_ID)
    ?.scrollIntoView({ behavior: "smooth" });
}

const SOUND_BARS = [0.5, 1, 0.7, 0.9];

function SoundBars({ playing }: { playing: boolean }) {
  return (
    <span aria-hidden className="flex h-4 items-end gap-0.5">
      {SOUND_BARS.map((peak, index) => (
        <motion.span
          key={index}
          className="h-full w-0.75 origin-bottom rounded-full bg-current"
          initial={false}
          animate={
            playing
              ? { scaleY: [0.3, peak, 0.4, peak * 0.8, 0.3] }
              : { scaleY: 0.3 }
          }
          transition={
            playing
              ? {
                  duration: 1.1,
                  repeat: Infinity,
                  delay: index * 0.12,
                  ease: "easeInOut",
                }
              : { duration: 0.2 }
          }
        />
      ))}
    </span>
  );
}

export function ActionSection({
  animal,
  locale,
  soundPlaying,
  onShare,
  onToggleSoundscape,
}: ActionSectionProps) {
  const t = useTranslations("details");
  const ar = useArLaunch({
    modelUrl: animal.model3dUrl,
    title: localize(animal, "name", locale),
  });

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2.5">
        <Link
          href={`/${locale}/animal/${animal.slug}/game`}
          className={stickerButton({ tone: "primary", size: "lg" })}
        >
          <Gamepad2Icon className="size-4" aria-hidden />
          {t("playGame")}
        </Link>
        {animal.soundscapeUrl && (
          <StickerButton
            type="button"
            tone="accent"
            onClick={onToggleSoundscape}
            aria-pressed={soundPlaying}
          >
            {soundPlaying ? (
              <SoundBars playing />
            ) : (
              <Volume2Icon className="size-4" aria-hidden />
            )}
            {soundPlaying
              ? t("journal.cover.stopListening")
              : t("journal.cover.listen")}
          </StickerButton>
        )}
        {animal.model3dUrl && (
          <StickerButton type="button" onClick={ar.launch}>
            <CameraIcon className="size-4" aria-hidden />
            {t("viewInAR")}
          </StickerButton>
        )}
        <StickerButton type="button" onClick={onShare}>
          <Share2Icon className="size-4" aria-hidden />
          {t("share")}
        </StickerButton>
      </div>
      {ar.fallback ? (
        <ArFallbackNote
          fallback={ar.fallback}
          onDismiss={ar.dismissFallback}
          onScrollToModel={scrollToModel}
        />
      ) : null}
    </div>
  );
}
