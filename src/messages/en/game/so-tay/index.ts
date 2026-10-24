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
  world: {
    title: "Grandpa's Notebook",
    loading: "Opening the notebook…",
    goal: "To do",
    areas: {
      "nha-ngoai": "Grandpa's house",
      "ruong-co-ba": "Aunt Ba's rice fields",
    },
    things: {
      ongNgoai: "Grandpa",
      attic: "the attic",
      coBa: "Aunt Ba",
      shells: "the snail shells",
    },
    prompt: {
      talk: "Talk to {name}",
      inspect: "Look at {name}",
      climb: "Climb up to {name}",
      photo: "Hold to photograph a feeding openbill",
    },
    hint: "WASD or arrow keys to walk, Shift to sneak, hold Space or E to interact",
    action: "Interact",
    joystick: "Joystick",
    remind: "Edi whispers: {goal}",
    startled:
      "The openbills took fright and flew to another field. Walk softly!",
    restart: "Start over",
    script: "Read the script",
  },
  objectives: {
    "intro-arrival": "Say hello to Grandpa.",
    "intro-notebook":
      "Climb up to the attic and fetch Grandpa's brown notebook.",
    "q1-meet": "Find the bird with the gaping bill. Start at Aunt Ba's fields.",
    "q1-shells": "Look at the empty snail shells along the dike.",
    "q1-photo": "Sneak up on the flock and photograph one eating a snail.",
    "q1-persuade": "Go back and show Aunt Ba the photo.",
    "q2-pond": "Grandpa's pond has dried up and no birds visit. Ask Grandpa.",
    more: "Pull up a few water lily seedlings by the canal. This part is still being built.",
  },
  c1: chuong1,
} as const;
