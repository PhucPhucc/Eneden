"use client";

import { ArrowRightIcon, Share2Icon, StampIcon, XIcon } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import {
  Eyebrow,
  paperCard,
  rubberStamp,
  StickerIconButton,
  Tape,
} from "@/components/ui/journal";
import { getAchievementDefinition } from "@/data/gamification";
import {
  getUnlockFeedbackHref,
  getUnlockFeedbackMessage,
  getUnlockFeedbackStack,
  shouldPauseUnlockFeedback,
  shouldUseMajorUnlockOverlay,
} from "@/lib/unlock-feedback";
import { cn } from "@/lib/utils";
import { useUserStore } from "@/store/userStore";
import type {
  AchievementDefinition,
  UnlockNotification,
} from "@/types/gamification";

import { AchievementShareDialog } from "../passport/AchievementShareDialog";

const AUTO_DISMISS_MS = 8000;

const backgroundLayerClasses = [
  "z-20 -translate-y-2 scale-[0.97]",
  "z-10 -translate-y-4 scale-[0.94]",
] as const;

interface UnlockToastProps {
  locale: string;
  onDismiss: (id: string) => void;
  onShare: (definition: AchievementDefinition) => void;
  unlock: UnlockNotification;
}

function UnlockToast({ locale, onDismiss, onShare, unlock }: UnlockToastProps) {
  const t = useTranslations("gamification");
  const message = getUnlockFeedbackMessage(unlock, locale);
  const copy = {
    title: t(message.titleKey, {
      name: message.name ?? t("stamps.fallbackName"),
    }),
    description: t(message.descriptionKey),
  };
  const href = getUnlockFeedbackHref(unlock, locale);
  const definition =
    unlock.type === "achievement"
      ? getAchievementDefinition(unlock.achievementId)
      : undefined;
  const label =
    unlock.type === "stamp"
      ? t("feedback.stampUnlocked")
      : t("feedback.achievementUnlocked");
  const isAchievement = unlock.type === "achievement";
  const isFeatured = shouldUseMajorUnlockOverlay(unlock);

  const content = (
    <div className="flex gap-3 pr-20">
      {definition ? (
        <span
          aria-hidden="true"
          className="mt-0.5 flex size-11 shrink-0 -rotate-6 items-center justify-center rounded-2xl border-2 border-ink bg-accent text-xl"
        >
          {definition.emoji}
        </span>
      ) : (
        <span
          aria-hidden="true"
          className={cn(rubberStamp({ size: "sm" }), "size-11 -rotate-12")}
        >
          <StampIcon className="size-5" />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <Eyebrow tone={isAchievement ? "primary" : "stamp"} className="text-xs">
          {label}
        </Eyebrow>
        <p className="mt-0.5 font-display text-lg leading-snug font-bold text-ink">
          {copy.title}
        </p>
        <div className="mt-2 max-h-96 overflow-hidden opacity-100 transition-all duration-300 ease-out sm:mt-0 sm:max-h-0 sm:group-focus-within/card:mt-2 sm:group-focus-within/card:max-h-96 sm:group-focus-within/card:opacity-100 sm:group-hover/card:mt-2 sm:group-hover/card:max-h-96 sm:group-hover/card:opacity-100">
          <p className="text-sm leading-relaxed text-ink/70">
            {copy.description}
          </p>
          <span className="font-cute mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-primary">
            {isAchievement
              ? t("feedback.viewAchievements")
              : t("feedback.viewPassport")}
            <ArrowRightIcon className="size-3.5" aria-hidden="true" />
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <motion.li
      layout
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className={cn(
        paperCard({ radius: "2xl", shadow: isFeatured ? "lg" : "md" }),
        "group/card z-30 transition-transform duration-300",
        // Rare and epic achievements arrive on sticky-note yellow.
        isFeatured && "bg-tape",
      )}
      initial={{ opacity: 0, y: 14, scale: 0.96 }}
      transition={{ duration: 0.24, ease: "easeOut" }}
    >
      <Tape size="sm" className="-top-2.5 left-8 -rotate-6" />
      <Link
        className="block rounded-2xl p-4 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
        href={href}
        onClick={() => onDismiss(unlock.id)}
      >
        {content}
      </Link>

      <div className="absolute top-3 right-3 z-10 flex gap-1.5">
        {definition ? (
          <StickerIconButton
            aria-label={t("feedback.share")}
            size="sm"
            className="size-8"
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              onShare(definition);
            }}
            type="button"
          >
            <Share2Icon className="size-4" aria-hidden="true" />
          </StickerIconButton>
        ) : null}
        <StickerIconButton
          aria-label={t("feedback.close")}
          size="sm"
          raised={false}
          className="size-8"
          onClick={() => onDismiss(unlock.id)}
          type="button"
        >
          <XIcon className="size-4" aria-hidden="true" />
        </StickerIconButton>
      </div>
    </motion.li>
  );
}

/**
 * Where the toasts sit: bottom right on pages, top centre in full-screen
 * games, whose touch controls fill the bottom corners.
 */
export type UnlockPlacement = "bottom" | "top";

interface UnlockFeedbackPanelProps {
  placement: UnlockPlacement;
  activeUnlock: UnlockNotification;
  backgroundUnlocks: UnlockNotification[];
  onShare: (definition: AchievementDefinition) => void;
}

function UnlockFeedbackPanel({
  placement,
  activeUnlock,
  backgroundUnlocks,
  onShare,
}: UnlockFeedbackPanelProps) {
  const locale = useLocale();
  const dismissUnlock = useUserStore((state) => state.dismissUnlock);
  const activeUnlockId = activeUnlock.id;
  const [isHovered, setIsHovered] = useState(false);
  const [focusedUnlockId, setFocusedUnlockId] = useState<string | null>(null);
  const isPaused = shouldPauseUnlockFeedback({
    activeUnlockId,
    focusedUnlockId,
    isHovered,
  });

  useEffect(() => {
    if (!activeUnlockId || isPaused) return;
    const timer = window.setTimeout(
      () => dismissUnlock(activeUnlockId),
      AUTO_DISMISS_MS,
    );

    return () => window.clearTimeout(timer);
  }, [activeUnlockId, dismissUnlock, isPaused]);

  return (
    <aside
      aria-live="polite"
      className={cn(
        "fixed z-[80] w-[calc(100vw-2rem)] max-w-sm",
        placement === "top" ? "inset-x-0 top-14 mx-auto" : "right-4 bottom-4",
      )}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocusedUnlockId(null);
        }
      }}
      onFocus={() => setFocusedUnlockId(activeUnlockId)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      role="status"
    >
      <div className="relative pt-4">
        <ol
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 top-4"
        >
          {backgroundUnlocks.map((unlock, index) => {
            const layerClass = backgroundLayerClasses[index];
            // Queued notes peek out underneath like a stack of paper.
            const layerTone = shouldUseMajorUnlockOverlay(unlock)
              ? "bg-tape"
              : "bg-paper-card";

            return (
              <li
                className={cn(
                  "absolute inset-0 rounded-2xl border-2 border-ink",
                  layerTone,
                  layerClass,
                )}
                key={unlock.id}
              />
            );
          })}
        </ol>

        <ol className="relative z-30">
          <UnlockToast
            key={activeUnlock.id}
            locale={locale}
            onDismiss={dismissUnlock}
            onShare={onShare}
            unlock={activeUnlock}
          />
        </ol>
      </div>
    </aside>
  );
}

export function UnlockFeedback({
  placement = "bottom",
}: {
  placement?: UnlockPlacement;
}) {
  const queue = useUserStore((state) => state.unlockQueue);
  // Lives above the panel so sharing outlasts the toast that opened it.
  const [shareDefinition, setShareDefinition] =
    useState<AchievementDefinition | null>(null);
  const unlockStack = getUnlockFeedbackStack(queue);
  const activeUnlock = unlockStack[0];
  const backgroundUnlocks = unlockStack.slice(1);

  return (
    <>
      {activeUnlock ? (
        <UnlockFeedbackPanel
          placement={placement}
          activeUnlock={activeUnlock}
          backgroundUnlocks={backgroundUnlocks}
          onShare={setShareDefinition}
        />
      ) : null}
      {shareDefinition ? (
        <AchievementShareDialog
          definition={shareDefinition}
          onClose={() => setShareDefinition(null)}
        />
      ) : null}
    </>
  );
}
