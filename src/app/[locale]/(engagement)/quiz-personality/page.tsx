import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { PersonalityQuizContent } from "@/components/features/quiz/PersonalityQuizContent";
import { hasLocale, type Locale } from "@/i18n/config";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const t = await getTranslations({
    locale,
    namespace: "personalityQuiz.meta",
  });
  return { title: t("title"), description: t("description") };
}

export default async function PersonalityQuizPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <main>
      <PersonalityQuizContent locale={locale as Locale} />
    </main>
  );
}
