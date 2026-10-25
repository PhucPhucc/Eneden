import assert from "node:assert/strict";
import test from "node:test";

import { parseChatMarkdown } from "@/components/features/chat/chat-markdown";

test("parses assistant markdown lists and bold text without exposing markers", () => {
  const blocks = parseChatMarkdown(
    [
      "2.  **Giang sen (Mycteria leucocephala)**:",
      "      *   **IUCN**: NT (Sap bi de doa)",
      "      *   **Mo ta**: La loai chim nuoc co lon",
    ].join("\n"),
  );

  assert.deepEqual(blocks, [
    {
      type: "ordered-list",
      start: 2,
      items: [
        [
          { type: "strong", text: "Giang sen (Mycteria leucocephala)" },
          { type: "text", text: ":" },
        ],
      ],
    },
    {
      type: "unordered-list",
      items: [
        [
          { type: "strong", text: "IUCN" },
          { type: "text", text: ": NT (Sap bi de doa)" },
        ],
        [
          { type: "strong", text: "Mo ta" },
          { type: "text", text: ": La loai chim nuoc co lon" },
        ],
      ],
    },
  ]);
});
