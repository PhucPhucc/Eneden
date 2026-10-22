import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";

import { BusLoadingScreen } from "@/components/features/bus-trip/BusLoader";
import { BusTripGame } from "@/components/features/bus-trip/BusTripGame";
import { hasLocale } from "@/i18n/config";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "busTrip.meta" });
  return { title: t("title"), description: t("description") };
}

export default async function BusTripPage({ params }: PageProps) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  setRequestLocale(locale);

  // BusTripGame reads `?su-kien=`, which needs a Suspense boundary.
  return (
    <Suspense fallback={<BusLoadingScreen />}>
      <BusTripGame />
    </Suspense>
  );
}
