"use client";

import type { LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { createContext, Fragment, type ReactNode, useContext } from "react";

import {
  type ChatMarkdownInline,
  parseChatMarkdown,
} from "@/components/features/chat/chat-markdown";
import {
  ChapterHeading as JournalChapterHeading,
  JournalSection as Section,
} from "@/components/ui/journal";
import {
  chapterNumbers,
  journalChapterAnchor,
  type JournalChapterId,
  PHONE_HIDDEN_CHAPTERS,
} from "@/lib/animal-journal";
import { cn } from "@/lib/utils";

/** The chapters of the journal being read, for numbering. */
const OutlineContext = createContext<readonly JournalChapterId[]>([]);
/** The chapter the current section belongs to. */
const ChapterContext = createContext<JournalChapterId | null>(null);

export function JournalOutlineProvider({
  chapters,
  children,
}: {
  chapters: readonly JournalChapterId[];
  children: ReactNode;
}) {
  return (
    <OutlineContext.Provider value={chapters}>
      {children}
    </OutlineContext.Provider>
  );
}

interface JournalSectionProps {
  chapter: JournalChapterId;
  children: ReactNode;
  className?: string;
}

/**
 * A design-system section anchored as one chapter of the animal journal.
 * Chapters in PHONE_HIDDEN_CHAPTERS are left out below `md`.
 */
export function JournalSection({
  chapter,
  children,
  className,
}: JournalSectionProps) {
  return (
    <ChapterContext.Provider value={chapter}>
      <Section
        id={journalChapterAnchor(chapter)}
        dataAttributes={{ "data-journal-chapter": chapter }}
        className={cn(
          PHONE_HIDDEN_CHAPTERS.includes(chapter) && "max-md:hidden",
          className,
        )}
      >
        {children}
      </Section>
    </ChapterContext.Provider>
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

/**
 * Chapter heading numbered by the chapter's position in this journal. Below
 * `md` the number skips the chapters a phone hides, so it stays consecutive.
 */
export function ChapterHeading({ index, ...props }: ChapterHeadingProps) {
  const t = useTranslations("details.journal");
  const chapters = useContext(OutlineContext);
  const chapter = useContext(ChapterContext);
  const phoneIndex = chapter
    ? chapterNumbers(chapters, chapter).phoneIndex
    : index;
  const eyebrow =
    phoneIndex === index || phoneIndex < 0 ? (
      t("chapterNumber", { index })
    ) : (
      <>
        <span className="md:hidden">
          {t("chapterNumber", { index: phoneIndex })}
        </span>
        <span className="max-md:hidden">{t("chapterNumber", { index })}</span>
      </>
    );
  return <JournalChapterHeading eyebrow={eyebrow} {...props} />;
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
