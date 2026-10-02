/**
 * Scroll → 3D scene mapping for the landing page.
 *
 * Each DOM section reports its own 0..1 scroll progress into a shared mutable
 * object; the WebGL scene reads it every frame and derives a single
 * `SceneState`. Keeping the derivation pure makes the story beats testable.
 */

export const LANDING_SECTIONS = [
  "hero",
  "vanish",
  "map",
  "threats",
  "species",
  "action",
] as const;

export type LandingSection = (typeof LANDING_SECTIONS)[number];

export type SectionProgress = Record<LandingSection, number>;

export interface SceneState {
  /** Opacity of the textured crane model. */
  craneOpacity: number;
  /** Opacity of the particle crane. */
  particleOpacity: number;
  /** 0 = particles form the crane, 1 = scattered like ash. */
  dissolve: number;
  /** 0..1 — ripples of light spread once the crane returns. */
  hope: number;
  /** 0..1 — the Mekong map rises out of the water. */
  mapReveal: number;
  /** Global colour amount, 1 = full colour, ~0 = greyscale. */
  saturation: number;
  /** Radius (in screen UV units) of the colour returning from the centre. */
  revealRadius: number;
  /** Film-grain strength. */
  grain: number;
}

export function createSectionProgress(): SectionProgress {
  return {
    hero: 0,
    vanish: 0,
    map: 0,
    threats: 0,
    species: 0,
    action: 0,
  };
}

export function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

export function smoothstep(edge0: number, edge1: number, value: number) {
  const t = clamp01((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function deriveSceneState(progress: SectionProgress): SceneState {
  const vanish = clamp01(progress.vanish);
  const map = clamp01(progress.map);
  const threats = clamp01(progress.threats);
  const action = clamp01(progress.action);

  const vanishIn = smoothstep(0, 0.12, vanish);
  const scatter = smoothstep(0.15, 0.8, vanish);
  const reform = smoothstep(0.05, 0.55, action);
  const craneReturn = smoothstep(0.6, 0.8, action);
  const inAction = action > 0;

  const particlesDuringVanish = vanishIn * (1 - smoothstep(0.1, 0.35, map));
  const particlesDuringAction = smoothstep(0, 0.08, action) * (1 - craneReturn);

  const desaturate = smoothstep(0.05, 0.6, threats);
  const colourReturn = smoothstep(0, 0.7, action);

  return {
    craneOpacity: Math.max(1 - vanishIn, craneReturn),
    particleOpacity: Math.max(particlesDuringVanish, particlesDuringAction),
    dissolve: inAction ? 1 - reform : scatter,
    hope: smoothstep(0.7, 1, action),
    mapReveal: smoothstep(0, 0.25, map) * (1 - smoothstep(0.85, 1, map)),
    saturation: 1 - desaturate * 0.95,
    revealRadius: colourReturn * 1.5,
    grain: 0.025 + 0.045 * desaturate * (1 - colourReturn),
  };
}

/** Mutable per-frame store: sections write into it, the WebGL scene reads it. */
export class SectionProgressStore {
  readonly values: SectionProgress = createSectionProgress();

  set(section: LandingSection, value: number) {
    this.values[section] = value;
  }
}
