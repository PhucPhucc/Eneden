import assert from "node:assert/strict";
import test from "node:test";

import {
  type ChatUiMessage,
  extractMessageText,
  getChatMascotMood,
  getNextVisibleTextLength,
  shouldShowAssistantLoading,
  sliceTextByVisibleLength,
} from "./chat-ui-state";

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
