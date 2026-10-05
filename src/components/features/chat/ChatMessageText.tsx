"use client";

import { useEffect, useState } from "react";

import { type ChatMarkdownInline, parseChatMarkdown } from "./chat-markdown";
import {
  getNextVisibleTextLength,
  getVisibleTextLength,
  sliceTextByVisibleLength,
} from "./chat-ui-state";

const TYPEWRITER_INTERVAL_MS = 8;

const TYPEWRITER_VISIBLE_STEP = 6;

type TypewriterTextProps = {
  animate: boolean;
  onTextReveal: () => void;
  renderMarkdown: boolean;
  text: string;
  textKey: string;
};

export function TypewriterText({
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
