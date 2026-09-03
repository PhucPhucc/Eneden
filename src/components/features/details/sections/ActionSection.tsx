"use client";

import {
  CameraIcon,
  CompassIcon,
  Gamepad2Icon,
  HeartIcon,
  Share2Icon,
  Volume2Icon,
} from "lucide-react";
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
  variant?: "default" | "hero";
}

export function ActionSection({
  animal,
  locale,
  soundPlaying,
  onSponsor,
  onShare,
  onToggleSoundscape,
  hasModel3d,
  variant = "default",
}: ActionSectionProps) {
  const t = useTranslations("details");
  const isHero = variant === "hero";

  const heroButtonClass =
    "inline-flex items-center justify-center gap-2 rounded-xl p-2.5 transition-colors md:px-5 md:py-2.5 md:text-sm md:font-medium";
  const heroPrimaryClass = `${heroButtonClass} bg-primary text-primary-foreground hover:bg-primary/90`;
  const heroSecondaryClass = `${heroButtonClass} border border-white/20 bg-white/10 text-white hover:bg-white/15`;

  return (
    <section
      className={
        isHero
          ? "inline-flex w-fit max-w-fit flex-col self-start rounded-2xl border border-white/20 bg-black/25 p-2 backdrop-blur-md md:w-full md:max-w-sm md:p-4"
          : "border-t border-border py-8"
      }
    >
      <div
        className={
          isHero
            ? "inline-flex w-fit flex-row flex-wrap gap-1.5 md:flex md:w-full md:flex-col md:gap-2"
            : "mx-auto flex max-w-5xl flex-wrap gap-3 px-6"
        }
      >
        <Link
          href={`/${locale}/animal/${animal.slug}/game`}
          aria-label={t("playGame")}
          className={
            isHero
              ? heroPrimaryClass
              : "inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          }
        >
          <Gamepad2Icon className="size-5 md:size-4" />
          <span className={isHero ? "hidden md:inline" : undefined}>
            {t("playGame")}
          </span>
        </Link>
        <Link
          href={`/${locale}/spatial-animal/${animal.slug}`}
          aria-label={t("spatial.explore")}
          className={
            isHero
              ? heroSecondaryClass
              : "inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-2.5 text-sm font-medium transition-colors hover:bg-muted"
          }
        >
          <CompassIcon className="size-5 md:size-4" />
          <span className={isHero ? "hidden md:inline" : undefined}>
            {t("spatial.explore")}
          </span>
        </Link>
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
            aria-label={t("viewInAR")}
            className={
              isHero
                ? heroSecondaryClass
                : "inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-2.5 text-sm font-medium transition-colors hover:bg-muted"
            }
          >
            <CameraIcon className="size-5 md:size-4" />
            <span className={isHero ? "hidden md:inline" : undefined}>
              {t("viewInAR")}
            </span>
          </button>
        )}
        <button
          type="button"
          onClick={onSponsor}
          aria-label={t("sponsor")}
          className={
            isHero
              ? heroSecondaryClass
              : "inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-2.5 text-sm font-medium transition-colors hover:bg-muted"
          }
        >
          <HeartIcon className="size-5 text-red-500 md:size-4" />
          <span className={isHero ? "hidden md:inline" : undefined}>
            {t("sponsor")}
          </span>
        </button>
        <button
          type="button"
          onClick={onShare}
          aria-label={t("share")}
          className={
            isHero
              ? heroSecondaryClass
              : "inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-2.5 text-sm font-medium transition-colors hover:bg-muted"
          }
        >
          <Share2Icon className="size-5 md:size-4" />
          <span className={isHero ? "hidden md:inline" : undefined}>
            {t("share")}
          </span>
        </button>
        {animal.soundscapeUrl && (
          <button
            type="button"
            onClick={onToggleSoundscape}
            aria-label={soundPlaying ? t("soundscapeOff") : t("soundscapeOn")}
            className={
              isHero
                ? heroSecondaryClass
                : "inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-2.5 text-sm font-medium transition-colors hover:bg-muted"
            }
          >
            <Volume2Icon className="size-5 md:size-4" />
            <span className={isHero ? "hidden md:inline" : undefined}>
              {soundPlaying ? t("soundscapeOff") : t("soundscapeOn")}
            </span>
          </button>
        )}
      </div>
    </section>
  );
}
