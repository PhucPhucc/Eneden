import type { UIMessage } from "ai";

export const CHAT_IMAGE_MAX_EDGE = 1024;
export const CHAT_IMAGE_QUALITY = 0.8;
/** Photos larger than this are refused before resizing. */
export const CHAT_IMAGE_MAX_FILE_BYTES = 15 * 1024 * 1024;

/** Scales a size down (never up) so its longest edge fits `maxEdge`. */
export function fitWithin(
  width: number,
  height: number,
  maxEdge: number,
): { width: number; height: number } {
  const longest = Math.max(width, height);
  if (longest <= maxEdge || longest <= 0) return { width, height };

  const scale = maxEdge / longest;
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

/**
 * Drops photos from every message but the newest, so a conversation does not
 * re-upload (and re-bill) old photos on each turn.
 */
export function withoutEarlierFiles<T extends Pick<UIMessage, "parts">>(
  messages: readonly T[],
): T[] {
  return messages.map((message, index) =>
    index === messages.length - 1
      ? message
      : {
          ...message,
          parts: message.parts.filter((part) => part.type !== "file"),
        },
  );
}

/** Resizes a picked photo to a JPEG data URL the chat API accepts. */
export async function resizeImageFile(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  try {
    const { width, height } = fitWithin(
      bitmap.width,
      bitmap.height,
      CHAT_IMAGE_MAX_EDGE,
    );
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas is unavailable.");

    context.drawImage(bitmap, 0, 0, width, height);
    return canvas.toDataURL("image/jpeg", CHAT_IMAGE_QUALITY);
  } finally {
    bitmap.close();
  }
}
