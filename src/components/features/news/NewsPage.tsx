"use client";

import { ArrowLeft, ArrowRight, NewspaperIcon } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

import { JournalSiteShell } from "@/components/features/landing/journal-site-shell";
import { NewsBody } from "@/components/features/news/NewsBody";
import Image from "@/components/ui/image";
import {
  Chip,
  Eyebrow,
  Handwritten,
  IconBadge,
  JournalHeading,
  PaperCard,
  paperCard,
  Polaroid,
  polaroid,
  POLAROID_WINDOW,
  revealUp,
  StickerButton,
  stickerButton,
  STICKY_NOTE,
  Tape,
  TapeCorners,
  tiltAt,
} from "@/components/ui/journal";
import { localizeNews } from "@/lib/news-content";
import { useNews, useNewsArticle } from "@/lib/news-queries";
import { cn } from "@/lib/utils";
import type { NewsArticle } from "@/types/news";

function Feedback({
  kind,
  retry,
}: {
  kind: "loading" | "empty" | "error" | "missing";
  retry?: () => void;
}) {
  const t = useTranslations("news");
  return (
    <PaperCard
      variant="dashed"
      role={kind === "error" ? "alert" : "status"}
      className="my-12 flex flex-col items-center px-6 py-16 text-center"
    >
      <Handwritten size="lg">{t(kind)}</Handwritten>
      {retry && (
        <StickerButton type="button" className="mt-6" onClick={retry}>
          {t("retry")}
        </StickerButton>
      )}
    </PaperCard>
  );
}

function ArticleMeta({ article }: { article: NewsArticle }) {
  const locale = useLocale();
  return (
    <div className="font-cute flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink/70">
      <span>{article.author}</span>
      <span aria-hidden="true">·</span>
      {article.publishedAt && (
        <time dateTime={article.publishedAt.toISOString()}>
          {new Intl.DateTimeFormat(locale, {
            day: "numeric",
            month: "long",
            year: "numeric",
          }).format(article.publishedAt)}
        </time>
      )}
    </div>
  );
}

function NewsCard({ article, index }: { article: NewsArticle; index: number }) {
  const locale = useLocale();
  const t = useTranslations("news");
  const content = localizeNews(article, locale);
  const featured = index === 0;
  return (
    <motion.article
      {...revealUp({ index: index % 3 })}
      className={cn(
        "group",
        // The lead story lies flat across the page; the rest are pinned at an angle.
        featured ? "sm:col-span-2 md:col-span-3" : tiltAt(index),
      )}
    >
      <Link
        href={`/${locale}/news/${article.slug}`}
        className={cn(
          paperCard({ radius: "2xl", shadow: featured ? "lg" : "md" }),
          "flex h-full flex-col p-4 transition-transform hover:-translate-y-1 focus-visible:ring-4 focus-visible:ring-ring focus-visible:outline-none",
          featured && "md:grid md:grid-cols-[1.15fr_1fr] md:gap-8 md:p-6",
        )}
      >
        <span
          className={cn(
            polaroid({ size: "sm" }),
            "block",
            featured ? "-rotate-1" : "",
          )}
        >
          {featured ? <TapeCorners size="sm" /> : null}
          <span
            className={cn(
              POLAROID_WINDOW,
              featured ? "aspect-[16/10] md:aspect-[4/3]" : "aspect-[16/10]",
            )}
          >
            <Image
              src={article.coverImage}
              alt={content.coverAlt}
              fill
              sizes={
                featured
                  ? "(max-width: 768px) 100vw, 60vw"
                  : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              }
              priority={featured}
              className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
            />
          </span>
        </span>
        <span className="flex flex-1 flex-col justify-center pt-5 md:pt-0">
          {featured && <Eyebrow className="mb-4">{t("latest")}</Eyebrow>}
          <ArticleMeta article={article} />
          <JournalHeading
            level={2}
            size={featured ? "chapter" : "card"}
            lang={content.language}
            className="mt-2"
          >
            {content.title}
          </JournalHeading>
          <span
            lang={content.language}
            className="mt-3 line-clamp-3 text-sm leading-7 text-ink/70"
          >
            {content.excerpt}
          </span>
          {content.fallback && (
            <span className="mt-3 w-fit">
              <Chip>{t("fallbackShort")}</Chip>
            </span>
          )}
          <span className="font-cute mt-5 inline-flex items-center gap-2 text-base font-bold text-primary">
            {t("read")}
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </span>
        </span>
      </Link>
    </motion.article>
  );
}

export function NewsPage() {
  const t = useTranslations("news");
  const news = useNews();
  const articles = Array.from(
    new Map(
      news.data?.pages
        .flatMap((page) => page.articles)
        .map((article) => [article.slug, article]) ?? [],
    ).values(),
  );
  return (
    <JournalSiteShell className="px-4 pb-20 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div
          className={cn(
            paperCard({ radius: "2xl", shadow: "lg" }),
            "mb-12 p-2",
          )}
        >
          <TapeCorners />
          <div className={cn(POLAROID_WINDOW, "aspect-5/2 rounded-xl")}>
            <Image
              src="/banner.jpg"
              alt={t("bannerAlt")}
              fill
              priority
              sizes="(max-width: 1152px) 100vw, 1152px"
              className="object-cover"
            />
          </div>
        </div>
        <header className="mb-12 flex items-start gap-4">
          <IconBadge
            icon={NewspaperIcon}
            tilt
            shadow="sm"
            className="mt-2 hidden sm:flex"
          />
          <div className="max-w-3xl">
            <JournalHeading level={1} size="hero" className="mt-2">
              {t("title")}
            </JournalHeading>
            <Handwritten size="lg" tone="muted" className="mt-4">
              {t("intro")}
            </Handwritten>
          </div>
        </header>
        {news.isPending ? (
          <Feedback kind="loading" />
        ) : news.isError && !news.data ? (
          <Feedback kind="error" retry={() => void news.refetch()} />
        ) : !articles.length ? (
          <Feedback kind="empty" />
        ) : (
          <>
            <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-3">
              {articles.map((article, index) => (
                <NewsCard key={article.slug} article={article} index={index} />
              ))}
            </div>
            {news.isError && (
              <Feedback
                kind="error"
                retry={() =>
                  void (news.isFetchNextPageError
                    ? news.fetchNextPage()
                    : news.refetch())
                }
              />
            )}
            {news.hasNextPage && (
              <div className="mt-14 text-center">
                <StickerButton
                  type="button"
                  size="lg"
                  disabled={news.isFetching}
                  onClick={() => void news.fetchNextPage()}
                >
                  {t(news.isFetchingNextPage ? "loading" : "more")}
                </StickerButton>
              </div>
            )}
          </>
        )}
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
