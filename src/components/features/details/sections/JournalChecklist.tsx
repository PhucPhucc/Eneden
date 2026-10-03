"use client";

import {
  BookMarkedIcon,
  CheckIcon,
  FlagIcon,
  Gamepad2Icon,
  HeartIcon,
  Share2Icon,
  StampIcon,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import type { Locale } from "@/i18n/config";
import { journalProgress, type JournalTaskId } from "@/lib/animal-journal";
import { cn } from "@/lib/utils";

import { ChapterHeading, JournalSection, Tape } from "./JournalChrome";

interface JournalChecklistProps {
  tasks: JournalTaskId[];
  done: ReadonlySet<JournalTaskId>;
  stampEarned: boolean;
  locale: Locale;
  slug: string;
  index: number;
  onShare: () => Promise<void>;
  onSponsor: () => void;
}

const ctaClass =
  "inline-flex items-center justify-center gap-2 rounded-full border-2 border-ink px-4 py-2 text-sm font-semibold shadow-[3px_3px_0_0_var(--ink)] transition-transform hover:-translate-y-0.5";

export function JournalChecklist({
  tasks,
  done,
  stampEarned,
  locale,
  slug,
  index,
  onShare,
  onSponsor,
}: JournalChecklistProps) {
  const t = useTranslations("details");
  const progress = journalProgress(tasks, done);

  return (
    <JournalSection chapter="checklist" className="pb-24">
      <ChapterHeading
        id="journal-checklist-heading"
        index={index}
        icon={FlagIcon}
        title={t("journal.checklist.title")}
        hint={t("journal.checklist.hint")}
      />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="relative rounded-3xl border-2 border-ink bg-paper-card p-6 shadow-[6px_6px_0_0_var(--ink)]">
          <Tape className="-top-3 left-10 -rotate-6" />
          <div className="mb-5 flex items-center justify-between gap-3">
            <p className="font-cute text-lg font-bold text-ink">
              {t("journal.checklist.progress", {
                completed: progress.completed,
                total: progress.total,
              })}
            </p>
            <div className="h-2.5 w-32 overflow-hidden rounded-full border border-ink bg-paper">
              <motion.div
                className="h-full bg-primary"
                initial={false}
                animate={{
                  width: `${(progress.completed / Math.max(progress.total, 1)) * 100}%`,
                }}
              />
            </div>
          </div>
          <ul className="space-y-3">
            {tasks.map((task) => {
              const checked = done.has(task);
              return (
                <li
                  key={task}
                  className="flex items-center gap-3 border-b border-dashed border-paper-edge pb-3 last:border-0 last:pb-0"
                >
                  <span
                    role="checkbox"
                    aria-checked={checked}
                    aria-readonly
                    aria-labelledby={`journal-task-${task}`}
                    className={cn(
                      "relative flex size-8 shrink-0 items-center justify-center rounded-md border-2",
                      checked ? "border-primary" : "border-paper-edge",
                    )}
                  >
                    <AnimatePresence>
                      {checked ? (
                        <motion.span
                          initial={{ scale: 2, rotate: -30, opacity: 0 }}
                          animate={{ scale: 1, rotate: -8, opacity: 1 }}
                          transition={{
                            type: "spring",
                            stiffness: 320,
                            damping: 14,
                          }}
                          className="text-primary"
                        >
                          <CheckIcon
                            className="size-5"
                            strokeWidth={3}
                            aria-hidden
                          />
                        </motion.span>
                      ) : null}
                    </AnimatePresence>
                  </span>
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
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1, rotate: -2 }}
                transition={{ type: "spring", stiffness: 260, damping: 14 }}
                className="font-cute mt-6 rounded-2xl bg-accent px-4 py-3 text-center text-lg font-bold text-ink"
              >
                {t("journal.checklist.complete")}
              </motion.p>
            ) : null}
          </AnimatePresence>
        </div>

        <div className="flex flex-col gap-5">
          <div
            role="status"
            className={cn(
              "flex items-center gap-4 rounded-2xl border-2 border-dashed p-4",
              stampEarned
                ? "border-stamp bg-(--badge-cr-bg)/40"
                : "border-paper-edge bg-paper-card",
            )}
          >
            <motion.span
              initial={false}
              animate={
                stampEarned
                  ? { scale: [1.6, 1], rotate: -10, opacity: 1 }
                  : { scale: 1, rotate: 0, opacity: 0.4 }
              }
              transition={{ type: "spring", stiffness: 260, damping: 12 }}
              className="flex size-14 shrink-0 items-center justify-center rounded-full border-4 border-double border-stamp text-stamp"
            >
              <StampIcon className="size-7" aria-hidden />
            </motion.span>
            <p className="text-sm font-semibold text-ink">
              {stampEarned
                ? t("journal.checklist.stampEarned")
                : t("journal.checklist.stampPending")}
            </p>
          </div>

          <p className="font-cute text-lg font-bold text-ink">
            {t("journal.checklist.nextSteps")}
          </p>
          <div className="flex flex-col gap-3">
            <Link
              href={`/${locale}/animal/${slug}/game`}
              className={cn(ctaClass, "bg-primary text-primary-foreground")}
            >
              <Gamepad2Icon className="size-4" aria-hidden />
              {t("playGame")}
            </Link>
            <Link
              href={`/${locale}/passport`}
              className={cn(ctaClass, "bg-accent text-ink")}
            >
              <BookMarkedIcon className="size-4" aria-hidden />
              {t("journal.checklist.passport")}
            </Link>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onSponsor}
                className={cn(ctaClass, "bg-paper-card text-ink")}
              >
                <HeartIcon className="size-4 text-stamp" aria-hidden />
                {t("sponsor")}
              </button>
              <button
                type="button"
                onClick={() => void onShare()}
                className={cn(ctaClass, "bg-paper-card text-ink")}
              >
                <Share2Icon className="size-4" aria-hidden />
                {t("share")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </JournalSection>
  );
}
