"use client";

import { AwardIcon, BadgeCheckIcon, XIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo } from "react";

import {
  getUnlockFeedbackCopy,
  shouldUseMajorUnlockOverlay,
} from "@/lib/unlock-feedback";
import { useUserStore } from "@/store/userStore";

const AUTO_DISMISS_MS = 4200;

export function UnlockFeedback() {
  const locale = useLocale();
  const t = useTranslations("gamification.feedback");
  const queue = useUserStore((state) => state.unlockQueue);
  const dismissUnlock = useUserStore((state) => state.dismissUnlock);
  const current = queue[0];

  const isMajor = current ? shouldUseMajorUnlockOverlay(current) : false;
  const copy = useMemo(
    () => (current ? getUnlockFeedbackCopy(current, locale) : null),
    [current, locale],
  );

  useEffect(() => {
    if (!current || isMajor) {
      return;
    }

    const timer = window.setTimeout(
      () => dismissUnlock(current.id),
      AUTO_DISMISS_MS,
    );

    return () => window.clearTimeout(timer);
  }, [current, dismissUnlock, isMajor]);

  if (isMajor) {
    return (
      <AnimatePresence>
        {current && copy && (
          <motion.div
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/35 p-4 backdrop-blur-sm"
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
          >
            <motion.div
              aria-modal="true"
              animate={{ y: 0, scale: 1 }}
              className="w-full max-w-sm rounded-2xl border border-border bg-background p-6 text-center shadow-2xl"
              initial={{ y: 24, scale: 0.96 }}
              role="dialog"
            >
              <button
                aria-label={t("close")}
                className="ml-auto flex rounded-lg p-1 text-muted-foreground hover:bg-muted"
                onClick={() => dismissUnlock(current.id)}
                type="button"
              >
                <XIcon className="size-4" />
              </button>
              <AwardIcon className="mx-auto mb-4 size-10 text-primary" />
              <p className="text-xs uppercase tracking-widest text-muted-foreground">
                {t("achievementUnlocked")}
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold">
                {copy.title}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {copy.description}
              </p>
              <button
                className="mt-5 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground"
                onClick={() => dismissUnlock(current.id)}
                type="button"
              >
                {t("continue")}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  return (
    <AnimatePresence>
      {current && copy && (
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          aria-live="polite"
          className="fixed right-4 bottom-4 z-[80] w-[calc(100vw-2rem)] max-w-sm rounded-xl border border-border bg-background p-4 shadow-xl"
          exit={{ opacity: 0, y: 16 }}
          initial={{ opacity: 0, y: 16 }}
          role="status"
        >
          <div className="flex gap-3">
            <BadgeCheckIcon className="mt-0.5 size-5 shrink-0 text-primary" />
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-widest text-muted-foreground">
                {current.type === "stamp"
                  ? t("stampUnlocked")
                  : t("achievementUnlocked")}
              </p>
              <p className="mt-1 font-medium text-foreground">{copy.title}</p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {copy.description}
              </p>
            </div>
            <button
              aria-label={t("close")}
              className="ml-auto rounded-lg p-1 text-muted-foreground hover:bg-muted"
              onClick={() => dismissUnlock(current.id)}
              type="button"
            >
              <XIcon className="size-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
