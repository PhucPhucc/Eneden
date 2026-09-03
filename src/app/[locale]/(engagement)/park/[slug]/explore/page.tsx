import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { EcosystemPlayground } from "@/components/features/park/EcosystemPlayground";
import { hasLocale, type Locale } from "@/i18n/config";

interface PageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!hasLocale(locale) || slug !== "tram-chim") return {};
  const t = await getTranslations({ locale, namespace: "park.playground" });
  return { title: t("title"), description: t("description") };
}

export default async function ParkExplorePage({ params }: PageProps) {
  const { locale, slug } = await params;
  if (!hasLocale(locale) || slug !== "tram-chim") notFound();
  setRequestLocale(locale);

  return <EcosystemPlayground locale={locale as Locale} />;
}
