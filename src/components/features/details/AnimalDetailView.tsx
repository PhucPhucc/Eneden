"use client";

import { ArrowLeftIcon, PawPrintIcon } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { SponsorshipModal } from "@/components/features/animal/SponsorshipModal";
import { AnimalStaticDetail } from "@/components/features/details/AnimalStaticDetail";
import { CatalogFeedback } from "@/components/ui/catalog-feedback";
import type { Locale } from "@/i18n/config";
import { useAnimalBySlug } from "@/lib/queries";
import { useUserStore } from "@/store/userStore";

interface AnimalDetailViewProps {
  slug: string;
  locale: Locale;
}

function LoadingSkeleton() {
  const t = useTranslations("details");

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-6">
      <div className="flex flex-col items-center gap-4">
        <span className="flex size-16 animate-bounce items-center justify-center rounded-full border-2 border-ink bg-accent text-ink motion-reduce:animate-none">
          <PawPrintIcon className="size-8" aria-hidden />
        </span>
        <p role="status" className="font-cute text-lg text-ink/80">
          {t("loading")}
        </p>
      </div>
    </div>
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
  const [sponsorOpen, setSponsorOpen] = useState(false);
  const trackAnimalSponsored = useUserStore(
    (state) => state.trackAnimalSponsored,
  );

  if (isLoading) return <LoadingSkeleton />;

  if (isError || !animal) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-paper px-6 text-center">
        <CatalogFeedback error={error} onRetry={() => void refetch()} />
        <Link
          href={`/${locale}/map`}
          className="flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <ArrowLeftIcon className="size-4" />
          {t("backToMap")}
        </Link>
      </div>
    );
  }

  return (
    <article className="min-h-screen bg-paper">
      <AnimalStaticDetail
        animal={animal}
        locale={locale}
        onSponsor={() => setSponsorOpen(true)}
      />

      <SponsorshipModal
        animal={animal}
        locale={locale}
        open={sponsorOpen}
        onClose={() => setSponsorOpen(false)}
        onSponsored={trackAnimalSponsored}
      />
    </article>
  );
}
