export type ChatMarkdownInline =
  | {
      type: "text";
      text: string;
    }
  | {
      type: "strong";
      text: string;
    };

export type ChatMarkdownBlock =
  | {
      type: "paragraph";
      children: ChatMarkdownInline[];
    }
  | {
      type: "ordered-list";
      start: number;
      items: ChatMarkdownInline[][];
    }
  | {
      type: "unordered-list";
      items: ChatMarkdownInline[][];
    };

export function parseChatMarkdown(text: string): ChatMarkdownBlock[] {
  const blocks: ChatMarkdownBlock[] = [];
  const paragraphLines: string[] = [];

  const flushParagraph = () => {
    if (paragraphLines.length === 0) return;

    blocks.push({
      type: "paragraph",
      children: parseChatMarkdownInline(paragraphLines.join("\n")),
    });
    paragraphLines.length = 0;
  };

  for (const line of text.replaceAll("\r\n", "\n").split("\n")) {
    if (line.trim().length === 0) {
      flushParagraph();
      continue;
    }

    const orderedMatch = line.match(/^\s*(\d+)\.\s+(.+)$/);
    if (orderedMatch) {
      flushParagraph();
      const start = Number(orderedMatch[1]);
      const item = parseChatMarkdownInline(orderedMatch[2].trim());
      const previousBlock = blocks.at(-1);

      if (previousBlock?.type === "ordered-list") {
        previousBlock.items.push(item);
      } else {
        blocks.push({ type: "ordered-list", start, items: [item] });
      }
      continue;
    }

    const unorderedMatch = line.match(/^\s*[*-]\s+(.+)$/);
    if (unorderedMatch) {
      flushParagraph();
      const item = parseChatMarkdownInline(unorderedMatch[1].trim());
      const previousBlock = blocks.at(-1);

      if (previousBlock?.type === "unordered-list") {
        previousBlock.items.push(item);
      } else {
        blocks.push({ type: "unordered-list", items: [item] });
      }
      continue;
    }

    paragraphLines.push(line.trimEnd());
  }

  flushParagraph();

  return blocks;
}

function parseChatMarkdownInline(text: string): ChatMarkdownInline[] {
  const parts: ChatMarkdownInline[] = [];
  let cursor = 0;

  while (cursor < text.length) {
    const openIndex = text.indexOf("**", cursor);
    if (openIndex === -1) {
      pushText(parts, text.slice(cursor));
      break;
    }

    pushText(parts, text.slice(cursor, openIndex));

    const closeIndex = text.indexOf("**", openIndex + 2);
    if (closeIndex === -1) {
      pushText(parts, text.slice(openIndex + 2));
      break;
    }

    const strongText = text.slice(openIndex + 2, closeIndex);
    if (strongText.length > 0) {
      parts.push({ type: "strong", text: strongText });
    }

    cursor = closeIndex + 2;
  }

  return parts;
}

function pushText(parts: ChatMarkdownInline[], text: string) {
  if (text.length > 0) {
    parts.push({ type: "text", text });
  }
}
