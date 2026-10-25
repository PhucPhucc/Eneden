import type { Chapter, StoryFlag } from "@/types/so-tay";

/** Every story flag, in the order of the flag table (section 7). */
export const STORY_FLAGS: readonly StoryFlag[] = [
  "coBa.lessSpray",
  "tu.reported",
  "tu.newJob",
  "tu.ignoredOnce",
  "nest.disturbed",
];

/**
 * Chapter 1 "Tiếng gọi trên đồng năng" (docs/so-tay-cua-ngoai-chuong-1.md,
 * section 5). Each scene is one stretch of dialogue; when it runs out, play
 * resumes until the game starts the next scene. Words: `soTay.c1.<line>` in
 * src/messages/{vi,en}/game/so-tay/chuong-1.ts.
 */
export const CHAPTER_1: Chapter = {
  id: "c1",
  scenes: {
    "intro-arrival": [
      { line: "intro.01", by: "ut", face: "met" },
      { line: "intro.02", by: "ongNgoai", face: "cuoi" },
      { line: "intro.03", by: "ut" },
      { line: "intro.04", by: "ongNgoai", face: "nguong" },
      { line: "intro.05", by: "ut" },
      { line: "intro.06", by: "ongNgoai", face: "cuoi-lon" },
      { line: "intro.07", by: "ongNgoai" },
    ],
    "intro-notebook": [
      { line: "intro.08", by: "notebook" },
      { line: "intro.09", by: "notebook" },
      { line: "intro.10", by: "edi", face: "ngac-nhien" },
      { line: "intro.11", by: "ut", face: "soc" },
      { line: "intro.12", by: "edi", face: "hanh-phuc" },
      { line: "intro.13", by: "edi", face: "buon" },
      { line: "intro.14", by: "edi", face: "quyet-tam" },
      {
        choose: [
          { option: "intro.c1", go: "intro-notebook-done" },
          { option: "intro.c2", go: "intro-notebook-done" },
        ],
      },
    ],
    // Either answer ends the attic scene; Út then takes the notebook down
    // to ông, which plays "intro-grandpa".
    "intro-notebook-done": [],
    // Photo beats that only file a photo in the notebook (no dialogue).
    snap: [],
    "intro-grandpa": [
      { line: "intro.15", by: "ongNgoai", face: "nghen" },
      { line: "intro.16", by: "ongNgoai" },
      { line: "intro.17", by: "ut" },
      { line: "intro.18", by: "ongNgoai", face: "tram-ngam" },
    ],
    "q1-meet": [
      { line: "q1.01", by: "coBa", face: "gian" },
      { line: "q1.02", by: "coBa" },
      { line: "q1.03", by: "edi", face: "thi-tham" },
    ],
    "q1-shells": [
      { line: "q1.04", by: "notebook" },
      { line: "q1.05", by: "edi" },
    ],
    "q1-photo": [
      { line: "q1.06", by: "ut" },
      { line: "q1.07", by: "edi", face: "hao-hung" },
      { line: "q1.08", by: "notebook" },
    ],
    "q1-persuade": [
      {
        choose: [
          { option: "q1.c1", go: "q1-show" },
          { option: "q1.c2", go: "q1-order" },
        ],
      },
    ],
    "q1-show": [
      { line: "q1.09", by: "ut" },
      { line: "q1.10", by: "coBa", face: "ngac-nhien" },
      { line: "q1.11", by: "edi" },
      { line: "q1.12", by: "ut" },
      { line: "q1.13", by: "coBa", face: "cuoi" },
      { set: ["coBa.lessSpray"] },
      { go: "q1-after" },
    ],
    "q1-order": [
      { line: "q1.14", by: "coBa", face: "kho-chiu" },
      { line: "q1.15", by: "edi", face: "thi-tham" },
      { go: "q1-persuade" },
    ],
    "q1-after": [{ line: "q1.16", by: "coBa" }],
    "q2-pond": [
      { line: "q2.01", by: "ongNgoai", face: "ke-chuyen" },
      { line: "q2.02", by: "ut" },
      { line: "q2.03", by: "ongNgoai", face: "cuoi" },
    ],
    "q2-wait": [{ line: "q2.04", by: "edi" }],
    "q2-jacana": [
      { line: "q2.05", by: "ut", face: "ha-hoc" },
      { line: "q2.06", by: "edi", face: "hanh-phuc" },
    ],
    // After the photo "walking on the lily pads": the page colours in.
    "q2-snap": [{ line: "q2.07", by: "notebook" }],
    "q2-photo": [
      { line: "q2.08", by: "ongNgoai", face: "cuoi" },
      { line: "q2.09", by: "ut" },
      { line: "q2.10", by: "ongNgoai" },
    ],
    "q3-arrive": [{ line: "q3.01", by: "edi", face: "phan-khich" }],
    "q3-nest-warning": [{ line: "q3.02", by: "edi", face: "thi-tham" }],
    "q3-net": [
      { line: "q3.03", by: "ut", face: "hoang" },
      { line: "q3.04", by: "edi" },
    ],
    "q3-station": [
      { line: "q3.05", by: "chiMai", face: "met" },
      { line: "q3.06", by: "chiMai" },
      { go: "q3-feed" },
    ],
    // Feeding the swamphen (diet from Firestore trich-co.dietDetails).
    "q3-feed": [
      {
        choose: [
          { option: "q3.f1", go: "q3-feed-wrong" },
          { option: "q3.f2", go: "q3-fed" },
          { option: "q3.f3", go: "q3-feed-wrong" },
        ],
      },
    ],
    "q3-feed-wrong": [
      { line: "q3.fw", by: "chiMai", face: "nghiem" },
      { go: "q3-feed" },
    ],
    "q3-fed": [{ line: "q3.07", by: "chiMai", face: "cuoi" }],
    // Optional photos in the meadow: ông's old note colours the page in.
    "q3-snap-bo-nong": [{ line: "q3.n1", by: "notebook" }],
    "q3-snap-giang-sen": [{ line: "q3.n2", by: "notebook" }],
    "q3-boat": [
      { line: "q3.08", by: "notebook" },
      { line: "q3.09", by: "notebook" },
      { line: "q3.10", by: "edi", face: "nghen" },
    ],
    "q3-tu": [
      { line: "q3.11", by: "chuTu", face: "giat-minh" },
      { line: "q3.12", by: "ut" },
      { line: "q3.13", by: "chuTu", face: "giat-minh" },
      { line: "q3.14", by: "chuTu", face: "xau-ho" },
      { line: "q3.15", by: "ut" },
      { line: "q3.16", by: "chuTu", face: "xau-ho" },
      { line: "q3.17", by: "chuTu", face: "nho-lai" },
      { line: "q3.18", by: "chuTu", face: "nghen" },
      { line: "q3.19", by: "ut" },
      { line: "q3.20", by: "chuTu" },
      { line: "q3.21", by: "chuTu", face: "xau-ho" },
      { line: "q3.22", by: "edi", face: "thi-tham" },
      { go: "q3-choice" },
    ],
    "q3-choice": [
      {
        choose: [
          { option: "q3.cA", go: "q3-report" },
          { option: "q3.cB", go: "q3-ignore", unless: "tu.ignoredOnce" },
          { option: "q3.cC", go: "q3-talk" },
        ],
      },
    ],
    "q3-report": [
      { line: "q3.A1", by: "narration" },
      { line: "q3.A2", by: "chiMai", face: "nghiem" },
      { line: "q3.A3", by: "chuTu", face: "xau-ho" },
      { line: "q3.A4", by: "narration" },
      { line: "q3.A5", by: "edi", face: "buon" },
      { set: ["tu.reported"] },
    ],
    "q3-ignore": [
      { line: "q3.B1", by: "chuTu", face: "xau-ho" },
      { line: "q3.B2", by: "narration" },
      { line: "q3.B3", by: "edi", face: "buon" },
      { line: "q3.B4", by: "chuTu", face: "xau-ho" },
      { set: ["tu.ignoredOnce"] },
      { go: "q3-choice" },
    ],
    "q3-talk": [
      { line: "q3.C1", by: "chuTu", face: "giat-minh" },
      { line: "q3.C2", by: "ut" },
      { line: "q3.C3", by: "narration" },
      { line: "q3.C4", by: "ongNgoai", face: "tram-ngam" },
      { line: "q3.C5", by: "chuTu", face: "khoc" },
      { line: "q3.C6", by: "ongNgoai", face: "tram-ngam" },
      { line: "q3.C7", by: "ongNgoai" },
      { line: "q3.C8", by: "ongNgoai" },
      { line: "q3.C9", by: "chiMai", face: "nghiem" },
      { line: "q3.C10", by: "chuTu", face: "cuoi-meo" },
      { line: "q3.C11", by: "ongNgoai", face: "cuoi" },
      { line: "q3.C12", by: "narration" },
      { set: ["tu.reported", "tu.newJob"] },
    ],
    "q4-crane": [
      { line: "q4.01", by: "ut", face: "ha-hoc" },
      { line: "q4.02", by: "edi", face: "run" },
      { line: "q4.03", by: "chiMai" },
      { line: "q4.04", by: "chiMai" },
      { line: "q4.05", by: "chiMai", face: "met" },
      { line: "q4.06", by: "edi" },
      { line: "q4.07", by: "ut" },
      { line: "q4.08", by: "chiMai" },
    ],
    "q4-calling": [{ line: "q4.09", by: "edi", face: "thi-tham" }],
    "q4-digging": [{ line: "q4.10", by: "edi" }],
    "q4-wrong-spot": [{ line: "q4.11", by: "edi", face: "thi-tham" }],
    "q4-right-spot": [{ line: "q4.12", by: "chiMai", face: "nghiem" }],
    "q4-release": [
      { line: "q4.13", by: "chiMai" },
      { line: "q4.14", by: "narration" },
      { line: "q4.15", by: "narration" },
    ],
    // After the photo of the dance (the "moment" of the crane's page).
    "q4-dance": [
      { line: "q4.16", by: "edi", face: "nghen" },
      { line: "q4.17", by: "chiMai", face: "cuoi-mat-do" },
      { when: "tu.newJob", go: "q4-tu-boat", else: "q4-tu-far" },
    ],
    "q4-tu-boat": [
      { line: "q4.18", by: "chuTu", face: "khoc" },
      { line: "q4.19", by: "chuTu", face: "cuoi-meo" },
    ],
    "q4-tu-far": [
      { line: "q4.20", by: "narration" },
      { line: "q4.21", by: "edi", face: "nghen" },
    ],
    end: [
      { line: "end.01", by: "ut", face: "hon-ho" },
      { line: "end.02", by: "ongNgoai", face: "nghen" },
      { line: "end.03", by: "ongNgoai", face: "nghen" },
      { line: "end.04", by: "ut" },
      { line: "end.05", by: "ongNgoai", face: "cuoi" },
      { line: "end.06", by: "notebook" },
      { line: "end.07", by: "edi", face: "hanh-phuc" },
      { line: "end.real.01", by: "fact", species: "seu-dau-do" },
      { line: "end.real.02", by: "fact", species: "seu-dau-do" },
      { when: "tu.newJob", go: "end-tu", else: "end-call" },
    ],
    "end-tu": [
      { line: "end.08", by: "chuTu", face: "vay-tay" },
      { go: "end-call" },
    ],
    "end-call": [
      { line: "end.09", by: "ongNgoai", face: "ke-chuyen" },
      { line: "end.10", by: "edi", face: "ngac-nhien" },
    ],
  },
};
