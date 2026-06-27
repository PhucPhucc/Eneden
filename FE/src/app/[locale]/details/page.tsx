import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { hasLocale } from "@/i18n/config";

interface DetailsPageProps {
  params: Promise<{ locale: string }>;
}

export default async function DetailsPage({ params }: DetailsPageProps) {
  const { locale } = await params;

  if (!hasLocale(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "stubs" });

  return <main>{t("details")}</main>;
}
