import type { ChatStatus } from "ai";

import { RED_LIST_SEVERITY } from "@/data/red-list";
import type { AnimalCardOutput, ParkCardOutput } from "@/lib/chat-tools";
import { isOneOf, isRecord, isSlug, isText } from "@/lib/guards";

export type ChatUiMessagePart = {
  type: string;
  text?: string;
  state?: string;
  output?: unknown;
  toolCallId?: string;
  mediaType?: string;
  url?: string;
};

export type ChatUiMessage = {
  id: string;
  role: "system" | "user" | "assistant";
  parts: readonly ChatUiMessagePart[];
};

/** Text parts joined; a tool step between them starts a new paragraph. */
export function extractMessageText(message: ChatUiMessage): string {
  let text = "";
  let newStep = false;

  for (const part of message.parts) {
    if (part.type === "step-start") {
      newStep = text.length > 0;
    } else if (part.type === "text" && typeof part.text === "string") {
      text += (newStep ? "\n\n" : "") + part.text;
      newStep = false;
    }
  }

  return text;
}

type FoundCard<T> = Extract<T, { found: true }>;

export type ChatToolCard =
  | ({ kind: "animal"; id: string } & Omit<
      FoundCard<AnimalCardOutput>,
      "found"
    >)
  | ({ kind: "park"; id: string } & Omit<FoundCard<ParkCardOutput>, "found">);

const TOOL_KINDS = {
  "tool-showAnimalCard": "animal",
  "tool-showPark": "park",
} as const;

/** Species/park cards the assistant asked to show, once their lookup finished. */
export function extractToolCards(message: ChatUiMessage): ChatToolCard[] {
  const cards: ChatToolCard[] = [];
  const seen = new Set<string>();

  for (const [index, part] of message.parts.entries()) {
    const kind = TOOL_KINDS[part.type as keyof typeof TOOL_KINDS];
    const output = part.output;
    if (!kind || part.state !== "output-available" || !isRecord(output)) {
      continue;
    }
    if (output.found !== true || !isSlug(output.slug) || !isText(output.name)) {
      continue;
    }

    const key = `${kind}:${output.slug}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const id = part.toolCallId ?? `${key}:${index}`;
    const heroImage =
      typeof output.heroImage === "string" ? output.heroImage : "";

    if (kind === "park") {
      cards.push({ kind, id, slug: output.slug, name: output.name, heroImage });
    } else if (
      typeof output.scientificName === "string" &&
      isOneOf(RED_LIST_SEVERITY, output.redListStatus)
    ) {
      cards.push({
        kind,
        id,
        slug: output.slug,
        name: output.name,
        heroImage,
        scientificName: output.scientificName,
        redListStatus: output.redListStatus,
      });
    }
  }

  return cards;
}

/** Photos attached to a message, as displayable URLs. */
export function extractImageUrls(message: ChatUiMessage): string[] {
  return message.parts.flatMap((part) =>
    part.type === "file" &&
    part.mediaType?.startsWith("image/") &&
    typeof part.url === "string"
      ? [part.url]
      : [],
  );
}

export function shouldShowAssistantLoading(
  status: ChatStatus,
  messages: readonly ChatUiMessage[],
): boolean {
  if (status === "submitted") return true;
  if (status !== "streaming") return false;

  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index];
    if (message.role === "assistant") {
      return extractMessageText(message).trim().length === 0;
    }
  }

  return true;
}

export function getVisibleTextLength(text: string): number {
  return Array.from(text).length;
}

export function getNextVisibleTextLength(
  currentLength: number,
  targetText: string,
  step = 1,
): number {
  const targetLength = getVisibleTextLength(targetText);
  const normalizedCurrentLength = Math.max(0, currentLength);
  const normalizedStep = Math.max(1, step);

  return Math.min(normalizedCurrentLength + normalizedStep, targetLength);
}

export function sliceTextByVisibleLength(
  text: string,
  visibleLength: number,
): string {
  return Array.from(text).slice(0, Math.max(0, visibleLength)).join("");
}

export type ChatMascotMood = "idle" | "thinking" | "confused";

export function getChatMascotMood(status: ChatStatus): ChatMascotMood {
  if (status === "submitted" || status === "streaming") return "thinking";
  if (status === "error") return "confused";
  return "idle";
}
