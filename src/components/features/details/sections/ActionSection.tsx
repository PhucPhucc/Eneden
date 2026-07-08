"use client";

import { Gamepad2Icon, HeartIcon, Share2Icon, Volume2Icon } from "lucide-react";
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
  variant?: "default" | "hero";
}

export function ActionSection({
  animal,
  locale,
  soundPlaying,
  onSponsor,
  onShare,
  onToggleSoundscape,
  variant = "default",
}: ActionSectionProps) {
  const t = useTranslations("details");
  const isHero = variant === "hero";

  return (
    <section
      className={
        isHero
          ? "w-full rounded-2xl border border-white/20 bg-black/25 p-4 backdrop-blur-md md:max-w-sm"
          : "border-t border-border py-8"
      }
    >
      <div
        className={
          isHero
            ? "flex flex-col gap-2"
            : "mx-auto flex max-w-5xl flex-wrap gap-3 px-6"
        }
      >
        <Link
          href={`/${locale}/animal/${animal.slug}/game`}
          className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium transition-colors ${
            isHero
              ? "bg-primary text-primary-foreground hover:bg-primary/90"
              : "bg-primary text-primary-foreground hover:bg-primary/90"
          }`}
        >
          <Gamepad2Icon className="size-4" />
          {t("playGame")}
        </Link>
        <button
          type="button"
          onClick={onSponsor}
          className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium transition-colors ${
            isHero
              ? "border border-white/20 bg-white/10 text-white hover:bg-white/15"
              : "border border-border bg-card hover:bg-muted"
          }`}
        >
          <HeartIcon className="size-4 text-red-500" />
          {t("sponsor")}
        </button>
        <button
          type="button"
          onClick={onShare}
          className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium transition-colors ${
            isHero
              ? "border border-white/20 bg-white/10 text-white hover:bg-white/15"
              : "border border-border bg-card hover:bg-muted"
          }`}
        >
          <Share2Icon className="size-4" />
          {t("share")}
        </button>
        {animal.soundscapeUrl && (
          <button
            type="button"
            onClick={onToggleSoundscape}
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium transition-colors ${
              isHero
                ? "border border-white/20 bg-white/10 text-white hover:bg-white/15"
                : "border border-border bg-card hover:bg-muted"
            }`}
          >
            <Volume2Icon className="size-4" />
            {soundPlaying ? t("soundscapeOff") : t("soundscapeOn")}
          </button>
        )}
      </div>
    </section>
  );
}
