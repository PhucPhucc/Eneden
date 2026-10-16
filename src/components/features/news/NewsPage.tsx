"use client";

import { ArrowLeft, NewspaperIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

import { JournalSiteShell } from "@/components/features/landing/journal-site-shell";
import { BulletinSection } from "@/components/features/news/BulletinSection";
import {
  ArticleMeta,
  Feedback,
  NewsFeed,
} from "@/components/features/news/news-cards";
import { NewsBody } from "@/components/features/news/NewsBody";
import {
  Eyebrow,
  Handwritten,
  IconBadge,
  JournalHeading,
  PaperCard,
  Polaroid,
  stickerButton,
  STICKY_NOTE,
  Tape,
  TapeCorners,
} from "@/components/ui/journal";
import { localizeNews } from "@/lib/news-content";
import { useNewsArticle } from "@/lib/news-queries";
import { cn } from "@/lib/utils";

export function NewsPage() {
  const t = useTranslations("news");
  return (
    <JournalSiteShell className="px-4 pb-20 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <h1 className="sr-only">{t("pageTitle")}</h1>
        <BulletinSection />
        <section aria-labelledby="news-heading" className="mt-20">
          <header className="mb-12 flex items-start gap-4">
            <IconBadge
              icon={NewspaperIcon}
              tilt
              shadow="sm"
              className="mt-2 hidden sm:flex"
            />
            <div className="max-w-3xl">
              <Eyebrow tone="primary">{t("eyebrow")}</Eyebrow>
              <JournalHeading
                id="news-heading"
                level={2}
                size="hero"
                className="mt-2"
              >
                {t("title")}
              </JournalHeading>
              <Handwritten size="lg" tone="muted" className="mt-4">
                {t("intro")}
              </Handwritten>
            </div>
          </header>
          <NewsFeed kind="news" />
        </section>
      </div>
    </JournalSiteShell>
  );
}

export function NewsDetail({ slug }: { slug: string }) {
  const t = useTranslations("news");
  const locale = useLocale();
  const query = useNewsArticle(slug);
  const article = query.data;
  const content = article ? localizeNews(article, locale) : null;
  return (
    <JournalSiteShell className="px-4 pb-20 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <Link
          href={`/${locale}/news`}
          className={cn(stickerButton({ size: "sm", raised: false }), "mb-10")}
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {t("back")}
        </Link>
        {query.isPending ? (
          <Feedback kind="loading" />
        ) : query.isError ? (
          <Feedback kind="error" retry={() => void query.refetch()} />
        ) : !article || !content ? (
          <Feedback kind="missing" />
        ) : (
          <article>
            <header className="mx-auto max-w-[720px]">
              {article.kind === "bulletin" && (
                <Eyebrow tone="primary" className="mb-3">
                  {t("bulletinTitle")}
                </Eyebrow>
              )}
              <ArticleMeta article={article} />
              <JournalHeading
                level={1}
                size="hero"
                lang={content.language}
                className="mt-4 text-4xl md:text-6xl"
              >
                {content.title}
              </JournalHeading>
              <Handwritten
                size="lg"
                tone="primary"
                lang={content.language}
                className="mt-5"
              >
                {content.excerpt}
              </Handwritten>
              {content.fallback && (
                <p className={cn(STICKY_NOTE, "mt-8 -rotate-1 text-sm")}>
                  <Tape className="-top-3 left-1/2 -translate-x-1/2 -rotate-3 bg-paper-card/70" />
                  {t("fallback")}
                </p>
              )}
            </header>
            <Polaroid
              aspect="aspect-[16/9]"
              className="my-12 -rotate-1"
              pins={<TapeCorners />}
              caption={
                <span lang={content.language} className="text-sm text-ink/70">
                  {content.coverAlt}
                </span>
              }
            >
              <Image
                src={article.coverImage}
                alt={content.coverAlt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 1024px"
                className="object-cover"
              />
            </Polaroid>
            <PaperCard className="mx-auto max-w-[800px] px-5 py-6 sm:px-10 sm:py-10">
              <div lang={content.language}>
                <NewsBody content={content.content} />
              </div>
            </PaperCard>
          </article>
        )}
      </div>
    </JournalSiteShell>
  );
}
