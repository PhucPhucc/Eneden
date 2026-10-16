"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

import { JournalSiteShell } from "@/components/features/landing/journal-site-shell";
import {
  Feedback,
  IssueChip,
  NewsCard,
  NewsDate,
  NewsFeed,
} from "@/components/features/news/news-cards";
import {
  Eyebrow,
  Handwritten,
  JournalHeading,
  paperCard,
  POLAROID_WINDOW,
  revealUp,
  stickerButton,
  TapeCorners,
} from "@/components/ui/journal";
import { localizeNews } from "@/lib/news-content";
import { useNews } from "@/lib/news-queries";
import { cn } from "@/lib/utils";
import type { NewsArticle } from "@/types/news";

const PAST_ISSUES = 3;

/** The "Bản tin Nhịp sống hoang dã" artwork (public/banner.jpg, 1999×787). */
export function BulletinBanner() {
  const t = useTranslations("news");
  return (
    <div className={cn(paperCard({ radius: "2xl", shadow: "lg" }), "p-2")}>
      <TapeCorners />
      <div className={cn(POLAROID_WINDOW, "aspect-[1999/787] rounded-xl")}>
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
  );
}

function PastIssue({
  article,
  index,
}: {
  article: NewsArticle;
  index: number;
}) {
  const locale = useLocale();
  const content = localizeNews(article, locale);
  return (
    <motion.li {...revealUp({ index })}>
      <Link
        href={`/${locale}/news/${article.slug}`}
        className={cn(
          paperCard({ radius: "xl", shadow: "sm" }),
          "group flex items-center gap-4 p-3 transition-transform hover:-translate-y-0.5 focus-visible:ring-4 focus-visible:ring-ring focus-visible:outline-none",
        )}
      >
        <span
          className={cn(
            POLAROID_WINDOW,
            "aspect-square w-20 shrink-0 rounded-lg",
          )}
        >
          <Image
            src={article.coverImage}
            alt=""
            fill
            sizes="80px"
            className="object-cover"
          />
        </span>
        <span className="flex min-w-0 flex-col gap-1">
          {article.issue && <IssueChip issue={article.issue} />}
          <span
            lang={content.language}
            className="font-display line-clamp-2 text-lg leading-tight font-bold text-ink group-hover:text-primary"
          >
            {content.title}
          </span>
          {article.publishedAt && (
            <span className="font-cute text-xs text-ink/60">
              <NewsDate date={article.publishedAt} />
            </span>
          )}
        </span>
      </Link>
    </motion.li>
  );
}

/** Banner, the newest weekly issue and the few before it, on /news. */
export function BulletinSection() {
  const t = useTranslations("news");
  const locale = useLocale();
  const bulletins = useNews("bulletin");
  const issues = bulletins.data?.pages[0]?.articles ?? [];
  const [latest, ...past] = issues;
  return (
    <section aria-labelledby="bulletin-heading">
      <BulletinBanner />
      <div className="mt-10 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl">
          <Eyebrow tone="primary">{t("bulletinEyebrow")}</Eyebrow>
          <JournalHeading id="bulletin-heading" level={2} className="mt-2">
            {t("bulletinTitle")}
          </JournalHeading>
          <Handwritten tone="muted" className="mt-3">
            {t("bulletinIntro")}
          </Handwritten>
        </div>
        {latest && (
          <Link
            href={`/${locale}/news/weekly`}
            className={stickerButton({ size: "sm" })}
          >
            {t("allIssues")}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        )}
      </div>
      {bulletins.isPending ? (
        <Feedback kind="loading" className="my-8 py-10" />
      ) : bulletins.isError ? (
        <Feedback
          kind="error"
          className="my-8 py-10"
          retry={() => void bulletins.refetch()}
        />
      ) : !latest ? (
        <Feedback kind="bulletinEmpty" className="my-8 py-10" />
      ) : (
        <div
          className={cn(
            "mt-8 grid gap-8",
            past.length > 0 && "lg:grid-cols-[1.7fr_1fr]",
          )}
        >
          <NewsCard article={latest} index={0} featured label={t("thisWeek")} />
          {past.length > 0 && (
            <div>
              <Eyebrow tone="muted">{t("pastIssues")}</Eyebrow>
              <ul className="mt-4 flex flex-col gap-4">
                {past.slice(0, PAST_ISSUES).map((article, index) => (
                  <PastIssue
                    key={article.slug}
                    article={article}
                    index={index}
                  />
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

/** /news/weekly: every issue of the weekly bulletin. */
export function BulletinArchive() {
  const t = useTranslations("news");
  const locale = useLocale();
  return (
    <JournalSiteShell className="px-4 pb-20 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <Link
          href={`/${locale}/news`}
          className={cn(stickerButton({ size: "sm", raised: false }), "mb-10")}
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {t("back")}
        </Link>
        <BulletinBanner />
        <header className="mt-10 mb-12 max-w-3xl">
          <Eyebrow tone="primary">{t("bulletinTitle")}</Eyebrow>
          <JournalHeading level={1} size="hero" className="mt-2">
            {t("archiveTitle")}
          </JournalHeading>
          <Handwritten size="lg" tone="muted" className="mt-4">
            {t("bulletinIntro")}
          </Handwritten>
        </header>
        <NewsFeed kind="bulletin" headingLevel={2} />
      </div>
    </JournalSiteShell>
  );
}
