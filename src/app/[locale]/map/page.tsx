import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { MapView } from "@/components/features/map/MapView";
import { hasLocale } from "@/i18n/config";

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
  const t = await getTranslations({ locale, namespace: "map" });

  if (!hasLocale(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  return (
    <main className="relative h-dvh w-full overflow-hidden">
      <Link
        href="/"
        className="absolute top-4 left-4 z-20 flex items-center justify-center gap-2 rounded-md bg-primary backdrop-blur-md border border-border px-4 py-2 text-primary-foreground shadow-md transition-colors hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none  "
      >
        <ArrowLeft size={20} />
        {t("button.backToHome")}
      </Link>
      <MapView locale={locale} />
    </main>
  );
}
