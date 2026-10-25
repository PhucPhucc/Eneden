import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { SoTayGame } from "@/components/features/so-tay/SoTayGame";
import { hasLocale } from "@/i18n/config";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "soTay.meta" });
  return { title: t("title"), description: t("description") };
}

/** "Sổ Tay Của Ngoại", the story game: chapter 1 at Tràm Chim. */
export default async function SoTayPage({ params }: PageProps) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  setRequestLocale(locale);
  return <SoTayGame />;
}
