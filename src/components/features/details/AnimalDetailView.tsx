"use client";

import { ArrowLeftIcon, PawPrintIcon } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { AnimalStaticDetail } from "@/components/features/details/AnimalStaticDetail";
import { CatalogFeedback } from "@/components/ui/catalog-feedback";
import {
  Handwritten,
  IconBadge,
  JournalPage,
  stickerButton,
} from "@/components/ui/journal";
import type { Locale } from "@/i18n/config";
import { useAnimalBySlug } from "@/lib/queries";

interface AnimalDetailViewProps {
  slug: string;
  locale: Locale;
}

function LoadingSkeleton() {
  const t = useTranslations("details");

  return (
    <JournalPage
      textured={false}
      className="flex items-center justify-center px-6"
    >
      <div className="flex flex-col items-center gap-4">
        <IconBadge
          icon={PawPrintIcon}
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

export function AnimalDetailView({ slug, locale }: AnimalDetailViewProps) {
  const t = useTranslations("details");
  const {
    data: animal,
    isLoading,
    isError,
    error,
    refetch,
  } = useAnimalBySlug(slug);

  if (isLoading) return <LoadingSkeleton />;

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

  return (
    <article>
      <AnimalStaticDetail animal={animal} locale={locale} />
    </article>
  );
}
