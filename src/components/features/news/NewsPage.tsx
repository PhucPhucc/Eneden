"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { Footer } from "@/components/features/landing/footer";
import { Nav } from "@/components/features/landing/nav";
import { NewsBody } from "@/components/features/news/NewsBody";
import { localizeNews } from "@/lib/news-content";
import { useNews, useNewsArticle } from "@/lib/news-queries";
import type { NewsArticle } from "@/types/news";

const buttonClass =
  "inline-flex items-center justify-center gap-2 rounded-full border border-border bg-card px-6 py-3 font-body text-sm font-medium transition-colors hover:border-accent hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary disabled:opacity-50";

function NewsShell({ children }: { children: ReactNode }) {
  return (
    <div className="dark min-h-screen bg-background text-foreground">
      <Nav />
      <main className="mx-auto max-w-6xl px-6 pt-36 pb-20 md:px-8 md:pt-44">
        {children}
      </main>
      <Footer />
    </div>
  );
}

function Feedback({
  kind,
  retry,
}: {
  kind: "loading" | "empty" | "error" | "missing";
  retry?: () => void;
}) {
  const t = useTranslations("news");
  return (
    <div
      role={kind === "error" ? "alert" : "status"}
      className="my-12 rounded-2xl border border-border bg-card px-6 py-16 text-center"
    >
      <p className="font-display text-2xl">{t(kind)}</p>
      {retry && (
        <button type="button" className={`${buttonClass} mt-6`} onClick={retry}>
          {t("retry")}
        </button>
      )}
    </div>
  );
}

function ArticleMeta({ article }: { article: NewsArticle }) {
  const locale = useLocale();
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-body text-xs text-muted-foreground">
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

function NewsCard({
  article,
  featured = false,
}: {
  article: NewsArticle;
  featured?: boolean;
}) {
  const locale = useLocale();
  const t = useTranslations("news");
  const content = localizeNews(article, locale);
  return (
    <article
      className={`group overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary/40 ${featured ? "sm:col-span-2 md:col-span-3" : ""}`}
    >
      <Link
        href={`/${locale}/news/${article.slug}`}
        className={`block h-full focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-[-4px] ${featured ? "md:grid md:grid-cols-[1.15fr_1fr]" : ""}`}
      >
        <div
          className={`relative overflow-hidden ${featured ? "aspect-[16/10] md:aspect-auto md:min-h-96" : "aspect-[16/10]"}`}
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
        </div>
        <div
          className={`flex flex-col justify-center p-6 ${featured ? "md:p-10" : ""}`}
        >
          {featured && (
            <p className="mb-5 font-body text-xs font-medium uppercase tracking-[0.2em] text-primary">
              {t("latest")}
            </p>
          )}
          <ArticleMeta article={article} />
          <h2
            lang={content.language}
            className={`mt-3 font-display leading-tight ${featured ? "text-3xl md:text-4xl" : "text-2xl"}`}
          >
            {content.title}
          </h2>
          <p
            lang={content.language}
            className="mt-4 line-clamp-3 font-body text-sm leading-7 text-muted-foreground"
          >
            {content.excerpt}
          </p>
          {content.fallback && (
            <p className="mt-3 font-body text-xs text-muted-foreground">
              {t("fallbackShort")}
            </p>
          )}
          <span className="mt-6 inline-flex items-center gap-2 font-body text-sm font-medium text-primary">
            {t("read")}
            <ArrowRight size={16} aria-hidden="true" />
          </span>
        </div>
      </Link>
    </article>
  );
}

export function NewsPage() {
  const t = useTranslations("news");
  const news = useNews();
  const reduced = useReducedMotion();
  const articles = Array.from(
    new Map(
      news.data?.pages
        .flatMap((page) => page.articles)
        .map((article) => [article.slug, article]) ?? [],
    ).values(),
  );
  return (
    <NewsShell>
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-12 max-w-3xl"
      >
        <p className="mb-5 inline-block rounded-full border border-accent/20 bg-accent/5 px-4 py-1.5 font-body text-xs font-medium uppercase tracking-widest text-primary">
          {t("eyebrow")}
        </p>
        <h1 className="font-display text-5xl leading-tight md:text-7xl">
          {t("title")}
        </h1>
        <p className="mt-5 font-body text-base leading-8 text-muted-foreground md:text-lg">
          {t("intro")}
        </p>
      </motion.div>
      {news.isPending ? (
        <Feedback kind="loading" />
      ) : news.isError && !news.data ? (
        <Feedback kind="error" retry={() => void news.refetch()} />
      ) : !articles.length ? (
        <Feedback kind="empty" />
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
            {articles.map((article, index) => (
              <NewsCard
                key={article.slug}
                article={article}
                featured={index === 0}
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
            <div className="mt-12 text-center">
              <button
                type="button"
                className={buttonClass}
                disabled={news.isFetching}
                onClick={() => void news.fetchNextPage()}
              >
                {t(news.isFetchingNextPage ? "loading" : "more")}
              </button>
            </div>
          )}
        </>
      )}
    </NewsShell>
  );
}

export function NewsDetail({ slug }: { slug: string }) {
  const t = useTranslations("news");
  const locale = useLocale();
  const query = useNewsArticle(slug);
  const article = query.data;
  const content = article ? localizeNews(article, locale) : null;
  return (
    <NewsShell>
      <Link
        href={`/${locale}/news`}
        className="mb-10 inline-flex items-center gap-2 font-body text-sm text-primary hover:underline"
      >
        <ArrowLeft size={16} aria-hidden="true" />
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
            <h1
              lang={content.language}
              className="mt-5 font-display text-4xl leading-tight md:text-6xl"
            >
              {content.title}
            </h1>
            <p
              lang={content.language}
              className="mt-6 font-body text-lg leading-8 text-muted-foreground"
            >
              {content.excerpt}
            </p>
            {content.fallback && (
              <p className="mt-6 rounded-xl border border-accent/20 bg-accent/5 p-4 font-body text-sm">
                {t("fallback")}
              </p>
            )}
          </header>
          <div className="relative my-10 aspect-[16/9] overflow-hidden rounded-2xl">
            <Image
              src={article.coverImage}
              alt={content.coverAlt}
              fill
              priority
              sizes="(max-width: 1152px) 100vw, 1152px"
              className="object-cover"
            />
          </div>
          <div lang={content.language} className="mx-auto max-w-[720px]">
            <NewsBody content={content.content} />
          </div>
        </article>
      )}
    </NewsShell>
  );
}
