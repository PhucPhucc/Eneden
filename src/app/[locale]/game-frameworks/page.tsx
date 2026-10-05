import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";

import { JournalGameScaffold } from "@/components/features/games/JournalGameScaffold";
import { JournalPage } from "@/components/ui/journal";
import { hasLocale } from "@/i18n/config";

export default async function GameFrameworksPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (process.env.NODE_ENV !== "development" || !hasLocale(locale)) notFound();
  setRequestLocale(locale);
  return (
    <JournalPage className="space-y-12 px-3 py-10 sm:px-6">
      {(["path-home", "habitat-builder"] as const).map((type) => (
        <JournalGameScaffold
          key={type}
          locale={locale}
          animal={{ nameVi: "", nameEn: "" }}
          game={{ type, titleVi: "", titleEn: "" }}
        />
      ))}
    </JournalPage>
  );
}
