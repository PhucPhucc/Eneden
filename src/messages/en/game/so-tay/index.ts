import { chuong1 } from "./chuong-1";

/** Copy of "Sổ Tay Của Ngoại": speaker names and one module per chapter. */
export const soTay = {
  speakers: {
    ut: "Út",
    ongNgoai: "Grandpa",
    edi: "Edi",
    coBa: "Aunt Ba",
    chuTu: "Uncle Tư",
    chiMai: "Mai",
    notebook: "Notebook",
  },
  ui: {
    next: "Next",
    finish: "Done",
    skip: "Skip scene",
    hint: "Press Space, Enter or tap to continue",
    choose: "What does Út say?",
    notebook: "Grandpa's notebook",
    fact: "In real life",
    readMore: "Read more about this species",
    dialogue: "Dialogue",
  },
  preview: {
    title: "Chapter 1 dialogue preview",
    intro:
      "Development only. Pick a scene to run the dialogue box with the real script and copy. A scene ends where the game hands control back to the player.",
    scenes: "Scenes",
    flags: "Story flags",
    play: "Play scene",
    done: "Scene over. Flags now:",
    noFlags: "no flags yet",
    next: "Next scene",
    restart: "Play again",
  },
  c1: chuong1,
} as const;
