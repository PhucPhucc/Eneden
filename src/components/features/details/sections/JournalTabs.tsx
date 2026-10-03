"use client";

import { ArrowLeftIcon, PawPrintIcon } from "lucide-react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import {
  DASHED_RULE,
  INK_SHADOW,
  stickerButton,
} from "@/components/ui/journal";
import type { Locale } from "@/i18n/config";
import {
  journalChapterAnchor,
  type JournalChapterId,
} from "@/lib/animal-journal";
import { cn } from "@/lib/utils";

interface JournalTabsProps {
  chapters: JournalChapterId[];
  locale: Locale;
}

export function JournalTabs({ chapters, locale }: JournalTabsProps) {
  const t = useTranslations("details");
  const [active, setActive] = useState<JournalChapterId>(chapters[0]);
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    restDelta: 0.001,
  });
  const pawLeft = useTransform(progress, [0, 1], ["0%", "100%"]);

  useEffect(() => {
    const visible = new Map<JournalChapterId, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = (entry.target as HTMLElement).dataset
            .journalChapter as JournalChapterId;
          if (entry.isIntersecting) visible.set(id, entry.intersectionRatio);
          else visible.delete(id);
        }
        const current = chapters.find((chapter) => visible.has(chapter));
        if (current) setActive(current);
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0, 0.25, 0.5] },
    );
    for (const chapter of chapters) {
      const section = document.getElementById(journalChapterAnchor(chapter));
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [chapters]);

  useEffect(() => {
    const list = listRef.current;
    const tab = list?.querySelector<HTMLElement>(`[data-tab="${active}"]`);
    if (!list || !tab) return;
    list.scrollTo({
      left: tab.offsetLeft - list.clientWidth / 2 + tab.clientWidth / 2,
      behavior: "smooth",
    });
  }, [active]);

  return (
    <nav
      aria-label={t("journal.tabsLabel")}
      className={cn(
        "sticky top-0 z-40 border-b-2 bg-paper/90 backdrop-blur-md",
        DASHED_RULE,
      )}
    >
      <div className="mx-auto flex max-w-6xl items-center gap-2 px-3 py-2 sm:px-6">
        <Link
          href={`/${locale}/map`}
          aria-label={t("backToMap")}
          className={stickerButton({ size: "sm", raised: false })}
        >
          <ArrowLeftIcon className="size-4" aria-hidden />
          <span className="hidden md:inline">{t("backToMap")}</span>
        </Link>
        <ol
          ref={listRef}
          className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {chapters.map((chapter) => {
            const isActive = chapter === active;
            return (
              <li key={chapter} className="shrink-0">
                <a
                  href={`#${journalChapterAnchor(chapter)}`}
                  data-tab={chapter}
                  aria-current={isActive ? "location" : undefined}
                  className={cn(
                    "font-cute block rounded-t-xl rounded-b-md border-2 px-3 py-1 text-sm font-semibold whitespace-nowrap transition-all",
                    isActive
                      ? cn(
                          "-rotate-2 border-ink bg-primary text-primary-foreground",
                          INK_SHADOW.xs,
                        )
                      : "border-transparent text-ink/70 hover:border-paper-edge hover:bg-paper-card",
                  )}
                >
                  {t(`journal.chapters.${chapter}`)}
                </a>
              </li>
            );
          })}
        </ol>
      </div>
      <div aria-hidden className="relative mx-auto h-3 max-w-6xl px-3 sm:px-6">
        <div className="absolute inset-x-3 top-1/2 border-t-2 border-dotted border-paper-edge sm:inset-x-6" />
        <motion.div
          className="absolute inset-x-3 top-1/2 h-0.5 origin-left bg-primary sm:inset-x-6"
          style={{ scaleX: progress }}
        />
        <div className="absolute inset-x-3 top-0 sm:inset-x-6">
          <motion.span
            aria-hidden
            className="absolute -top-1 -ml-2.5 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground"
            style={{ left: pawLeft }}
          >
            <PawPrintIcon className="size-3" />
          </motion.span>
        </div>
      </div>
    </nav>
  );
}
