import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";

import { SoTayPreview } from "@/components/features/so-tay/SoTayPreview";
import { hasLocale } from "@/i18n/config";

/** Development preview of the "Sổ Tay Của Ngoại" dialogue; not in production. */
export default async function SoTayPreviewPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (process.env.NODE_ENV !== "development" || !hasLocale(locale)) notFound();
  setRequestLocale(locale);
  return <SoTayPreview />;
}
