"use client";

import type { LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";
import { Fragment, type ReactNode } from "react";

import {
  type ChatMarkdownInline,
  parseChatMarkdown,
} from "@/components/features/chat/chat-markdown";
import {
  journalChapterAnchor,
  type JournalChapterId,
} from "@/lib/animal-journal";
import { cn } from "@/lib/utils";

import { fadeInUp } from "./sectionMotion";

/** Washi-tape strip pinned over a corner of a photo or card. */
export function Tape({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute z-10 h-6 w-20 bg-tape shadow-sm",
        className,
      )}
    />
  );
}

interface JournalSectionProps {
  chapter: JournalChapterId;
  children: ReactNode;
  className?: string;
}

export function JournalSection({
  chapter,
  children,
  className,
}: JournalSectionProps) {
  return (
    <motion.section
      {...fadeInUp}
      id={journalChapterAnchor(chapter)}
      data-journal-chapter={chapter}
      className={cn("scroll-mt-24 py-14 md:py-20", className)}
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6">{children}</div>
    </motion.section>
  );
}

interface ChapterHeadingProps {
  id: string;
  index: number;
  icon: LucideIcon;
  title: string;
  hint?: string;
  aside?: ReactNode;
}

export function ChapterHeading({
  id,
  index,
  icon: Icon,
  title,
  hint,
  aside,
}: ChapterHeadingProps) {
  const t = useTranslations("details.journal");

  return (
    <div className="mb-8 flex flex-col gap-4 md:mb-10 md:flex-row md:items-end md:justify-between">
      <div className="flex items-start gap-4">
        <span className="mt-1 flex size-12 shrink-0 -rotate-6 items-center justify-center rounded-2xl border-2 border-ink bg-accent text-ink shadow-[3px_3px_0_0_var(--ink)]">
          <Icon className="size-6" aria-hidden />
        </span>
        <div>
          <p className="font-cute text-sm font-semibold tracking-wide text-stamp uppercase">
            {t("chapterNumber", { index })}
          </p>
          <h2
            id={id}
            className="font-display text-3xl leading-tight font-bold text-ink md:text-4xl"
          >
            {title}
          </h2>
          {hint ? (
            <p className="mt-2 max-w-2xl text-base leading-relaxed text-ink/70">
              {hint}
            </p>
          ) : null}
        </div>
      </div>
      {aside}
    </div>
  );
}

function renderInline(children: ChatMarkdownInline[]) {
  return children.map((child, index) =>
    child.type === "strong" ? (
      <strong key={index} className="font-semibold text-ink">
        {child.text}
      </strong>
    ) : (
      <Fragment key={index}>{child.text}</Fragment>
    ),
  );
}

interface JournalMarkdownProps {
  text: string;
  className?: string;
  paragraphClassName?: string;
}

/** CMS text is light markdown (paragraphs, lists, bold); render it as such. */
export function JournalMarkdown({
  text,
  className,
  paragraphClassName,
}: JournalMarkdownProps) {
  const blocks = parseChatMarkdown(text);
  if (!blocks.length) return null;

  return (
    <div className={cn("space-y-4", className)}>
      {blocks.map((block, index) => {
        if (block.type === "paragraph")
          return (
            <p key={index} className={paragraphClassName}>
              {renderInline(block.children)}
            </p>
          );
        const ListTag = block.type === "ordered-list" ? "ol" : "ul";
        return (
          <ListTag
            key={index}
            start={block.type === "ordered-list" ? block.start : undefined}
            className={cn(
              "space-y-1.5 pl-6",
              block.type === "ordered-list" ? "list-decimal" : "list-disc",
              paragraphClassName,
            )}
          >
            {block.items.map((item, itemIndex) => (
              <li key={itemIndex}>{renderInline(item)}</li>
            ))}
          </ListTag>
        );
      })}
    </div>
  );
}

export function localized(locale: string, vi?: string, en?: string) {
  return (locale === "vi" ? vi : en) ?? "";
}
