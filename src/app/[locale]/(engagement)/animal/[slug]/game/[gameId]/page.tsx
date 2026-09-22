import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";

import { AnimalGameView } from "@/components/features/details/AnimalGameView";
import { hasLocale } from "@/i18n/config";

export { generateMetadata } from "../page";

export default async function AnimalGamePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string; gameId: string }>;
}) {
  const { locale, slug, gameId } = await params;
  if (!hasLocale(locale)) notFound();
  setRequestLocale(locale);
  return (
    <main className="min-h-screen bg-background text-foreground">
      <AnimalGameView slug={slug} locale={locale} gameId={gameId} />
    </main>
  );
}
