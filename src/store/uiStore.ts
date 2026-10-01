import { create } from "zustand";

export type IntroPhase = "loading" | "staggered" | "merged" | "revealed";

interface UIState {
  introPhase: IntroPhase;
  setIntroPhase: (phase: IntroPhase) => void;
}

export const useUIStore = create<UIState>((set) => ({
  introPhase: "loading",
  setIntroPhase: (phase) => set({ introPhase: phase }),
}));
