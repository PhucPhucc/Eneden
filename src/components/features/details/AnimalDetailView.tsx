"use client";

import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { SponsorshipModal } from "@/components/animal/SponsorshipModal";
import { AnimalStaticDetail } from "@/components/features/details/AnimalStaticDetail";
import type { Locale } from "@/i18n/config";
import {
  useAnimalBySlug,
  useParkAnimalRecordsByAnimalSlug,
} from "@/lib/queries";
import { useUserStore } from "@/store/userStore";

interface AnimalDetailViewProps {
  slug: string;
  locale: Locale;
}

function LoadingSkeleton() {
  const t = useTranslations("details");

  return (
    <div className="min-h-screen">
      <div className="h-screen w-full animate-pulse bg-muted" />
      <div className="fixed inset-0 flex items-center justify-center">
        <p className="text-sm text-muted-foreground">{t("loading")}</p>
      </div>
    </div>
  );
}

export function AnimalDetailView({ slug, locale }: AnimalDetailViewProps) {
  const t = useTranslations("details");
  const { data: animal, isLoading, isError } = useAnimalBySlug(slug);
  const { data: parkRecords } = useParkAnimalRecordsByAnimalSlug(slug);
  const [sponsorOpen, setSponsorOpen] = useState(false);
  const trackAnimalSponsored = useUserStore(
    (state) => state.trackAnimalSponsored,
  );

  if (isLoading) return <LoadingSkeleton />;

  if (isError || !animal) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-muted-foreground">{t("error")}</p>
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
    <article className="min-h-screen bg-background">
      <div className="fixed top-4 left-4 z-50">
        <Link
          href={`/${locale}/map`}
          className="flex items-center gap-2 rounded-xl border border-border bg-background/80 px-4 py-2 text-sm font-medium text-foreground shadow-sm backdrop-blur-md transition-colors hover:bg-muted"
        >
          <ArrowLeftIcon className="size-4" />
          {t("backToMap")}
        </Link>
      </div>

      <AnimalStaticDetail
        animal={animal}
        locale={locale}
        onSponsor={() => setSponsorOpen(true)}
        parkRecords={parkRecords}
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
