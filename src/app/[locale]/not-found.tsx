import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { NotFoundPage } from "@/components/features/not-found/NotFoundPage";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("notFound");
  return { title: t("metaTitle") };
}

/** For `notFound()` thrown inside a locale; unmatched URLs use `app/not-found.tsx`. */
export default function LocaleNotFound() {
  return <NotFoundPage />;
}
