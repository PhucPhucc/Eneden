"use client";

import {
  BookMarkedIcon,
  FlagIcon,
  Gamepad2Icon,
  Share2Icon,
  StampIcon,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import {
  PaperCard,
  ProgressBar,
  rubberStamp,
  StampCheckbox,
  stampSlam,
  StickerButton,
  stickerButton,
  Tape,
} from "@/components/ui/journal";
import type { Locale } from "@/i18n/config";
import { journalProgress, type JournalTaskId } from "@/lib/animal-journal";
import { cn } from "@/lib/utils";

import { ChapterHeading, JournalSection } from "./JournalChrome";

interface JournalChecklistProps {
  tasks: JournalTaskId[];
  done: ReadonlySet<JournalTaskId>;
  journalStamped: boolean;
  hasGames: boolean;
  locale: Locale;
  slug: string;
  index: number;
  onShare: () => void;
}

export function JournalChecklist({
  tasks,
  done,
  journalStamped,
  hasGames,
  locale,
  slug,
  index,
  onShare,
}: JournalChecklistProps) {
  const t = useTranslations("details");
  const progress = journalProgress(tasks, done);

  return (
    <JournalSection chapter="checklist" className="pb-16 md:pb-24">
      <ChapterHeading
        id="journal-checklist-heading"
        index={index}
        icon={FlagIcon}
        title={t("journal.checklist.title")}
        hint={t("journal.checklist.hint")}
      />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <PaperCard className="p-6">
          <Tape className="-top-3 left-10 -rotate-6" />
          <div className="mb-5 flex items-center justify-between gap-3">
            <p className="font-cute text-lg font-bold text-ink">
              {t("journal.checklist.progress", {
                completed: progress.completed,
                total: progress.total,
              })}
            </p>
            <ProgressBar value={progress.completed} max={progress.total} />
          </div>
          <ul className="space-y-3">
            {tasks.map((task) => {
              const checked = done.has(task);
              return (
                <li
                  key={task}
                  className="flex items-center gap-3 border-b border-dashed border-paper-edge pb-3 last:border-0 last:pb-0"
                >
                  <StampCheckbox
                    checked={checked}
                    labelledBy={`journal-task-${task}`}
                  />
                  <span
                    id={`journal-task-${task}`}
                    className={cn(
                      "text-base",
                      checked ? "font-semibold text-ink" : "text-ink/60",
                    )}
                  >
                    {t(`journal.checklist.tasks.${task}`)}
                  </span>
                </li>
              );
            })}
          </ul>
          <AnimatePresence>
            {progress.complete ? (
              <motion.p
                role="status"
                {...stampSlam(-2)}
                className="font-cute mt-6 rounded-2xl bg-accent px-4 py-3 text-center text-lg font-bold text-ink"
              >
                {t("journal.checklist.complete")}
              </motion.p>
            ) : null}
          </AnimatePresence>
        </PaperCard>

        <div className="flex flex-col gap-5">
          <div
            role="status"
            className={cn(
              "flex items-center gap-4 rounded-2xl border-2 border-dashed p-4",
              journalStamped
                ? "border-stamp bg-(--badge-cr-bg)/40"
                : "border-paper-edge bg-paper-card",
            )}
          >
            <motion.span
              initial={false}
              animate={
                journalStamped
                  ? { scale: [1.6, 1], rotate: -10, opacity: 1 }
                  : { scale: 1, rotate: 0, opacity: 0.4 }
              }
              transition={{ type: "spring", stiffness: 260, damping: 12 }}
              className={rubberStamp({ size: "sm" })}
            >
              <StampIcon className="size-7" aria-hidden />
            </motion.span>
            <p className="text-sm font-semibold text-ink">
              {journalStamped
                ? t("journal.checklist.stampEarned")
                : t("journal.checklist.stampPending")}
            </p>
          </div>

          <p className="font-cute text-lg font-bold text-ink">
            {t("journal.checklist.nextSteps")}
          </p>
          <div className="flex flex-col gap-3">
            {hasGames ? (
              <Link
                href={`/${locale}/animal/${slug}/game`}
                className={stickerButton({ tone: "primary" })}
              >
                <Gamepad2Icon className="size-4" aria-hidden />
                {t("playGame")}
              </Link>
            ) : null}
            <Link
              href={`/${locale}/passport?tab=species`}
              className={stickerButton({ tone: "accent" })}
            >
              <BookMarkedIcon className="size-4" aria-hidden />
              {t("journal.checklist.passport")}
            </Link>
            <StickerButton type="button" onClick={onShare}>
              <Share2Icon className="size-4" aria-hidden />
              {t("share")}
            </StickerButton>
          </div>
        </div>
      </div>
    </JournalSection>
  );
}
