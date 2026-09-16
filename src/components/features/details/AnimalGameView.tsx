"use client";

import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { GameRouter } from "@/components/features/games/GameRouter";
import { CatalogFeedback } from "@/components/ui/catalog-feedback";
import type { Locale } from "@/i18n/config";
import { useAnimalBySlug } from "@/lib/queries";

interface AnimalGameViewProps {
  slug: string;
  locale: Locale;
}

export function AnimalGameView({ slug, locale }: AnimalGameViewProps) {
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
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">{t("loading")}</p>
      </div>
    );
  }

  if (isError || !animal) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <CatalogFeedback error={error} onRetry={() => void refetch()} />
        <Link
          href={`/${locale}/map`}
          className="flex items-center gap-2 text-sm text-primary"
        >
          <ArrowLeftIcon className="size-4" />
          {t("backToMap")}
        </Link>
      </div>
    );
  }

  const name = locale === "vi" ? animal.nameVi : animal.nameEn;

  return (
    <div className=" px-6 py-16">
      <div className="mx-auto max-w-3xl">
        <Link
          href={`/${locale}/animal/${slug}`}
          className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeftIcon className="size-4" />
          {t("backToAnimal")} — {name}
        </Link>
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold text-foreground">
            {t("title")}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        <GameRouter animal={animal} locale={locale} />
      </div>
    </div>
  );
}
