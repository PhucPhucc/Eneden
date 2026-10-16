import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { NewsPage } from "@/components/features/news/NewsPage";
import { hasLocale } from "@/i18n/config";

type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "news" });
  return {
    title: `${t("title")} | Eneden`,
    description: t("intro"),
    openGraph: { images: ["/banner.jpg"] },
  };
}
export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  setRequestLocale(locale);
  return <NewsPage />;
}
