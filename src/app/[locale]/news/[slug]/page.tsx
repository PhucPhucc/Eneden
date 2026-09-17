import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";

import { NewsDetail } from "@/components/features/news/NewsPage";
import { hasLocale } from "@/i18n/config";

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!hasLocale(locale)) notFound();
  setRequestLocale(locale);
  return <NewsDetail slug={slug} />;
}
