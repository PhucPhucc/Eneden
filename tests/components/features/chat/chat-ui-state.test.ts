import assert from "node:assert/strict";
import test from "node:test";

import {
  type ChatUiMessage,
  extractImageUrls,
  extractMessageText,
  extractToolCards,
  getChatMascotMood,
  getNextVisibleTextLength,
  shouldShowAssistantLoading,
  sliceTextByVisibleLength,
} from "@/components/features/chat/chat-ui-state";

const userMessage: ChatUiMessage = {
  id: "user-1",
  role: "user",
  parts: [{ type: "text", text: "Xin chao" }],
};

test("shows assistant loading while submitted before any response text exists", () => {
  assert.equal(shouldShowAssistantLoading("submitted", [userMessage]), true);
});

test("keeps assistant loading while streaming has no assistant text yet", () => {
  assert.equal(
    shouldShowAssistantLoading("streaming", [
      userMessage,
      { id: "assistant-1", role: "assistant", parts: [] },
    ]),
    true,
  );
});

test("hides assistant loading once streaming assistant text exists", () => {
  assert.equal(
    shouldShowAssistantLoading("streaming", [
      userMessage,
      {
        id: "assistant-1",
        role: "assistant",
        parts: [{ type: "text", text: "Dang tra loi" }],
      },
    ]),
    false,
  );
});

test("extracts only text parts in message order", () => {
  assert.equal(
    extractMessageText({
      id: "assistant-1",
      role: "assistant",
      parts: [
        { type: "text", text: "Xin" },
        { type: "source-url" },
        { type: "text", text: " chao" },
      ],
    }),
    "Xin chao",
  );
});

test("typewriter helpers reveal response text in configurable visible chunks", () => {
  const response = "Sarus";

  assert.equal(getNextVisibleTextLength(0, response), 1);
  assert.equal(getNextVisibleTextLength(0, response, 3), 3);
  assert.equal(getNextVisibleTextLength(3, response, 3), 5);
  assert.equal(sliceTextByVisibleLength(response, 1), "S");
  assert.equal(sliceTextByVisibleLength(response, 3), "Sar");
  assert.equal(getNextVisibleTextLength(5, response), 5);
  assert.equal(sliceTextByVisibleLength(response, 99), response);
});

test("mascot thinks while the assistant is busy and is confused on errors", () => {
  assert.equal(getChatMascotMood("submitted"), "thinking");
  assert.equal(getChatMascotMood("streaming"), "thinking");
  assert.equal(getChatMascotMood("error"), "confused");
  assert.equal(getChatMascotMood("ready"), "idle");
});

test("puts text from separate tool steps in separate paragraphs", () => {
  assert.equal(
    extractMessageText({
      id: "assistant-steps",
      role: "assistant",
      parts: [
        { type: "step-start" },
        { type: "text", text: "Đây là sếu đầu đỏ." },
        { type: "step-start" },
        { type: "text", text: "Nó sống ở Tràm Chim." },
      ],
    }),
    "Đây là sếu đầu đỏ.\n\nNó sống ở Tràm Chim.",
  );
});

test("extracts finished species and park cards once each", () => {
  const animalOutput = {
    found: true,
    slug: "sarus-crane",
    name: "Sếu đầu đỏ",
    scientificName: "Antigone antigone",
    redListStatus: "VU",
    heroImage: "/crane.jpg",
  };

  assert.deepEqual(
    extractToolCards({
      id: "assistant-cards",
      role: "assistant",
      parts: [
        {
          type: "tool-showAnimalCard",
          toolCallId: "c1",
          state: "output-available",
          output: animalOutput,
        },
        {
          type: "tool-showAnimalCard",
          toolCallId: "c2",
          state: "output-available",
          output: animalOutput,
        },
        { type: "tool-showPark", toolCallId: "c3", state: "input-available" },
        {
          type: "tool-showPark",
          toolCallId: "c4",
          state: "output-available",
          output: { found: false },
        },
        {
          type: "tool-showPark",
          toolCallId: "c5",
          state: "output-available",
          output: {
            found: true,
            slug: "tram-chim",
            name: "Tràm Chim",
            heroImage: "",
          },
        },
      ],
    }),
    [
      {
        kind: "animal",
        id: "c1",
        slug: "sarus-crane",
        name: "Sếu đầu đỏ",
        heroImage: "/crane.jpg",
        scientificName: "Antigone antigone",
        redListStatus: "VU",
      },
      {
        kind: "park",
        id: "c5",
        slug: "tram-chim",
        name: "Tràm Chim",
        heroImage: "",
      },
    ],
  );
});

test("ignores tool outputs with unsafe slugs or unknown statuses", () => {
  assert.deepEqual(
    extractToolCards({
      id: "assistant-bad",
      role: "assistant",
      parts: [
        {
          type: "tool-showAnimalCard",
          state: "output-available",
          output: {
            found: true,
            slug: "../admin",
            name: "X",
            scientificName: "Y",
            redListStatus: "VU",
          },
        },
        {
          type: "tool-showAnimalCard",
          state: "output-available",
          output: {
            found: true,
            slug: "ok",
            name: "X",
            scientificName: "Y",
            redListStatus: "ZZ",
          },
        },
      ],
    }),
    [],
  );
});

test("extracts attached photo URLs", () => {
  assert.deepEqual(
    extractImageUrls({
      id: "user-photo",
      role: "user",
      parts: [
        { type: "text", text: "Đây là loài gì?" },
        {
          type: "file",
          mediaType: "image/jpeg",
          url: "data:image/jpeg;base64,AA",
        },
        {
          type: "file",
          mediaType: "application/pdf",
          url: "data:application/pdf;base64,AA",
        },
      ],
    }),
    ["data:image/jpeg;base64,AA"],
  );
});
