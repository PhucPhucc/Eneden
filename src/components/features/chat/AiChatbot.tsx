"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import {
  ArrowUpIcon,
  ImagePlusIcon,
  LeafIcon,
  PencilLineIcon,
  RotateCcwIcon,
  SquareIcon,
  XIcon,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";

import Image from "@/components/ui/image";
import {
  DASHED_RULE,
  INK_SHADOW,
  journalHeading,
  polaroid,
  TapeCorners,
} from "@/components/ui/journal";
import { trackFeature } from "@/lib/analytics-client";
import { CHAT_MAX_USER_TEXT_CHARS } from "@/lib/chat-request";
import { localize } from "@/lib/locale-text";
import { useAnimalBySlug, useParkBySlug } from "@/lib/queries";
import { cn } from "@/lib/utils";

import { getChatPageContext } from "./chat-context";
import {
  CHAT_IMAGE_MAX_FILE_BYTES,
  resizeImageFile,
  withoutEarlierFiles,
} from "./chat-image";
import {
  extractImageUrls,
  extractMessageText,
  extractToolCards,
  getChatMascotMood,
  shouldShowAssistantLoading,
} from "./chat-ui-state";
import { ChatLauncher } from "./ChatLauncher";
import { ChatMascot } from "./ChatMascot";
import { TypewriterText } from "./ChatMessageText";
import {
  AssistantAvatar,
  AssistantLoadingBubble,
  EmptyState,
  ErrorNotice,
  HeaderButton,
  MASCOT_MOOD_POSE,
} from "./ChatStates";
import { ChatToolCard } from "./ChatToolCard";

const SUGGESTION_KEYS = ["crane", "endangered", "conserve"] as const;
const ANIMAL_SUGGESTION_KEYS = ["habitat", "threats", "help"] as const;
const PARK_SUGGESTION_KEYS = ["species", "visit"] as const;

const SEND_BUTTON = cn(
  "mb-0.5 flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-ink transition-transform hover:-translate-y-0.5 active:translate-y-0 active:scale-90 active:shadow-none",
  INK_SHADOW.xs,
);

const chatTransport = new DefaultChatTransport({
  api: "/api/chat",
  prepareSendMessagesRequest: ({ id, messages, body }) => ({
    body: { ...body, id, messages: withoutEarlierFiles(messages) },
  }),
});

interface AiChatbotProps {
  initialOpen?: boolean;
}

export function AiChatbot({ initialOpen = false }: AiChatbotProps) {
  const t = useTranslations("chatbot");
  const locale = useLocale();
  const pathname = usePathname();
  const pageContext = getChatPageContext(pathname);
  const [open, setOpen] = useState(initialOpen);
  const [input, setInput] = useState("");
  const [pendingImage, setPendingImage] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const {
    messages,
    sendMessage,
    status,
    stop,
    error,
    regenerate,
    clearError,
    setMessages,
  } = useChat({ transport: chatTransport });
  // Sent with every request so the answer follows the page the visitor is on.
  const requestOptions = { body: { locale, context: pageContext } };

  const animalQuery = useAnimalBySlug(
    pageContext?.kind === "animal" ? pageContext.slug : "",
  );
  const parkQuery = useParkBySlug(
    pageContext?.kind === "park" ? pageContext.slug : null,
  );
  const pageEntry =
    pageContext?.kind === "animal" ? animalQuery.data : parkQuery.data;
  const pageName = pageEntry ? localize(pageEntry, "name", locale) : "";
  const suggestions = !pageName
    ? SUGGESTION_KEYS.map((key) => t(`suggestions.${key}`))
    : pageContext?.kind === "animal"
      ? ANIMAL_SUGGESTION_KEYS.map((key) =>
          t(`suggestionsAnimal.${key}`, { name: pageName }),
        )
      : PARK_SUGGESTION_KEYS.map((key) =>
          t(`suggestionsPark.${key}`, { name: pageName }),
        );
  const isRateLimited = error?.message.includes("RATE_LIMITED") ?? false;

  const latestAssistantMessageId = getLatestAssistantMessageId(messages);
  const showAssistantLoading = shouldShowAssistantLoading(status, messages);
  const isBusy = status === "submitted" || status === "streaming";
  const canSend =
    status === "ready" && (input.trim().length > 0 || pendingImage !== null);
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
    if ((!text && !pendingImage) || status !== "ready") return;
    trackFeature("chatbot", "chatMessage", pendingImage ? "image" : null);
    if (pendingImage) {
      void sendMessage(
        {
          text: text || t("identifyPrompt"),
          files: [{ type: "file", mediaType: "image/jpeg", url: pendingImage }],
        },
        requestOptions,
      );
    } else {
      void sendMessage({ text }, requestOptions);
    }
    setInput("");
    setPendingImage(null);
    setImageError(null);
  };

  const handleImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (file.size > CHAT_IMAGE_MAX_FILE_BYTES) {
      setImageError(t("imageTooLarge"));
      return;
    }

    try {
      setPendingImage(await resizeImageFile(file));
      setImageError(null);
      inputRef.current?.focus();
    } catch {
      setImageError(t("imageUnreadable"));
    }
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
    setPendingImage(null);
    setImageError(null);
    inputRef.current?.focus();
  };

  const handleRetry = () => {
    clearError();
    void regenerate(requestOptions);
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            key="chat-overlay"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 bg-ink/35 backdrop-blur-[2px]"
          />
        )}
        {open && (
          <motion.div
            key="chat-panel"
            role="dialog"
            aria-modal="true"
            aria-label={t("title")}
            data-lenis-prevent
            initial={{ opacity: 0, y: 32, scale: 0.9, rotate: 2 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, y: 24, scale: 0.92, rotate: 2 }}
            transition={{ type: "spring", stiffness: 360, damping: 26 }}
            className={cn(
              "light fixed inset-x-2 bottom-2 z-50 flex h-[min(680px,calc(100dvh-1rem))] origin-bottom-right flex-col rounded-3xl",
              "border-2 border-ink bg-paper bg-(image:--gradient-kraft) bg-size-[18px_18px] text-ink",
              INK_SHADOW.lg,
              "sm:inset-x-auto sm:right-5 sm:bottom-30 sm:h-[min(620px,calc(100dvh-9rem))] sm:w-[400px]",
            )}
          >
            <TapeCorners size="sm" />
            <header
              className={cn(
                "relative flex items-center gap-3 rounded-t-[1.4rem] border-b-2 bg-paper-card px-4 pt-4 pb-3",
                DASHED_RULE,
              )}
            >
              <div
                className={cn(
                  "relative size-12 shrink-0 -rotate-6 rounded-full border-2 border-ink bg-accent",
                  INK_SHADOW.xs,
                )}
              >
                <ChatMascot
                  {...MASCOT_MOOD_POSE[mascotMood]}
                  className="size-full"
                />
                <span
                  aria-hidden="true"
                  className="absolute -right-0.5 -bottom-0.5 size-3.5 rounded-full border-2 border-ink bg-primary"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p
                  className={cn(
                    journalHeading({ size: "small" }),
                    "truncate leading-tight",
                  )}
                >
                  {t("title")}
                </p>
                <p className="flex items-center gap-1.5 truncate font-cute text-sm text-ink/70">
                  {isBusy ? (
                    <PencilLineIcon
                      aria-hidden="true"
                      className="size-3.5 animate-wiggle text-primary motion-reduce:animate-none"
                    />
                  ) : (
                    <LeafIcon
                      aria-hidden="true"
                      className="size-3.5 text-primary"
                    />
                  )}
                  {isBusy ? t("typing") : t("status")}
                </p>
              </div>
              {messages.length > 0 && (
                <HeaderButton label={t("reset")} onClick={handleReset}>
                  <RotateCcwIcon className="size-4" />
                </HeaderButton>
              )}
              <HeaderButton
                label={t("close")}
                onClick={() => setOpen(false)}
                spin
              >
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
                  title={
                    pageName
                      ? t("welcomeContext", { name: pageName })
                      : t("welcome")
                  }
                  hint={t("suggestionsTitle")}
                  suggestions={suggestions}
                  disabled={status !== "ready"}
                  onPick={submitText}
                />
              ) : (
                <div className="space-y-4">
                  {messages.map((message) => {
                    const text = extractMessageText(message);
                    const cards = extractToolCards(message);
                    const images = extractImageUrls(message);
                    const isAssistant = message.role === "assistant";
                    const shouldAnimate =
                      isAssistant && message.id === latestAssistantMessageId;

                    if (
                      !text.trim() &&
                      cards.length === 0 &&
                      images.length === 0
                    ) {
                      return null;
                    }

                    return (
                      <motion.div
                        key={message.id}
                        initial={{ opacity: 0, y: 10, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 28,
                        }}
                        className={cn(
                          "flex gap-2.5",
                          isAssistant ? "justify-start" : "justify-end",
                        )}
                      >
                        {isAssistant && <AssistantAvatar />}
                        <div
                          className={cn(
                            "flex max-w-[85%] min-w-0 flex-col gap-2",
                            isAssistant ? "items-start" : "items-end",
                          )}
                        >
                          {images.map((url) => (
                            <div
                              key={url}
                              className={cn(
                                polaroid({ size: "sm" }),
                                "rotate-2",
                              )}
                            >
                              <Image
                                src={url}
                                alt={t("sentImage")}
                                width={160}
                                height={160}
                                unoptimized
                                className="size-36 object-cover"
                              />
                            </div>
                          ))}
                          {text.trim() && (
                            <div
                              className={cn(
                                "rounded-2xl border-2 border-ink px-3.5 py-2.5 text-sm leading-relaxed",
                                INK_SHADOW.xs,
                                isAssistant
                                  ? "rounded-tl-md bg-paper-card text-ink"
                                  : "rounded-br-md bg-primary whitespace-pre-wrap text-primary-foreground",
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
                          )}
                          {cards.length > 0 && (
                            <div className="flex w-64 max-w-full flex-col gap-2">
                              {cards.map((card) => (
                                <ChatToolCard key={card.id} card={card} />
                              ))}
                            </div>
                          )}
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
                      message={isRateLimited ? t("rateLimited") : t("error")}
                      retryLabel={t("retry")}
                      onRetry={handleRetry}
                    />
                  )}
                </div>
              )}
            </div>

            <form
              onSubmit={handleSubmit}
              className={cn(
                "rounded-b-[1.4rem] border-t-2 bg-paper-card px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]",
                DASHED_RULE,
              )}
            >
              {pendingImage && (
                <div className="mb-3 flex items-center gap-3">
                  <div className="relative -rotate-3">
                    <Image
                      src={pendingImage}
                      alt={t("pendingImage")}
                      width={56}
                      height={56}
                      unoptimized
                      className="size-14 rounded-xl border-2 border-ink object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setPendingImage(null)}
                      aria-label={t("removeImage")}
                      className="absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full border-2 border-ink bg-stamp text-paper-card transition-transform hover:rotate-90"
                    >
                      <XIcon className="size-3" />
                    </button>
                  </div>
                  <p className="font-cute text-sm text-ink/70">
                    {t("imageDisclaimer")}
                  </p>
                </div>
              )}
              {imageError && (
                <p
                  role="alert"
                  className="mb-2 font-cute text-sm text-(--badge-cr-text)"
                >
                  {imageError}
                </p>
              )}
              <div className="flex items-end gap-2 rounded-2xl border-2 border-ink bg-paper px-2 py-1.5 transition-shadow focus-within:ring-4 focus-within:ring-primary/25">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => void handleImagePick(e)}
                />
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => fileInputRef.current?.click()}
                  aria-label={t("attachImage")}
                  title={t("attachImage")}
                  className="mb-0.5 flex size-9 shrink-0 items-center justify-center rounded-full text-ink/70 transition-all hover:-rotate-12 hover:bg-accent hover:text-ink disabled:opacity-50"
                >
                  <ImagePlusIcon className="size-4" />
                </button>
                <textarea
                  ref={inputRef}
                  rows={1}
                  maxLength={CHAT_MAX_USER_TEXT_CHARS}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleInputKeyDown}
                  placeholder={t("placeholder")}
                  aria-label={t("placeholder")}
                  className="field-sizing-content max-h-32 min-h-9 flex-1 resize-none bg-transparent py-1.5 text-base text-ink outline-none placeholder:text-ink/60 sm:text-sm"
                />
                {isBusy ? (
                  <button
                    type="button"
                    onClick={() => stop()}
                    className={cn(SEND_BUTTON, "bg-stamp text-paper-card")}
                    aria-label={t("stop")}
                  >
                    <SquareIcon className="size-3 fill-current" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!canSend}
                    className={cn(
                      SEND_BUTTON,
                      "bg-primary text-primary-foreground disabled:border-paper-edge disabled:bg-paper-card disabled:text-ink/50 disabled:shadow-none",
                    )}
                    aria-label={t("send")}
                  >
                    <ArrowUpIcon className="size-4" />
                  </button>
                )}
              </div>
              <p className="mt-2 text-center font-cute text-xs text-ink/70">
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

function getLatestAssistantMessageId(
  messages: readonly { id: string; role: string }[],
): string | null {
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index];
    if (message.role === "assistant") return message.id;
  }

  return null;
}
