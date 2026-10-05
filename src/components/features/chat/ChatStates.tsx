"use client";

import { RotateCcwIcon, SparklesIcon, TriangleAlertIcon } from "lucide-react";
import { motion } from "motion/react";
import { useRef } from "react";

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
};

export function HeaderButton({ children, label, onClick }: HeaderButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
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
    <div className="relative mt-0.5 size-7 shrink-0 overflow-hidden rounded-full bg-primary/15 ring-1 ring-primary/25">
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
          className="absolute inset-2 rounded-full bg-primary/20 blur-2xl"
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
      <p className="max-w-[18rem] font-heading text-xl leading-snug">{title}</p>
      <div className="w-full space-y-2">
        <p className="flex items-center justify-center gap-1.5 text-xs font-medium tracking-wide text-muted-foreground uppercase">
          <SparklesIcon className="size-3.5" />
          {hint}
        </p>
        {suggestions.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            disabled={disabled}
            onClick={() => onPick(suggestion)}
            className="w-full rounded-2xl border border-border/70 bg-card/60 px-4 py-2.5 text-left text-sm transition-colors hover:border-primary/50 hover:bg-primary/10 disabled:opacity-50"
          >
            {suggestion}
          </button>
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
      className="flex items-start gap-2.5 rounded-2xl border border-destructive/40 bg-destructive/10 px-3.5 py-3 text-sm"
    >
      <TriangleAlertIcon className="mt-0.5 size-4 shrink-0 text-destructive" />
      <div className="flex-1 space-y-2">
        <p>{message}</p>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium transition-colors hover:bg-muted"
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
      className="flex w-fit items-center gap-1.5 rounded-2xl rounded-tl-md border border-border/60 bg-card px-4 py-3.5"
      aria-label={label}
      role="status"
    >
      {[0, 1, 2].map((index) => (
        <motion.span
          key={index}
          className="size-1.5 rounded-full bg-primary"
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

export const MASCOT_MOOD_POSE: Record<
  ChatMascotMood,
  { direction?: MascotDirection; reaction?: MascotReaction }
> = {
  idle: {},
  thinking: { direction: "up-right" },
  confused: { reaction: "dizzy" },
};
