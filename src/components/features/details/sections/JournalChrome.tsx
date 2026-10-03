"use client";

import type { LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Fragment, type ReactNode } from "react";

import {
  type ChatMarkdownInline,
  parseChatMarkdown,
} from "@/components/features/chat/chat-markdown";
import {
  ChapterHeading as JournalChapterHeading,
  JournalSection as Section,
} from "@/components/ui/journal";
import {
  journalChapterAnchor,
  type JournalChapterId,
} from "@/lib/animal-journal";
import { cn } from "@/lib/utils";

interface JournalSectionProps {
  chapter: JournalChapterId;
  children: ReactNode;
  className?: string;
}

/** A design-system section anchored as one chapter of the animal journal. */
export function JournalSection({
  chapter,
  children,
  className,
}: JournalSectionProps) {
  return (
    <Section
      id={journalChapterAnchor(chapter)}
      dataAttributes={{ "data-journal-chapter": chapter }}
      className={className}
    >
      {children}
    </Section>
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

/** Chapter heading numbered by the chapter's position in this journal. */
export function ChapterHeading({ index, ...props }: ChapterHeadingProps) {
  const t = useTranslations("details.journal");
  return (
    <JournalChapterHeading eyebrow={t("chapterNumber", { index })} {...props} />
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
