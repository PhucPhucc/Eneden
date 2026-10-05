"use client";

import { ArrowLeftIcon, Gamepad2Icon, LayoutGridIcon } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { GameRouter } from "@/components/features/games/GameRouter";
import { CatalogFeedback } from "@/components/ui/catalog-feedback";
import {
  Eyebrow,
  Handwritten,
  IconBadge,
  JournalHeading,
  JournalPage,
  stickerButton,
} from "@/components/ui/journal";
import type { Locale } from "@/i18n/config";
import { localize } from "@/lib/locale-text";
import { useAnimalBySlug } from "@/lib/queries";

interface AnimalGameViewProps {
  slug: string;
  locale: Locale;
  gameId?: string;
}

export function AnimalGameView({ slug, locale, gameId }: AnimalGameViewProps) {
  const t = useTranslations("game");
  const {
    data: animal,
    isLoading,
    isError,
    error,
    refetch,
  } = useAnimalBySlug(slug);

  if (isLoading) {
    return (
      <JournalPage
        textured={false}
        className="flex items-center justify-center px-6"
      >
        <div className="flex flex-col items-center gap-4">
          <IconBadge
            icon={Gamepad2Icon}
            shape="circle"
            size="lg"
            className="animate-bounce motion-reduce:animate-none"
          />
          <Handwritten role="status" tone="muted">
            {t("loading")}
          </Handwritten>
        </div>
      </JournalPage>
    );
  }

  if (isError || !animal) {
    return (
      <JournalPage
        textured={false}
        className="flex flex-col items-center justify-center gap-4 px-6 text-center"
      >
        <CatalogFeedback
          variant="journal"
          error={error}
          onRetry={() => void refetch()}
        />
        <Link
          href={`/${locale}/map`}
          className={stickerButton({ tone: "primary", size: "lg" })}
        >
          <ArrowLeftIcon className="size-4" aria-hidden />
          {t("backToMap")}
        </Link>
      </JournalPage>
    );
  }

  const name = localize(animal, "name", locale);

  return (
    <JournalPage className="px-3 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center gap-2.5">
          <Link
            href={`/${locale}/animal/${slug}`}
            className={stickerButton({ size: "sm", raised: false })}
          >
            <ArrowLeftIcon className="size-4" aria-hidden />
            {t("backToAnimal")}
          </Link>
          {gameId ? (
            <Link
              href={`/${locale}/animal/${slug}/game`}
              className={stickerButton({ size: "sm", raised: false })}
            >
              <LayoutGridIcon className="size-4" aria-hidden />
              {t("allGames")}
            </Link>
          ) : null}
        </div>
        <header className="mb-8 flex items-start gap-4">
          <IconBadge icon={Gamepad2Icon} tilt shadow="sm" className="mt-1" />
          <div>
            <Eyebrow>{name}</Eyebrow>
            <JournalHeading level={1} size="chapter">
              {t("title")}
            </JournalHeading>
            <p className="mt-2 max-w-2xl text-base leading-relaxed text-ink/70">
              {t("subtitle")}
            </p>
          </div>
        </header>
        <GameRouter animal={animal} locale={locale} gameId={gameId} />
      </div>
    </JournalPage>
  );
}
