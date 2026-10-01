import { create } from "zustand";

/**
 * Landing intro lifecycle: `loading` while the 3D scene and fonts warm up,
 * `morphing` while the ENEDEN wordmark flies into the header logo, `done`
 * once the page is interactive. It stays `done` for the rest of the session
 * so client-side returns to the landing page skip the intro.
 */
export type LandingIntroPhase = "loading" | "morphing" | "done";

interface LandingIntroStore {
  phase: LandingIntroPhase;
  sceneReady: boolean;
  markSceneReady: () => void;
  setPhase: (phase: LandingIntroPhase) => void;
}

export const useLandingIntroStore = create<LandingIntroStore>((set) => ({
  phase: "loading",
  sceneReady: false,
  markSceneReady: () => set({ sceneReady: true }),
  setPhase: (phase) => set({ phase }),
}));
