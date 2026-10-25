import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages, getTranslations } from "next-intl/server";

import { NotFoundPage } from "@/components/features/not-found/NotFoundPage";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations({
    locale: await getLocale(),
    namespace: "notFound",
  });
  return { title: t("metaTitle") };
}

/**
 * Every URL that matches no route lands here, outside `[locale]/layout.tsx`.
 * The proxy still tags the request with its locale, so the page keeps the
 * visitor's language. Unlike a thrown `notFound()`, this one is server-rendered.
 */
export default async function RootNotFound() {
  const locale = await getLocale();
  const messages = await getMessages({ locale });

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <NotFoundPage />
    </NextIntlClientProvider>
  );
}
