"use client";

import {
  ArrowRightIcon,
  AwardIcon,
  BadgeCheckIcon,
  Share2Icon,
  XIcon,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import { useAuth } from "@/components/providers/auth-provider";
import type { Locale } from "@/i18n/config";
import {
  getUnlockFeedbackCopy,
  shouldUseMajorUnlockOverlay,
} from "@/lib/unlock-feedback";
import { useUserStore } from "@/store/userStore";
import type { UnlockNotification } from "@/types/gamification";

import { ShareAchievementModal } from "../features/passport/ShareAchievementModal";

const AUTO_DISMISS_MS = 8000;
const MAX_VISIBLE_UNLOCKS = 5;

const layerOffsetClasses = [
  "sm:mr-0",
  "sm:mr-2",
  "sm:mr-4",
  "sm:mr-6",
  "sm:mr-8",
] as const;

interface UnlockToastProps {
  achievementHref: string;
  closeLabel: string;
  index: number;
  label: string;
  locale: string;
  onDismiss: (id: string) => void;
  onShare: (unlock: UnlockNotification) => void;
  unlock: UnlockNotification;
  viewAchievementsLabel: string;
}

function UnlockToast({
  achievementHref,
  closeLabel,
  index,
  label,
  locale,
  onDismiss,
  onShare,
  unlock,
  viewAchievementsLabel,
}: UnlockToastProps) {
  const copy = getUnlockFeedbackCopy(unlock, locale);
  const isAchievement = unlock.type === "achievement";
  const isFeatured = shouldUseMajorUnlockOverlay(unlock);
  const Icon = isAchievement ? AwardIcon : BadgeCheckIcon;
  const layerClass =
    layerOffsetClasses[index] ??
    layerOffsetClasses[layerOffsetClasses.length - 1];
  const iconTone = isAchievement
    ? isFeatured
      ? "bg-accent/15 text-accent ring-accent/20"
      : "bg-primary/10 text-primary ring-primary/15"
    : "bg-secondary/50 text-secondary-foreground ring-secondary/60";
  const cardTone = isFeatured
    ? "border-accent/30 bg-background/95 shadow-accent/10"
    : "border-border bg-background/95 shadow-black/20";

  const content = (
    <div className="flex gap-3 pr-14">
      <div
        className={`mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl ring-1 ${iconTone}`}
      >
        <Icon className="size-5" aria-hidden="true" strokeWidth={1.8} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-body text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          {label}
        </p>
        <p className="mt-1 font-body text-sm font-semibold leading-snug text-foreground">
          {copy.title}
        </p>
        <div className="mt-2 max-h-96 overflow-hidden opacity-100 transition-all duration-300 ease-out sm:mt-0 sm:max-h-0 sm:group-focus-within/card:mt-2 sm:group-focus-within/card:max-h-96 sm:group-focus-within/card:opacity-100 sm:group-hover/card:mt-2 sm:group-hover/card:max-h-96 sm:group-hover/card:opacity-100">
          <p className="font-body text-sm font-light leading-relaxed text-muted-foreground">
            {copy.description}
          </p>
          {isAchievement ? (
            <span className="mt-3 inline-flex items-center gap-1.5 font-body text-xs font-semibold text-primary">
              {viewAchievementsLabel}
              <ArrowRightIcon
                className="size-3.5"
                aria-hidden="true"
                strokeWidth={1.8}
              />
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );

  return (
    <motion.li
      layout
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className={`group/card relative overflow-hidden rounded-2xl border shadow-2xl ring-1 ring-white/5 backdrop-blur-xl transition-all duration-300 hover:translate-x-0 hover:border-primary/30 focus-within:translate-x-0 focus-within:border-primary/40 ${cardTone} ${layerClass}`}
      exit={{ opacity: 0, y: 14, scale: 0.96 }}
      initial={{ opacity: 0, y: 14, scale: 0.96 }}
      transition={{ duration: 0.24, ease: "easeOut" }}
    >
      {isAchievement ? (
        <Link
          className="block rounded-2xl p-4 outline-none transition-colors hover:bg-muted/25 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          href={achievementHref}
          onClick={() => onDismiss(unlock.id)}
        >
          {content}
        </Link>
      ) : (
        <div className="rounded-2xl p-4">{content}</div>
      )}

      {/* Share Button */}
      <button
        aria-label="Share achievement"
        className="absolute right-9 top-3 z-10 rounded-lg p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
        onClick={(e) => {
          e.stopPropagation();
          e.preventDefault();
          onShare(unlock);
        }}
        type="button"
      >
        <Share2Icon className="size-4 text-emerald-400" aria-hidden="true" />
      </button>

      {/* Close Button */}
      <button
        aria-label={closeLabel}
        className="absolute right-3 top-3 z-10 rounded-lg p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        onClick={() => onDismiss(unlock.id)}
        type="button"
      >
        <XIcon className="size-4" aria-hidden="true" />
      </button>
    </motion.li>
  );
}

export function UnlockFeedback() {
  const locale = useLocale();
  const t = useTranslations("gamification.feedback");
  const { user } = useAuth();
  const [shareUnlock, setShareUnlock] = useState<UnlockNotification | null>(
    null,
  );
  const queue = useUserStore((state) => state.unlockQueue);
  const dismissUnlock = useUserStore((state) => state.dismissUnlock);
  const visibleUnlocks = queue.slice(0, MAX_VISIBLE_UNLOCKS);
  const hiddenCount = Math.max(queue.length - visibleUnlocks.length, 0);
  const [isPaused, setIsPaused] = useState(false);
  const achievementHref = `/${locale}/passport#achievements`;

  useEffect(() => {
    const current = queue[0];
    if (!current || isPaused) {
      return;
    }

    const timer = window.setTimeout(
      () => dismissUnlock(current.id),
      AUTO_DISMISS_MS,
    );

    return () => window.clearTimeout(timer);
  }, [queue, dismissUnlock, isPaused]);

  if (visibleUnlocks.length === 0) return null;

  return (
    <>
      <aside
        aria-live="polite"
        className="fixed bottom-4 right-4 z-[80] w-[calc(100vw-2rem)] max-w-sm"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setIsPaused(false);
          }
        }}
        onFocus={() => setIsPaused(true)}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        role="status"
      >
        {hiddenCount > 0 ? (
          <p className="mb-2 ml-auto w-fit rounded-full border border-border bg-background/90 px-3 py-1 font-body text-xs font-medium text-muted-foreground shadow-lg backdrop-blur">
            {t("moreQueued", { count: hiddenCount })}
          </p>
        ) : null}

        <ol className="flex flex-col-reverse gap-3">
          <AnimatePresence initial={false}>
            {visibleUnlocks.map((unlock, index) => (
              <UnlockToast
                achievementHref={achievementHref}
                closeLabel={t("close")}
                index={index}
                key={unlock.id}
                label={
                  unlock.type === "stamp"
                    ? t("stampUnlocked")
                    : t("achievementUnlocked")
                }
                locale={locale}
                onDismiss={dismissUnlock}
                onShare={setShareUnlock}
                unlock={unlock}
                viewAchievementsLabel={t("viewAchievements")}
              />
            ))}
          </AnimatePresence>
        </ol>
      </aside>

      <ShareAchievementModal
        isOpen={shareUnlock !== null}
        onClose={() => setShareUnlock(null)}
        unlock={shareUnlock}
        locale={locale as Locale}
        userName={
          user?.displayName || (locale === "vi" ? "Nhà thám hiểm" : "Explorer")
        }
      />
    </>
  );
}
