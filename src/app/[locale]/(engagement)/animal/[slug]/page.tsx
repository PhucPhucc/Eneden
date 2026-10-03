import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { AnimalDetailView } from "@/components/features/details/AnimalDetailView";
import { hasLocale, type Locale, locales } from "@/i18n/config";
import { getAnimalShareMeta } from "@/lib/animal-share-meta";
import {
  OG_IMAGE_HEIGHT,
  OG_IMAGE_WIDTH,
  toOgImageUrl,
  toShareDescription,
} from "@/lib/social-share";

interface PageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!hasLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "details.meta" });
  const tShare = await getTranslations({ locale, namespace: "share.animal" });
  const path = `/${locale}/animal/${slug}`;
  const animal = await getAnimalShareMeta(slug);

  if (!animal) {
    return { title: t("title"), description: t("description") };
  }

  const vi = locale === "vi";
  const name = vi ? animal.nameVi : animal.nameEn;
  const title = tShare("metaTitle", { name });
  const description = toShareDescription(
    (vi ? animal.taglineVi : animal.taglineEn) ||
      (vi ? animal.descriptionVi : animal.descriptionEn) ||
      t("description"),
  );
  const image = animal.heroImage
    ? {
        url: toOgImageUrl(animal.heroImage),
        width: OG_IMAGE_WIDTH,
        height: OG_IMAGE_HEIGHT,
        alt: name,
      }
    : undefined;

  return {
    title,
    description,
    alternates: {
      canonical: path,
      languages: Object.fromEntries(
        locales.map((entry) => [entry, `/${entry}/animal/${slug}`]),
      ),
    },
    openGraph: {
      type: "article",
      url: path,
      siteName: "ENEDEN",
      locale: vi ? "vi_VN" : "en_US",
      title,
      description,
      images: image ? [image] : undefined,
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      images: image ? [image.url] : undefined,
    },
  };
}

export default async function AnimalDetailPage({ params }: PageProps) {
  const { locale, slug } = await params;
  if (!hasLocale(locale)) notFound();
  setRequestLocale(locale);

  return (
    <main>
      <AnimalDetailView slug={slug} locale={locale as Locale} />
    </main>
  );
}
