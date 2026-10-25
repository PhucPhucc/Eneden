import assert from "node:assert/strict";
import test from "node:test";

import {
  compareSize,
  describeJournal,
  journalProgress,
  parseAnimalProfile,
  parseQuickQuiz,
  parseThreatCards,
  pickSizeReference,
  resolveQuickQuiz,
  SIZE_REFERENCES,
  validateQuickQuiz,
} from "@/lib/animal-journal";
import type { Animal } from "@/types/animal";

const question = {
  questionVi: "Sếu cao bao nhiêu?",
  questionEn: "How tall is a crane?",
  options: [
    { textVi: "1,5 m", textEn: "1.5 m", correct: true },
    { textVi: "30 cm", textEn: "30 cm", correct: false },
  ],
};

const base: Animal = {
  slug: "seu-dau-do",
  nameVi: "Sếu đầu đỏ",
  nameEn: "Sarus crane",
  scientificName: "Antigone antigone",
  redListStatus: "VU",
  heroImage: "",
  galleryImages: [],
  descriptionVi: "Mô tả",
  descriptionEn: "Description",
  storyVi: "",
  storyEn: "",
  threats: [],
  facts: [],
  regionSlugs: [],
  regions: [],
};

test("parseAnimalProfile keeps valid values and drops the rest", () => {
  assert.deepEqual(
    parseAnimalProfile({
      lengthCm: 150,
      weightKg: -2,
      lifespanYears: "20",
      dietType: "omnivore",
      activity: "sometimes",
      habitatVi: "  Đồng cỏ năng  ",
      habitatEn: "",
    }),
    { lengthCm: 150, dietType: "omnivore", habitatVi: "Đồng cỏ năng" },
  );
  assert.equal(parseAnimalProfile({ lengthCm: 0 }), undefined);
  assert.equal(parseAnimalProfile("tall"), undefined);
  assert.equal(parseAnimalProfile(undefined), undefined);
});

test("parseThreatCards requires bilingual titles and defaults the kind", () => {
  const cards = parseThreatCards({
    0: {
      titleVi: "Mất đồng cỏ",
      titleEn: "Grassland loss",
      kind: "habitat-loss",
    },
    1: { titleVi: "Chỉ tiếng Việt" },
    2: {
      titleVi: "Săn bắt",
      titleEn: "Hunting",
      kind: "poaching",
      actionVi: "Báo kiểm lâm",
    },
  });
  assert.equal(cards.length, 2);
  assert.equal(cards[0].kind, "habitat-loss");
  assert.equal(cards[1].kind, "other");
  assert.equal(cards[1].actionVi, "Báo kiểm lâm");
  assert.equal(cards[1].actionEn, undefined);
  assert.deepEqual(parseThreatCards(null), []);
});

test("parseQuickQuiz enforces one correct answer among 2–4 options", () => {
  const tooMany = {
    ...question,
    options: [...question.options, ...question.options, ...question.options],
  };
  const twoCorrect = {
    ...question,
    options: question.options.map((option) => ({ ...option, correct: true })),
  };
  const parsed = parseQuickQuiz([
    question,
    tooMany,
    twoCorrect,
    { ...question, factRevealVi: "Biết thêm", factRevealEn: "Learn more" },
  ]);
  assert.equal(parsed.length, 2);
  assert.equal(parsed[1].explanationVi, "Biết thêm");
  assert.throws(() => validateQuickQuiz([question, twoCorrect]), /#2/);
  assert.doesNotThrow(() => validateQuickQuiz(undefined));
});

test("resolveQuickQuiz prefers quickQuiz, then falls back to the quiz game", () => {
  const own = { ...question, questionEn: "Own question" };
  assert.equal(
    resolveQuickQuiz({ ...base, quickQuiz: [own] })[0].questionEn,
    "Own question",
  );

  const withGame = {
    ...base,
    games: [
      {
        id: "quiz",
        type: "quiz",
        version: 1,
        enabled: true,
        titleVi: "Đố vui",
        titleEn: "Quiz",
        descriptionVi: "Đố vui",
        descriptionEn: "Quiz",
        config: { questions: [question, question, question, question] },
      },
    ],
  };
  assert.equal(resolveQuickQuiz(withGame).length, 3);
  assert.deepEqual(resolveQuickQuiz(base), []);
  assert.deepEqual(resolveQuickQuiz({ ...base, games: "broken" }), []);
});

test("pickSizeReference and compareSize give a readable comparison", () => {
  assert.equal(pickSizeReference(15).id, "hand");
  assert.equal(pickSizeReference(150).id, "adult");
  assert.equal(pickSizeReference(500).id, "boat");

  const child = SIZE_REFERENCES.find((reference) => reference.id === "child")!;
  const longer = compareSize(240, child);
  assert.equal(longer.ratio, 2);
  assert.equal(longer.animalPercent, 100);
  assert.equal(longer.referencePercent, 50);
  assert.equal(longer.verdict, "longer");
  assert.equal(compareSize(60, child).verdict, "shorter");
  assert.equal(compareSize(125, child).verdict, "similar");
  assert.equal(compareSize(1, child).animalPercent, 4);
});

test("describeJournal only lists chapters and tasks the data supports", () => {
  const minimal = describeJournal(base);
  assert.deepEqual(minimal.chapters, ["cover", "story", "checklist"]);
  assert.deepEqual(minimal.tasks, ["story"]);

  const rich = describeJournal({
    ...base,
    profile: { lengthCm: 150 },
    facts: [
      { titleVi: "", titleEn: "", contentVi: "", contentEn: "" },
      { titleVi: "Nhảy múa", titleEn: "Dancing", contentVi: "", contentEn: "" },
    ],
    quickQuiz: [question],
    threats: ["Hunting"],
    threatCards: [
      {
        kind: "hunting",
        titleVi: "Săn",
        titleEn: "Hunting",
        actionEn: "Report",
      },
    ],
    soundscapeUrl: "https://res.cloudinary.com/demo/crane.mp3",
    galleryImages: ["https://res.cloudinary.com/demo/a.jpg"],
    regions: [
      {
        slug: "tram-chim",
        nameVi: "Tràm Chim",
        nameEn: "Tram Chim",
        province: "Đồng Tháp",
        lat: 10.7,
        lng: 105.5,
        heroImage: "",
        descriptionVi: "",
        descriptionEn: "",
      },
    ],
  });
  assert.deepEqual(rich.chapters, [
    "cover",
    "profile",
    "story",
    "facts",
    "quiz",
    "threats",
    "regions",
    "gallery",
    "checklist",
  ]);
  assert.deepEqual(rich.tasks, [
    "story",
    "profile",
    "facts",
    "quiz",
    "threats",
    "sound",
    "gallery",
  ]);
  assert.equal(rich.facts.length, 1);
});

test("describeJournal adds research chapters without adding tasks", () => {
  const row = {
    labelVi: "Mỏ",
    labelEn: "Bill",
    valueVi: "Dài",
    valueEn: "Long",
  };
  const outline = describeJournal({
    ...base,
    reproduction: [row],
    ecologicalRoles: [row],
    protection: { vnRedBook: "EN" },
    worldDistribution: [row],
  });
  assert.deepEqual(outline.chapters, [
    "cover",
    "story",
    "guide",
    "ecology",
    "status",
    "regions",
    "checklist",
  ]);
  assert.deepEqual(outline.tasks, ["story"]);

  const empty = describeJournal({ ...base, protection: {}, reproduction: [] });
  assert.deepEqual(empty.chapters, ["cover", "story", "checklist"]);
});

test("journalProgress counts only applicable tasks", () => {
  const done = new Set(["story", "sound"] as const);
  assert.deepEqual(journalProgress(["story", "facts"], done), {
    completed: 1,
    total: 2,
    complete: false,
  });
  assert.equal(journalProgress(["story"], done).complete, true);
  assert.equal(journalProgress([], done).complete, false);
});
