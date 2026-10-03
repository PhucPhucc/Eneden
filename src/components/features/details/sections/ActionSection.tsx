"use client";

import {
  CameraIcon,
  Gamepad2Icon,
  HeartIcon,
  Share2Icon,
  Volume2Icon,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import type { Locale } from "@/i18n/config";
import type { Animal } from "@/types/animal";

interface ActionSectionProps {
  animal: Animal;
  locale: Locale;
  soundPlaying: boolean;
  onSponsor: () => void;
  onShare: () => Promise<void>;
  onToggleSoundscape: () => void;
  hasModel3d?: boolean;
}

const stickerClass =
  "inline-flex items-center justify-center gap-2 rounded-full border-2 border-ink px-4 py-2 text-sm font-semibold shadow-[3px_3px_0_0_var(--ink)] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none";
const secondaryClass = `${stickerClass} bg-paper-card text-ink`;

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
  onSponsor,
  onShare,
  onToggleSoundscape,
  hasModel3d,
}: ActionSectionProps) {
  const t = useTranslations("details");

  return (
    <div className="flex flex-wrap gap-2.5">
      <Link
        href={`/${locale}/animal/${animal.slug}/game`}
        className={`${stickerClass} bg-primary px-5 text-primary-foreground`}
      >
        <Gamepad2Icon className="size-4" aria-hidden />
        {t("playGame")}
      </Link>
      {animal.soundscapeUrl && (
        <button
          type="button"
          onClick={onToggleSoundscape}
          aria-pressed={soundPlaying}
          className={`${stickerClass} bg-accent text-ink`}
        >
          {soundPlaying ? (
            <SoundBars playing />
          ) : (
            <Volume2Icon className="size-4" aria-hidden />
          )}
          {soundPlaying
            ? t("journal.cover.stopListening")
            : t("journal.cover.listen")}
        </button>
      )}
      {hasModel3d && (
        <button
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
          className={secondaryClass}
        >
          <CameraIcon className="size-4" aria-hidden />
          {t("viewInAR")}
        </button>
      )}
      <button type="button" onClick={onSponsor} className={secondaryClass}>
        <HeartIcon className="size-4 text-stamp" aria-hidden />
        {t("sponsor")}
      </button>
      <button
        type="button"
        onClick={() => void onShare()}
        className={secondaryClass}
      >
        <Share2Icon className="size-4" aria-hidden />
        {t("share")}
      </button>
    </div>
  );
}
