import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { BulletinArchive } from "@/components/features/news/BulletinSection";
import { hasLocale } from "@/i18n/config";

type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "news" });
  return {
    title: `${t("bulletinTitle")} | Eneden`,
    description: t("bulletinIntro"),
    openGraph: { images: ["/banner.jpg"] },
  };
}
export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  setRequestLocale(locale);
  return <BulletinArchive />;
}
