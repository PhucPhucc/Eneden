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

import { StickerButton, stickerButton } from "@/components/ui/journal";
import type { Locale } from "@/i18n/config";
import type { Animal } from "@/types/animal";

interface ActionSectionProps {
  animal: Animal;
  locale: Locale;
  soundPlaying: boolean;
  onShare: () => void;
  onToggleSoundscape: () => void;
  hasModel3d?: boolean;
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
  hasModel3d,
}: ActionSectionProps) {
  const t = useTranslations("details");

  return (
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
      {hasModel3d && (
        <StickerButton
          type="button"
          onClick={() => {
            const viewer = document.querySelector(
              "model-viewer",
            ) as HTMLElement & {
              activateAR?: () => void;
            };
            if (viewer && typeof viewer.activateAR === "function") {
              viewer.activateAR();
            } else {
              const section = document.getElementById(
                "animal-model-3d-heading",
              );
              if (section) {
                section.scrollIntoView({ behavior: "smooth" });
              }
            }
          }}
        >
          <CameraIcon className="size-4" aria-hidden />
          {t("viewInAR")}
        </StickerButton>
      )}
      <StickerButton type="button" onClick={onShare}>
        <Share2Icon className="size-4" aria-hidden />
        {t("share")}
      </StickerButton>
    </div>
  );
}
