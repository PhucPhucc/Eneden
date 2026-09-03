import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { AnimalDetailView } from "@/components/features/details/AnimalDetailView";
import { hasLocale, type Locale } from "@/i18n/config";

interface PageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "details.meta" });
  return { title: t("title"), description: t("description") };
}

export default async function AnimalDetailPage({ params }: PageProps) {
  const { locale, slug } = await params;
  if (!hasLocale(locale)) notFound();
  setRequestLocale(locale);

  return (
    <main>
      <AnimalDetailView slug={slug} locale={locale as Locale} />
    </main>
  );
}
