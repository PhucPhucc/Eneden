import type { ChatStatus } from "ai";

export type ChatUiMessagePart = {
  type: string;
  text?: string;
};

export type ChatUiMessage = {
  id: string;
  role: "system" | "user" | "assistant";
  parts: readonly ChatUiMessagePart[];
};

export function extractMessageText(message: ChatUiMessage): string {
  return message.parts
    .filter((part): part is ChatUiMessagePart & { text: string } => {
      return part.type === "text" && typeof part.text === "string";
    })
    .map((part) => part.text)
    .join("");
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
