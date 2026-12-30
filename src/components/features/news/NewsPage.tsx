"use client";

import { ArrowLeft, ArrowRight, Camera, NewspaperIcon } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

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
import { countNewsImages, localizeNews } from "@/lib/news-content";
import { useNews, useNewsArticle } from "@/lib/news-queries";
import { cn } from "@/lib/utils";
import type { NewsArticle } from "@/types/news";

function Feedback({
  kind,
  retry,
}: {
  kind: "loading" | "empty" | "emptyRecap" | "error" | "missing";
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
  return (
    <div className="font-cute flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink/70">
      <span>{article.author}</span>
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

type NewsFilter = "all" | "recap" | "news";

function RecapCard({
  article,
  index,
}: {
  article: NewsArticle;
  index: number;
}) {
  const locale = useLocale();
  const t = useTranslations("news");
  const content = localizeNews(article, locale);
  const photoCount = countNewsImages(content.content);
  return (
    <motion.article
      {...revealUp({ index: index % 3 })}
      className={cn("group", tiltAt(index))}
    >
      <Link
        href={`/${locale}/news/${article.slug}`}
        className={cn(
          paperCard({ radius: "2xl", shadow: "md" }),
          "flex h-full flex-col p-4 transition-transform hover:-translate-y-1 focus-visible:ring-4 focus-visible:ring-ring focus-visible:outline-none",
        )}
      >
        <span className={cn(polaroid({ size: "sm" }), "relative block")}>
          <TapeCorners size="sm" />
          <span className={cn(POLAROID_WINDOW, "aspect-[16/10]")}>
            <Image
              src={article.coverImage}
              alt={content.coverAlt}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
            />
          </span>
        </span>
        <span className="flex flex-1 flex-col pt-4">
          <span className="mb-2 flex flex-wrap items-center gap-2">
            <Chip>{t("recapBadge")}</Chip>
            {photoCount > 0 && (
              <span className="font-cute inline-flex items-center gap-1 text-xs font-semibold text-ink/65">
                <Camera className="size-3.5" aria-hidden="true" />
                {t("photoCount", { count: photoCount })}
              </span>
            )}
          </span>
          <ArticleMeta article={article} />
          <JournalHeading
            level={3}
            size="card"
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
            {t("readRecap")}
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
  const [filter, setFilter] = useState<NewsFilter>("all");
  const news = useNews();
  const articles = Array.from(
    new Map(
      news.data?.pages
        .flatMap((page) => page.articles)
        .map((article) => [article.slug, article]) ?? [],
    ).values(),
  );
  const recaps = articles.filter((article) => article.kind === "recap");
  const stories = articles.filter((article) => article.kind !== "recap");
  const filterOptions: { id: NewsFilter; label: string; count: number }[] = [
    { id: "all", label: t("filterAll"), count: articles.length },
    { id: "recap", label: t("filterRecap"), count: recaps.length },
    { id: "news", label: t("filterNews"), count: stories.length },
  ];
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
            <div
              role="tablist"
              aria-label={t("filterLabel")}
              className="mb-10 flex flex-wrap gap-3"
            >
              {filterOptions.map((option) => {
                const active = filter === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(option.id)}
                    className={stickerButton({
                      size: "sm",
                      tone: active ? "primary" : "paper",
                      raised: active,
                    })}
                  >
                    <span>{option.label}</span>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-xs",
                        active
                          ? "bg-primary-foreground/20 text-primary-foreground"
                          : "bg-ink/10 text-ink/70",
                      )}
                    >
                      {option.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {filter !== "news" && (recaps.length > 0 || filter === "recap") && (
              <section aria-labelledby="recap-heading" className="mb-14">
                <PaperCard variant="dashed" className="p-5 sm:p-8">
                  <div className="mb-8 max-w-2xl">
                    <Eyebrow>{t("recapEyebrow")}</Eyebrow>
                    <JournalHeading
                      id="recap-heading"
                      level={2}
                      size="section"
                      className="mt-3"
                    >
                      {t("recapTitle")}
                    </JournalHeading>
                    <Handwritten size="md" tone="muted" className="mt-2">
                      {t("recapIntro")}
                    </Handwritten>
                  </div>
                  {recaps.length ? (
                    <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                      {recaps.map((article, index) => (
                        <RecapCard
                          key={article.slug}
                          article={article}
                          index={index}
                        />
                      ))}
                    </div>
                  ) : (
                    <Feedback kind="emptyRecap" />
                  )}
                </PaperCard>
              </section>
            )}

            {filter !== "recap" && (
              <section aria-labelledby="stories-heading">
                {filter === "all" &&
                  recaps.length > 0 &&
                  stories.length > 0 && (
                    <div className="mb-8">
                      <Eyebrow className="mb-2">{t("eyebrow")}</Eyebrow>
                      <JournalHeading
                        id="stories-heading"
                        level={2}
                        size="section"
                      >
                        {t("newsSectionTitle")}
                      </JournalHeading>
                    </div>
                  )}
                {stories.length ? (
                  <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-3">
                    {stories.map((article, index) => (
                      <NewsCard
                        key={article.slug}
                        article={article}
                        index={index}
                      />
                    ))}
                  </div>
                ) : (
                  <Feedback kind="empty" />
                )}
              </section>
            )}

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
              {article.kind === "recap" && (
                <div className="mb-3">
                  <Chip>{t("recapBadge")}</Chip>
                </div>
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
                <NewsBody
                  content={content.content}
                  galleryLabel={
                    article.kind === "recap" ? t("recapGallery") : undefined
                  }
                />
              </div>
            </PaperCard>
          </article>
        )}
      </div>
    </JournalSiteShell>
  );
}
