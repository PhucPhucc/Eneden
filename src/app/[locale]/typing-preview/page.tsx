import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";

import { hasLocale } from "@/i18n/config";

import { TypingGamePreview } from "./typing-game-preview";

interface TypingPreviewPageProps {
  params: Promise<{ locale: string }>;
}

export default async function TypingPreviewPage({
  params,
}: TypingPreviewPageProps) {
  const { locale } = await params;

  if (process.env.NODE_ENV !== "development" || !hasLocale(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  return <TypingGamePreview locale={locale} />;
}
