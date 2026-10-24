import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";

import { SoTayGame } from "@/components/features/so-tay/SoTayGame";
import { hasLocale } from "@/i18n/config";

/** "Sổ Tay Của Ngoại" while chapter 1 is being built; not in production yet. */
export default async function SoTayPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (process.env.NODE_ENV !== "development" || !hasLocale(locale)) notFound();
  setRequestLocale(locale);
  return <SoTayGame />;
}
