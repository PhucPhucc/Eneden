"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { SendIcon, XIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";

import { type ChatMarkdownInline, parseChatMarkdown } from "./chat-markdown";
import {
  extractMessageText,
  getNextVisibleTextLength,
  getVisibleTextLength,
  shouldShowAssistantLoading,
  sliceTextByVisibleLength,
} from "./chat-ui-state";

const TYPEWRITER_INTERVAL_MS = 8;
const TYPEWRITER_VISIBLE_STEP = 6;

interface AiChatbotProps {
  initialOpen?: boolean;
}

export function AiChatbot({ initialOpen = false }: AiChatbotProps) {
  const t = useTranslations("chatbot");
  const [open, setOpen] = useState(initialOpen);
  const [input, setInput] = useState("");
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  });

  const latestAssistantMessageId = getLatestAssistantMessageId(messages);
  const showAssistantLoading = shouldShowAssistantLoading(status, messages);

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
  }, [messages, open, scrollToLatestMessage, showAssistantLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || status !== "ready") return;
    sendMessage({ text });
    setInput("");
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            className="fixed bottom-20 right-4 z-50 flex h-[min(480px,70vh)] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-border bg-primary px-4 py-3">
              <div className="flex items-center gap-2">
                <Image
                  src="https://res.cloudinary.com/qs1ntmt1/image/upload/v1783958313/mascot_thinking.png"
                  alt="Mascot"
                  width={28}
                  height={28}
                  className="size-7 object-contain"
                />
                <p className="text-sm font-semibold text-primary-foreground">
                  {t("title")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1 text-primary-foreground/80 hover:bg-primary-foreground/10"
                aria-label={t("close")}
              >
                <XIcon className="size-4" />
              </button>
            </div>

            <div
              ref={messagesContainerRef}
              className="flex-1 space-y-3 overflow-y-auto p-4"
            >
              {messages.length === 0 && (
                <p className="text-sm text-muted-foreground">{t("welcome")}</p>
              )}
              {messages.map((message) => {
                const text = extractMessageText(message);
                const isAssistant = message.role === "assistant";
                const shouldAnimate =
                  isAssistant && message.id === latestAssistantMessageId;

                return (
                  <div
                    key={message.id}
                    className={`rounded-xl px-3 py-2 text-sm ${
                      message.role === "user"
                        ? "ml-8 whitespace-pre-wrap bg-primary text-primary-foreground"
                        : "mr-8 bg-muted text-foreground"
                    }`}
                  >
                    <TypewriterText
                      animate={shouldAnimate}
                      onTextReveal={scrollToLatestMessage}
                      renderMarkdown={isAssistant}
                      text={text}
                      textKey={message.id}
                    />
                  </div>
                );
              })}
              {showAssistantLoading && (
                <AssistantLoadingBubble label={t("typing")} />
              )}
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex gap-2 border-t border-border p-3"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t("placeholder")}
                className="flex-1 rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
              />
              <button
                type="submit"
                disabled={status !== "ready" || !input.trim()}
                className="rounded-xl bg-primary p-2.5 text-primary-foreground disabled:opacity-50"
                aria-label={t("send")}
              >
                <SendIcon className="size-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-4 right-4 z-50 flex size-24 items-center justify-center rounded-full transition-transform hover:scale-110 active:scale-95 focus:outline-none"
        aria-label={t("open")}
      >
        <Image
          src="https://res.cloudinary.com/qs1ntmt1/image/upload/v1783958313/mascot_thinking.png"
          alt="AI Mascot"
          fill
          sizes="96px"
          className="size-24 object-contain drop-shadow-xl"
        />
      </button>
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
              className="list-decimal space-y-1 pl-5 marker:text-muted-foreground"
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
            className="list-disc space-y-1 pl-5 marker:text-muted-foreground"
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
      className="mr-8 flex w-fit items-center gap-1.5 rounded-xl bg-muted px-4 py-3"
      aria-label={label}
      role="status"
    >
      {[0, 1, 2].map((index) => (
        <motion.span
          key={index}
          className="size-2 rounded-full bg-muted-foreground/40"
          animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
          transition={{
            duration: 1.2,
            repeat: Infinity,
            delay: index * 0.2,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}
