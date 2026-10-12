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
  /** The 3D canvas chunk has loaded and started fetching assets. */
  sceneStarted: boolean;
  /** Asset loading progress inside the 3D scene, 0–1. */
  sceneProgress: number;
  sceneReady: boolean;
  /** The scene could not hold its frame rate; lighten the page for the session. */
  sceneDegraded: boolean;
  setSceneProgress: (progress: number) => void;
  markSceneReady: () => void;
  markSceneDegraded: () => void;
  setPhase: (phase: LandingIntroPhase) => void;
}

export const useLandingIntroStore = create<LandingIntroStore>((set) => ({
  phase: "loading",
  sceneStarted: false,
  sceneProgress: 0,
  sceneReady: false,
  sceneDegraded: false,
  setSceneProgress: (progress) =>
    set((state) => ({
      sceneStarted: true,
      sceneProgress: Math.max(state.sceneProgress, progress),
    })),
  markSceneReady: () => set({ sceneReady: true, sceneProgress: 1 }),
  markSceneDegraded: () => set({ sceneDegraded: true }),
  setPhase: (phase) => set({ phase }),
}));
