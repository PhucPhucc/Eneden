"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import {
  ArrowUpIcon,
  RotateCcwIcon,
  SparklesIcon,
  SquareIcon,
  TriangleAlertIcon,
  XIcon,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import { type ChatMarkdownInline, parseChatMarkdown } from "./chat-markdown";
import {
  type ChatMascotMood,
  extractMessageText,
  getChatMascotMood,
  getNextVisibleTextLength,
  getVisibleTextLength,
  shouldShowAssistantLoading,
  sliceTextByVisibleLength,
} from "./chat-ui-state";
import { ChatLauncher } from "./ChatLauncher";
import {
  ChatMascot,
  type ChatMascotHandle,
  type MascotDirection,
  type MascotReaction,
} from "./ChatMascot";

const TYPEWRITER_INTERVAL_MS = 8;
const TYPEWRITER_VISIBLE_STEP = 6;
const SUGGESTION_KEYS = ["crane", "endangered", "conserve"] as const;

const MASCOT_MOOD_POSE: Record<
  ChatMascotMood,
  { direction?: MascotDirection; reaction?: MascotReaction }
> = {
  idle: {},
  thinking: { direction: "up-right" },
  confused: { reaction: "dizzy" },
};

interface AiChatbotProps {
  initialOpen?: boolean;
}

export function AiChatbot({ initialOpen = false }: AiChatbotProps) {
  const t = useTranslations("chatbot");
  const [open, setOpen] = useState(initialOpen);
  const [input, setInput] = useState("");
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const {
    messages,
    sendMessage,
    status,
    stop,
    error,
    regenerate,
    clearError,
    setMessages,
  } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  });

  const latestAssistantMessageId = getLatestAssistantMessageId(messages);
  const showAssistantLoading = shouldShowAssistantLoading(status, messages);
  const isBusy = status === "submitted" || status === "streaming";
  const canSend = status === "ready" && input.trim().length > 0;
  const mascotMood = getChatMascotMood(status);

  const scrollToLatestMessage = useCallback(() => {
    window.requestAnimationFrame(() => {
      const container = messagesContainerRef.current;
      if (!container) return;

      container.scrollTop = container.scrollHeight;
    });
  }, []);

  useEffect(() => {
    if (open) {
      scrollToLatestMessage();
    }
  }, [error, messages, open, scrollToLatestMessage, showAssistantLoading]);

  useEffect(() => {
    if (!open) return;

    inputRef.current?.focus({ preventScroll: true });
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  const submitText = (value: string) => {
    const text = value.trim();
    if (!text || status !== "ready") return;
    sendMessage({ text });
    setInput("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitText(input);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submitText(input);
    }
  };

  const handleReset = () => {
    stop();
    clearError();
    setMessages([]);
    setInput("");
    inputRef.current?.focus();
  };

  const handleRetry = () => {
    clearError();
    void regenerate();
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={t("title")}
            data-lenis-prevent
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            className={cn(
              "fixed inset-x-2 bottom-2 z-50 flex h-[min(680px,calc(100dvh-1rem))] origin-bottom-right flex-col overflow-hidden rounded-3xl",
              "border border-border/70 bg-background/90 text-foreground shadow-[0_24px_80px_-12px_rgb(0_0_0/0.55)] backdrop-blur-2xl",
              "sm:inset-x-auto sm:right-5 sm:bottom-30 sm:h-[min(620px,calc(100dvh-9rem))] sm:w-[400px]",
            )}
          >
            <header className="flex items-center gap-3 border-b border-border/60 bg-linear-to-br from-primary/25 via-primary/5 to-transparent px-4 py-3">
              <div className="relative size-11 shrink-0 rounded-full bg-primary/15 ring-1 ring-primary/30">
                <ChatMascot
                  {...MASCOT_MOOD_POSE[mascotMood]}
                  className="size-full"
                />
                <span
                  aria-hidden="true"
                  className="absolute right-0 bottom-0 size-3 rounded-full border-2 border-background bg-emerald-400"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-heading text-lg leading-tight font-semibold">
                  {t("title")}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {isBusy ? t("typing") : t("status")}
                </p>
              </div>
              {messages.length > 0 && (
                <HeaderButton label={t("reset")} onClick={handleReset}>
                  <RotateCcwIcon className="size-4" />
                </HeaderButton>
              )}
              <HeaderButton label={t("close")} onClick={() => setOpen(false)}>
                <XIcon className="size-4" />
              </HeaderButton>
            </header>

            <div
              ref={messagesContainerRef}
              aria-live="polite"
              className="flex-1 overflow-y-auto overscroll-contain px-4 py-5"
            >
              {messages.length === 0 ? (
                <EmptyState
                  boopLabel={t("boopMascot")}
                  title={t("welcome")}
                  hint={t("suggestionsTitle")}
                  suggestions={SUGGESTION_KEYS.map((key) =>
                    t(`suggestions.${key}`),
                  )}
                  disabled={status !== "ready"}
                  onPick={submitText}
                />
              ) : (
                <div className="space-y-4">
                  {messages.map((message) => {
                    const text = extractMessageText(message);
                    const isAssistant = message.role === "assistant";
                    const shouldAnimate =
                      isAssistant && message.id === latestAssistantMessageId;

                    if (isAssistant && !text.trim()) return null;

                    return (
                      <motion.div
                        key={message.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                        className={cn(
                          "flex gap-2.5",
                          isAssistant ? "justify-start" : "justify-end",
                        )}
                      >
                        {isAssistant && <AssistantAvatar />}
                        <div
                          className={cn(
                            "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                            isAssistant
                              ? "rounded-tl-md border border-border/60 bg-card text-card-foreground"
                              : "rounded-br-md bg-primary whitespace-pre-wrap text-primary-foreground shadow-sm",
                          )}
                        >
                          <TypewriterText
                            animate={shouldAnimate}
                            onTextReveal={scrollToLatestMessage}
                            renderMarkdown={isAssistant}
                            text={text}
                            textKey={message.id}
                          />
                        </div>
                      </motion.div>
                    );
                  })}
                  {showAssistantLoading && (
                    <div className="flex gap-2.5">
                      <AssistantAvatar thinking />
                      <AssistantLoadingBubble label={t("typing")} />
                    </div>
                  )}
                  {error && (
                    <ErrorNotice
                      message={t("error")}
                      retryLabel={t("retry")}
                      onRetry={handleRetry}
                    />
                  )}
                </div>
              )}
            </div>

            <form
              onSubmit={handleSubmit}
              className="border-t border-border/60 bg-background/60 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
            >
              <div className="flex items-end gap-2 rounded-2xl border border-border bg-card px-3 py-2 transition-colors focus-within:border-primary/60 focus-within:ring-4 focus-within:ring-primary/15">
                <textarea
                  ref={inputRef}
                  rows={1}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleInputKeyDown}
                  placeholder={t("placeholder")}
                  aria-label={t("placeholder")}
                  className="field-sizing-content max-h-32 min-h-9 flex-1 resize-none bg-transparent py-1.5 text-base outline-none placeholder:text-muted-foreground sm:text-sm"
                />
                {isBusy ? (
                  <button
                    type="button"
                    onClick={() => stop()}
                    className="mb-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-foreground text-background transition-transform active:scale-90"
                    aria-label={t("stop")}
                  >
                    <SquareIcon className="size-3 fill-current" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!canSend}
                    className="mb-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-all active:scale-90 disabled:bg-muted disabled:text-muted-foreground"
                    aria-label={t("send")}
                  >
                    <ArrowUpIcon className="size-4" />
                  </button>
                )}
              </div>
              <p className="mt-2 text-center text-[11px] text-muted-foreground">
                {t("disclaimer")}
              </p>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <ChatLauncher open={open} onClick={() => setOpen((v) => !v)} />
    </>
  );
}

type HeaderButtonProps = {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
};

function HeaderButton({ children, label, onClick }: HeaderButtonProps) {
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

function AssistantAvatar({ thinking = false }: AssistantAvatarProps) {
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

function EmptyState({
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

function ErrorNotice({ message, onRetry, retryLabel }: ErrorNoticeProps) {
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

function getLatestAssistantMessageId(
  messages: readonly { id: string; role: string }[],
): string | null {
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index];
    if (message.role === "assistant") return message.id;
  }

  return null;
}

type TypewriterTextProps = {
  animate: boolean;
  onTextReveal: () => void;
  renderMarkdown: boolean;
  text: string;
  textKey: string;
};

function TypewriterText({
  animate,
  onTextReveal,
  renderMarkdown,
  text,
  textKey,
}: TypewriterTextProps) {
  if (!animate) {
    return renderMarkdown ? <ChatMarkdownText text={text} /> : <>{text}</>;
  }

  return (
    <AnimatedTypewriterText
      key={textKey}
      onTextReveal={onTextReveal}
      renderMarkdown={renderMarkdown}
      text={text}
    />
  );
}

type AnimatedTypewriterTextProps = {
  onTextReveal: () => void;
  renderMarkdown: boolean;
  text: string;
};

function AnimatedTypewriterText({
  onTextReveal,
  renderMarkdown,
  text,
}: AnimatedTypewriterTextProps) {
  const [visibleLength, setVisibleLength] = useState(0);
  const targetLength = getVisibleTextLength(text);

  useEffect(() => {
    if (visibleLength >= targetLength) return;

    const timer = window.setTimeout(() => {
      setVisibleLength((currentLength) =>
        getNextVisibleTextLength(currentLength, text, TYPEWRITER_VISIBLE_STEP),
      );
    }, TYPEWRITER_INTERVAL_MS);

    return () => window.clearTimeout(timer);
  }, [targetLength, text, visibleLength]);

  useEffect(() => {
    onTextReveal();
  }, [onTextReveal, visibleLength]);

  const renderedText = sliceTextByVisibleLength(text, visibleLength);
  const isTyping = visibleLength < targetLength;

  return (
    <>
      {renderMarkdown ? <ChatMarkdownText text={renderedText} /> : renderedText}
      {isTyping && (
        <span
          aria-hidden="true"
          className="ml-0.5 inline-block h-3 w-1 animate-pulse rounded-full bg-current align-[-1px] opacity-60"
        />
      )}
    </>
  );
}

type ChatMarkdownTextProps = {
  text: string;
};

function ChatMarkdownText({ text }: ChatMarkdownTextProps) {
  const blocks = parseChatMarkdown(text);

  return (
    <div className="space-y-2 leading-relaxed">
      {blocks.map((block, index) => {
        if (block.type === "paragraph") {
          return (
            <p key={index} className="whitespace-pre-wrap">
              {renderInlineMarkdown(block.children)}
            </p>
          );
        }

        if (block.type === "ordered-list") {
          return (
            <ol
              key={index}
              start={block.start}
              className="list-decimal space-y-1 pl-5 marker:text-primary"
            >
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>{renderInlineMarkdown(item)}</li>
              ))}
            </ol>
          );
        }

        return (
          <ul
            key={index}
            className="list-disc space-y-1 pl-5 marker:text-primary"
          >
            {block.items.map((item, itemIndex) => (
              <li key={itemIndex}>{renderInlineMarkdown(item)}</li>
            ))}
          </ul>
        );
      })}
    </div>
  );
}

function renderInlineMarkdown(parts: readonly ChatMarkdownInline[]) {
  return parts.map((part, index) => {
    if (part.type === "strong") {
      return (
        <strong key={index} className="font-semibold text-foreground">
          {part.text}
        </strong>
      );
    }

    return part.text;
  });
}

type AssistantLoadingBubbleProps = {
  label: string;
};

function AssistantLoadingBubble({ label }: AssistantLoadingBubbleProps) {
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
