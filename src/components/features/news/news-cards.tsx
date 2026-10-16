"use client";

import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";

import {
  Chip,
  Eyebrow,
  Handwritten,
  JournalHeading,
  PaperCard,
  paperCard,
  polaroid,
  POLAROID_WINDOW,
  revealUp,
  StickerButton,
  TapeCorners,
  tiltAt,
} from "@/components/ui/journal";
import { localizeNews } from "@/lib/news-content";
import { useNews } from "@/lib/news-queries";
import { cn } from "@/lib/utils";
import type { NewsArticle, NewsKind } from "@/types/news";

export function Feedback({
  kind,
  retry,
  className,
}: {
  kind: "loading" | "empty" | "error" | "missing" | "bulletinEmpty";
  retry?: () => void;
  className?: string;
}) {
  const t = useTranslations("news");
  return (
    <PaperCard
      variant="dashed"
      role={kind === "error" ? "alert" : "status"}
      className={cn(
        "my-12 flex flex-col items-center px-6 py-16 text-center",
        className,
      )}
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

export function NewsDate({ date }: { date: Date }) {
  const locale = useLocale();
  return (
    <time dateTime={date.toISOString()}>
      {new Intl.DateTimeFormat(locale, {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(date)}
    </time>
  );
}

/** "Kỳ #12" label of a weekly bulletin. */
export function IssueChip({ issue }: { issue: number }) {
  const t = useTranslations("news");
  return (
    <Chip variant="solid" className="w-fit">
      {t("issue", { n: issue })}
    </Chip>
  );
}

export function ArticleMeta({ article }: { article: NewsArticle }) {
  return (
    <div className="font-cute flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink/70">
      {article.kind === "bulletin" && article.issue && (
        <IssueChip issue={article.issue} />
      )}
      <span>{article.author}</span>
      <span aria-hidden="true">·</span>
      {article.publishedAt && <NewsDate date={article.publishedAt} />}
    </div>
  );
}

export function NewsCard({
  article,
  index,
  featured = index === 0,
  label,
  headingLevel = 3,
  className,
}: {
  article: NewsArticle;
  index: number;
  /** The lead story lies flat; the rest are pinned at an angle. */
  featured?: boolean;
  /** Eyebrow over the featured card. */
  label?: ReactNode;
  headingLevel?: 2 | 3;
  className?: string;
}) {
  const locale = useLocale();
  const t = useTranslations("news");
  const content = localizeNews(article, locale);
  return (
    <motion.article
      {...revealUp({ index: index % 3 })}
      className={cn("group", !featured && tiltAt(index), className)}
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
          {featured && (
            <Eyebrow className="mb-4">{label ?? t("latest")}</Eyebrow>
          )}
          <ArticleMeta article={article} />
          <JournalHeading
            level={headingLevel}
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

/** Paginated grid of one kind of post, with its empty and error states. */
export function NewsFeed({
  kind,
  headingLevel,
}: {
  kind: NewsKind;
  headingLevel?: 2 | 3;
}) {
  const t = useTranslations("news");
  const news = useNews(kind);
  const articles = Array.from(
    new Map(
      news.data?.pages
        .flatMap((page) => page.articles)
        .map((article) => [article.slug, article]) ?? [],
    ).values(),
  );
  if (news.isPending) return <Feedback kind="loading" />;
  if (news.isError && !news.data)
    return <Feedback kind="error" retry={() => void news.refetch()} />;
  if (!articles.length)
    return <Feedback kind={kind === "bulletin" ? "bulletinEmpty" : "empty"} />;
  return (
    <>
      <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-3">
        {articles.map((article, index) => (
          <NewsCard
            key={article.slug}
            article={article}
            index={index}
            label={kind === "bulletin" ? t("thisWeek") : undefined}
            headingLevel={headingLevel}
            className={index === 0 ? "sm:col-span-2 md:col-span-3" : undefined}
          />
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
  );
}
