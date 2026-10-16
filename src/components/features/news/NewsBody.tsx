import { Fragment, type ReactNode } from "react";

import {
  journalHeading,
  polaroid,
  POLAROID_WINDOW,
  STICKY_NOTE,
} from "@/components/ui/journal";
import { cloudinaryImageUrl } from "@/lib/cloudinary";
import {
  isNewsImage,
  isSafeNewsLink,
  parseNewsContent,
} from "@/lib/news-content";
import { cn } from "@/lib/utils";
import type { NewsNode } from "@/types/news";

function renderNode(node: NewsNode, key: number): ReactNode {
  const children = node.content?.map(renderNode);
  switch (node.type) {
    case "doc":
      return <Fragment key={key}>{children}</Fragment>;
    case "text": {
      let text: ReactNode = node.text;
      for (const mark of node.marks ?? []) {
        if (mark.type === "bold") text = <strong>{text}</strong>;
        if (mark.type === "italic") text = <em>{text}</em>;
        if (mark.type === "strike") text = <s>{text}</s>;
        if (mark.type === "underline") text = <u>{text}</u>;
        if (mark.type === "link" && isSafeNewsLink(mark.attrs?.href))
          text = (
            <a
              href={mark.attrs.href}
              rel="noopener noreferrer"
              className="text-primary underline underline-offset-4"
            >
              {text}
            </a>
          );
      }
      return <Fragment key={key}>{text}</Fragment>;
    }
    case "paragraph":
      return (
        <p key={key} className="my-5 leading-8">
          {children}
        </p>
      );
    case "heading":
      return node.attrs?.level === 2 ? (
        <h2
          key={key}
          className={cn(journalHeading({ size: "section" }), "mt-10 mb-4")}
        >
          {children}
        </h2>
      ) : (
        <h3
          key={key}
          className={cn(journalHeading({ size: "card" }), "mt-8 mb-3")}
        >
          {children}
        </h3>
      );
    case "bulletList":
      return (
        <ul key={key} className="my-5 list-disc space-y-2 pl-6">
          {children}
        </ul>
      );
    case "orderedList":
      return (
        <ol
          key={key}
          start={typeof node.attrs?.start === "number" ? node.attrs.start : 1}
          className="my-5 list-decimal space-y-2 pl-6"
        >
          {children}
        </ol>
      );
    case "listItem":
      return <li key={key}>{children}</li>;
    case "blockquote":
      return (
        <blockquote
          key={key}
          className={cn(
            STICKY_NOTE,
            "my-8 -rotate-1 font-display text-xl leading-relaxed italic",
          )}
        >
          {children}
        </blockquote>
      );
    case "hardBreak":
      return <br key={key} />;
    case "image":
      return isNewsImage(node.attrs?.src) ? (
        <figure key={key} className={cn(polaroid({ size: "sm" }), "my-8")}>
          <span className={POLAROID_WINDOW}>
            <img
              src={cloudinaryImageUrl(node.attrs.src, 1200)}
              alt={typeof node.attrs.alt === "string" ? node.attrs.alt : ""}
              loading="lazy"
              className="h-auto w-full"
            />
          </span>
        </figure>
      ) : null;
    default:
      return null;
  }
}

export function NewsBody({ content }: { content: string }) {
  const doc = parseNewsContent(content);
  return (
    <div className="text-lg break-words text-ink/90">
      {doc ? renderNode(doc, 0) : null}
    </div>
  );
}
