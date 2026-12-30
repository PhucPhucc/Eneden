import { Fragment, type ReactNode } from "react";

import {
  Handwritten,
  journalHeading,
  polaroid,
  POLAROID_WINDOW,
  STICKY_NOTE,
  TapeCorners,
  tiltAt,
} from "@/components/ui/journal";
import { cloudinaryImageUrl } from "@/lib/cloudinary";
import {
  isNewsImage,
  isSafeNewsLink,
  parseNewsContent,
} from "@/lib/news-content";
import { cn } from "@/lib/utils";
import type { NewsNode } from "@/types/news";

function isValidImageNode(node: NewsNode): boolean {
  return node.type === "image" && isNewsImage(node.attrs?.src);
}

function renderGallery(
  images: NewsNode[],
  key: number,
  galleryLabel?: string,
): ReactNode {
  return (
    <section key={key} className="my-10">
      {galleryLabel && (
        <Handwritten size="md" tone="primary" className="mb-4">
          {galleryLabel}
        </Handwritten>
      )}
      <div
        className={cn(
          "grid gap-6",
          images.length >= 6
            ? "sm:grid-cols-2 md:grid-cols-3"
            : "sm:grid-cols-2",
        )}
      >
        {images.map((img, index) => (
          <figure
            key={index}
            className={cn(
              polaroid({ size: "sm" }),
              "relative m-0 transition-transform hover:rotate-0",
              tiltAt(index),
            )}
          >
            {index % 3 === 0 ? <TapeCorners size="sm" /> : null}
            <span className={cn(POLAROID_WINDOW, "aspect-[4/3]")}>
              <img
                src={cloudinaryImageUrl(String(img.attrs?.src), 900)}
                alt={typeof img.attrs?.alt === "string" ? img.attrs.alt : ""}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </span>
          </figure>
        ))}
      </div>
    </section>
  );
}

function renderBlockChildren(
  nodes: NewsNode[],
  galleryLabel?: string,
): ReactNode[] {
  const out: ReactNode[] = [];
  let i = 0;
  let usedGalleryLabel = false;
  while (i < nodes.length) {
    if (isValidImageNode(nodes[i])) {
      let j = i + 1;
      while (j < nodes.length && isValidImageNode(nodes[j])) j += 1;
      if (j - i >= 2) {
        out.push(
          renderGallery(
            nodes.slice(i, j),
            i,
            !usedGalleryLabel ? galleryLabel : undefined,
          ),
        );
        usedGalleryLabel = true;
        i = j;
        continue;
      }
    }
    out.push(renderNode(nodes[i], i, galleryLabel));
    i += 1;
  }
  return out;
}

function paragraphText(node: NewsNode): string {
  return (node.content ?? [])
    .map((child) => (child.text ?? "") + paragraphText(child))
    .join("")
    .trim();
}

function isSourceLine(text: string): boolean {
  return /^(nguồn|source)\s*:/i.test(text);
}

function isCreditLine(text: string): boolean {
  return /^(bài gốc|ảnh|photo|original)\s*:/i.test(text);
}

function renderTextWithSourceBreak(text: string, keyPrefix: string): ReactNode {
  const match = /\s+(?=(?:Nguồn|Source)\s*:)/i.exec(text);
  if (!match || match.index === undefined) return text;
  const before = text.slice(0, match.index);
  const after = text.slice(match.index).trimStart();
  return (
    <Fragment key={keyPrefix}>
      {before}
      <br />
      <span className="mt-4 inline-block text-sm text-ink/75">{after}</span>
    </Fragment>
  );
}

function renderNode(
  node: NewsNode,
  key: number,
  galleryLabel?: string,
): ReactNode {
  const children = node.content
    ? renderBlockChildren(node.content, galleryLabel)
    : undefined;
  switch (node.type) {
    case "doc":
      return <Fragment key={key}>{children}</Fragment>;
    case "text": {
      let text: ReactNode = renderTextWithSourceBreak(
        node.text ?? "",
        `t-${key}`,
      );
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
    case "paragraph": {
      const text = paragraphText(node);
      if (isSourceLine(text)) {
        return (
          <p
            key={key}
            className="mt-8 mb-2 border-t border-ink/15 pt-5 text-sm leading-7 text-ink/75"
          >
            {children}
          </p>
        );
      }
      if (isCreditLine(text)) {
        return (
          <p key={key} className="my-1 text-sm leading-7 text-ink/75">
            {children}
          </p>
        );
      }
      return (
        <p key={key} className="my-5 leading-8">
          {children}
        </p>
      );
    }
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

export function NewsBody({
  content,
  galleryLabel,
}: {
  content: string;
  galleryLabel?: string;
}) {
  const doc = parseNewsContent(content);
  return (
    <div className="text-lg break-words text-ink/90">
      {doc ? renderNode(doc, 0, galleryLabel) : null}
    </div>
  );
}
