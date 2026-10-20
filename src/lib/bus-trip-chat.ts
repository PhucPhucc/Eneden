/** What a chat question is about, used to pick the chip's icon. */
export type ChatTopic =
  "size" | "blood" | "food" | "place" | "forest" | "danger" | "help" | "other";

// Checked in order: "Mình có thể giúp bạn…" must not read as the forest
// question, and "hút máu" must not read as food.
const TOPIC_PATTERNS: readonly (readonly [ChatTopic, RegExp])[] = [
  [
    "help",
    /(có thể|làm gì để|làm sao để) giúp|giúp (bạn|loài)|\b(can|could) (i|we) help|help you/,
  ],
  [
    "danger",
    /nguy cấp|nguy hiểm|đe dọa|đe doạ|tuyệt chủng|endanger|threat|extinct|danger/,
  ],
  ["blood", /máu|blood/],
  ["forest", /rừng|hệ sinh thái|forest|ecosystem/],
  [
    "size",
    /to cỡ|lớn cỡ|cỡ nào|nặng|dài bao|bao lớn|\bbig\b|\bsize\b|weigh|how long|how large/,
  ],
  ["food", /(^|\s)ăn(\s|\?|$)|thức ăn|trái|món|\beat|food|fruit|diet/],
  ["place", /ở đâu|sống ở|gặp|nơi|where|live|find you|habitat/],
];

/** Guesses the topic from the question text (either locale); "other" if unsure. */
export function chatTopic(question: string): ChatTopic {
  const text = question.normalize("NFC").toLowerCase();
  return (
    TOPIC_PATTERNS.find(([, pattern]) => pattern.test(text))?.[0] ?? "other"
  );
}

/** Facts the later stages need: where the species lives and what it eats. */
export type ChatHighlightKind = "place" | "food";

export interface ChatHighlightTerm {
  text: string;
  kind: ChatHighlightKind;
}

export interface ChatSegment {
  text: string;
  kind?: ChatHighlightKind;
}

const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Splits an answer into plain text and highlighted terms, matched whole-word
 * and case-insensitively. Longer terms win, so "Vườn quốc gia U Minh Thượng"
 * is one highlight rather than a nested one.
 */
export function highlightSegments(
  text: string,
  terms: readonly ChatHighlightTerm[],
): ChatSegment[] {
  const source = text.normalize("NFC");
  const kinds = new Map<string, ChatHighlightKind>();
  for (const term of terms) {
    const key = term.text.normalize("NFC").trim().toLowerCase();
    if (key && !kinds.has(key)) kinds.set(key, term.kind);
  }
  if (!kinds.size) return [{ text: source }];
  const alternatives = [...kinds.keys()]
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp)
    .join("|");
  const pattern = new RegExp(
    `(?<![\\p{L}\\p{N}])(?:${alternatives})(?![\\p{L}\\p{N}])`,
    "giu",
  );
  const segments: ChatSegment[] = [];
  let last = 0;
  for (const match of source.matchAll(pattern)) {
    const start = match.index;
    if (start > last) segments.push({ text: source.slice(last, start) });
    segments.push({
      text: match[0],
      kind: kinds.get(match[0].toLowerCase()),
    });
    last = start + match[0].length;
  }
  if (last < source.length) segments.push({ text: source.slice(last) });
  return segments;
}
