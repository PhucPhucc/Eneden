import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";

import { PassportContent } from "@/components/features/passport/PassportContent";
import { hasLocale } from "@/i18n/config";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;

  if (!hasLocale(locale)) {
    return {};
  }

  const t = await getTranslations({ locale, namespace: "passport.meta" });

  return {
    title: t("title"),
    description: t("description"),
  };
}

export default async function PassportPage({ params }: PageProps) {
  const { locale } = await params;

  if (!hasLocale(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  // PassportContent reads `?tab=`, which needs a Suspense boundary.
  return (
    <Suspense>
      <PassportContent />
    </Suspense>
  );
}
