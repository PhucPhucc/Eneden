import type { Metadata } from "next";
import { Baloo_2 } from "next/font/google";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { MapView } from "@/components/features/map/MapView";
import { hasLocale } from "@/i18n/config";

const baloo = Baloo_2({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-baloo",
});

interface MapPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: MapPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "map" });

  return {
    title: t("title"),
    description: t("description"),
  };
}

export default async function MapPage({ params }: MapPageProps) {
  const { locale } = await params;

  if (!hasLocale(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  return (
    <main className={`${baloo.variable} relative h-dvh w-full overflow-hidden`}>
      <MapView locale={locale} />
    </main>
  );
}
