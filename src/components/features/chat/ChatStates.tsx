"use client";

import { RotateCcwIcon, SparklesIcon, TriangleAlertIcon } from "lucide-react";
import { motion } from "motion/react";
import { useRef } from "react";

import {
  INK_SHADOW,
  stickerButton,
  stickerIconButton,
  tiltAt,
} from "@/components/ui/journal";
import { cn } from "@/lib/utils";

import { type ChatMascotMood } from "./chat-ui-state";
import {
  ChatMascot,
  type ChatMascotHandle,
  type MascotDirection,
  type MascotReaction,
} from "./ChatMascot";

type HeaderButtonProps = {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  /** Close buttons spin on hover instead of lifting. */
  spin?: boolean;
};

export function HeaderButton({
  children,
  label,
  onClick,
  spin = false,
}: HeaderButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={stickerIconButton({ size: "sm", raised: !spin })}
    >
      {children}
    </button>
  );
}

type AssistantAvatarProps = {
  thinking?: boolean;
};

export function AssistantAvatar({ thinking = false }: AssistantAvatarProps) {
  return (
    <div className="relative mt-0.5 size-8 shrink-0 -rotate-6 rounded-full border-2 border-ink bg-accent">
      <ChatMascot
        {...(thinking ? MASCOT_MOOD_POSE.thinking : MASCOT_MOOD_POSE.idle)}
        track={false}
        className="size-full"
      />
    </div>
  );
}

type EmptyStateProps = {
  boopLabel: string;
  disabled: boolean;
  hint: string;
  onPick: (text: string) => void;
  suggestions: readonly string[];
  title: string;
};

export function EmptyState({
  boopLabel,
  disabled,
  hint,
  onPick,
  suggestions,
  title,
}: EmptyStateProps) {
  const mascotRef = useRef<ChatMascotHandle>(null);

  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-5 text-center">
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        className="relative size-24"
      >
        <span
          aria-hidden="true"
          className={cn(
            "absolute inset-1 rounded-full border-2 border-ink bg-accent",
            INK_SHADOW.sm,
          )}
        />
        <button
          type="button"
          onClick={() => mascotRef.current?.boop()}
          aria-label={boopLabel}
          title={boopLabel}
          className="relative block size-full rounded-full outline-none focus-visible:ring-4 focus-visible:ring-primary/40"
        >
          <ChatMascot ref={mascotRef} className="size-full drop-shadow-lg" />
        </button>
      </motion.div>
      <p className="max-w-[18rem] font-display text-2xl leading-snug font-bold text-ink">
        {title}
      </p>
      <div className="w-full space-y-2.5">
        <p className="flex items-center justify-center gap-1.5 font-cute text-sm font-semibold tracking-wide text-stamp uppercase">
          <SparklesIcon aria-hidden="true" className="size-3.5" />
          {hint}
        </p>
        {suggestions.map((suggestion, index) => (
          <motion.button
            key={suggestion}
            type="button"
            disabled={disabled}
            onClick={() => onPick(suggestion)}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 + index * 0.06 }}
            className={cn(
              stickerButton({ shape: "block" }),
              "font-normal hover:bg-accent/40",
              tiltAt(index),
            )}
          >
            {suggestion}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

type ErrorNoticeProps = {
  message: string;
  onRetry: () => void;
  retryLabel: string;
};

export function ErrorNotice({
  message,
  onRetry,
  retryLabel,
}: ErrorNoticeProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex items-start gap-2.5 rounded-2xl border-2 border-(--badge-cr-text) bg-(--badge-cr-bg) px-3.5 py-3 text-sm text-(--badge-cr-text)",
        INK_SHADOW.xs,
      )}
    >
      <TriangleAlertIcon className="mt-0.5 size-4 shrink-0" />
      <div className="flex-1 space-y-2">
        <p>{message}</p>
        <button
          type="button"
          onClick={onRetry}
          className={cn(stickerButton({ size: "sm" }), "text-xs")}
        >
          <RotateCcwIcon className="size-3" />
          {retryLabel}
        </button>
      </div>
    </div>
  );
}

type AssistantLoadingBubbleProps = {
  label: string;
};

export function AssistantLoadingBubble({ label }: AssistantLoadingBubbleProps) {
  return (
    <div
      className={cn(
        "flex w-fit items-center gap-1.5 rounded-2xl rounded-tl-md border-2 border-ink bg-paper-card px-4 py-3.5",
        INK_SHADOW.xs,
      )}
      aria-label={label}
      role="status"
    >
      {[0, 1, 2].map((index) => (
        <motion.span
          key={index}
          className={cn(
            "size-2 rounded-full",
            LOADING_DOT_TONES[index % LOADING_DOT_TONES.length],
          )}
          animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
          transition={{
            duration: 1,
            repeat: Infinity,
            delay: index * 0.15,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

const LOADING_DOT_TONES = ["bg-primary", "bg-accent", "bg-stamp"] as const;

export const MASCOT_MOOD_POSE: Record<
  ChatMascotMood,
  { direction?: MascotDirection; reaction?: MascotReaction }
> = {
  idle: {},
  thinking: { direction: "up-right" },
  confused: { reaction: "dizzy" },
};
