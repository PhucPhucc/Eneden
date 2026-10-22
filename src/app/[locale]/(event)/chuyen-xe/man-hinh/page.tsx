import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";

import { BusLoadingScreen } from "@/components/features/bus-trip/BusLoader";
import { BusScreen } from "@/components/features/bus-trip/BusScreen";
import { hasLocale } from "@/i18n/config";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "busTrip.screen" });
  // The TV wall is for the venue only.
  return { title: t("title"), robots: { index: false, follow: false } };
}

export default async function BusScreenPage({ params }: PageProps) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  setRequestLocale(locale);

  // BusScreen reads `?su-kien=`, which needs a Suspense boundary.
  return (
    <Suspense fallback={<BusLoadingScreen large />}>
      <BusScreen />
    </Suspense>
  );
}
