import assert from "node:assert/strict";
import test from "node:test";

import { chatTopic, highlightSegments } from "@/lib/bus-trip-chat";

test("chatTopic reads the Vietnamese questions", () => {
  assert.equal(chatTopic("Bạn to cỡ nào?"), "size");
  assert.equal(chatTopic("Bạn có hút máu không?"), "blood");
  assert.equal(chatTopic("Bạn thích ăn trái gì?"), "food");
  assert.equal(chatTopic("Ở miền Tây, người ta gặp bạn ở đâu?"), "place");
  assert.equal(chatTopic("Bạn giúp gì cho rừng?"), "forest");
  assert.equal(chatTopic("Vì sao loài bạn đang nguy cấp?"), "danger");
  assert.equal(chatTopic("Mình có thể giúp bạn thế nào?"), "help");
});

test("chatTopic reads the English questions", () => {
  assert.equal(chatTopic("How big are you?"), "size");
  assert.equal(chatTopic("Do you drink blood?"), "blood");
  assert.equal(chatTopic("Which fruit do you like to eat?"), "food");
  assert.equal(
    chatTopic("Where can people find you in the Mekong Delta?"),
    "place",
  );
  assert.equal(chatTopic("How do you help the forest?"), "forest");
  assert.equal(chatTopic("Why is your species endangered?"), "danger");
  assert.equal(chatTopic("How can I help you?"), "help");
});

test("chatTopic handles decomposed text and unknown questions", () => {
  assert.equal(chatTopic("Bạn thích ăn trái gì?".normalize("NFD")), "food");
  assert.equal(chatTopic("Bạn ăn gì?"), "food");
  assert.equal(chatTopic("Tên bạn là gì?"), "other");
});

test("highlightSegments marks places and foods as whole words", () => {
  const terms = [
    { text: "An Giang", kind: "place" },
    { text: "cá", kind: "food" },
    { text: "Vườn quốc gia U Minh Thượng", kind: "place" },
    { text: "U Minh", kind: "place" },
  ] as const;
  assert.deepEqual(
    highlightSegments(
      "Tôi sống ở vườn quốc gia U Minh Thượng, An Giang và ăn cá, không ăn các loại hạt.",
      terms,
    ),
    [
      { text: "Tôi sống ở " },
      { text: "vườn quốc gia U Minh Thượng", kind: "place" },
      { text: ", " },
      { text: "An Giang", kind: "place" },
      { text: " và ăn " },
      { text: "cá", kind: "food" },
      { text: ", không ăn các loại hạt." },
    ],
  );
});

test("highlightSegments leaves text alone without terms or matches", () => {
  assert.deepEqual(highlightSegments("Xin chào!", []), [{ text: "Xin chào!" }]);
  assert.deepEqual(
    highlightSegments("Xin chào!", [{ text: "  ", kind: "food" }]),
    [{ text: "Xin chào!" }],
  );
  assert.deepEqual(
    highlightSegments("I eat fish (and shrimp).", [
      { text: "shrimp)", kind: "food" },
    ]),
    [
      { text: "I eat fish (and " },
      { text: "shrimp)", kind: "food" },
      { text: "." },
    ],
  );
});
