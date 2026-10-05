import { Color, SRGBColorSpace, Vector3 } from "three";

import { SUN_DIRECTION } from "./shaders";

type Rgb = readonly [number, number, number];

/** Height of the sun above the horizon, radians. */
const SUN_ELEVATION = 0.069;

const linear = ([r, g, b]: Rgb) => ({ value: new Color().setRGB(r, g, b) });
const scalar = (value: number) => ({ value });

/** Light colours are sRGB, like the hex colours they replace. */
const srgb = ([r, g, b]: Rgb) => new Color().setRGB(r, g, b, SRGBColorSpace);

const sunAzimuth = new Vector3(SUN_DIRECTION[0], 0, SUN_DIRECTION[2])
  .normalize()
  .multiplyScalar(Math.cos(SUN_ELEVATION));

/**
 * Shader uniforms for the landing's hand-tuned sunset, shared by every
 * material in the scene. Colours are linear RGB.
 */
export const SCENE_UNIFORMS = {
  sunDir: { value: sunAzimuth.setY(Math.sin(SUN_ELEVATION)) },
  skyHorizonSun: linear([1.12, 0.68, 0.3]),
  skyHorizonAway: linear([0.86, 0.44, 0.4]),
  skyLowSun: linear([1.0, 0.45, 0.3]),
  skyLowAway: linear([0.74, 0.34, 0.4]),
  skyMid: linear([0.76, 0.32, 0.44]),
  skyHigh: linear([0.42, 0.21, 0.4]),
  skyUpper: linear([0.19, 0.1, 0.29]),
  skyZenith: linear([0.07, 0.045, 0.16]),
  sunGlow: linear([1.0, 0.58, 0.28]),
  sunGlowStrength: scalar(1),
  cloudCover: scalar(0),
  cloudShade: linear([0.36, 0.13, 0.24]),
  cloudLit: linear([0.9, 0.36, 0.38]),
  stars: scalar(0),
  discCore: linear([1.2, 0.95, 0.7]),
  discEdge: linear([1.0, 0.5, 0.22]),
  discOpacity: scalar(1),
  mist: linear([0.52, 0.29, 0.4]),
  mistSun: linear([1.05, 0.62, 0.34]),
  mistDensity: scalar(1),
  hillRim: linear([0.55, 0.24, 0.12]),
  hillMist: linear([0.42, 0.22, 0.32]),
  hillLift: linear([0, 0, 0]),
  hillHaze: scalar(0),
  plantRim: linear([1.0, 0.62, 0.26]),
  plantHaze: linear([0.5, 0.28, 0.36]),
  plantLight: scalar(1),
  plantHazeDensity: scalar(1),
  craneRim: linear([1.0, 0.6, 0.28]),
  waterGlint: linear([1.0, 0.62, 0.28]),
  waterGlintStrength: scalar(1),
  fireflies: scalar(1),
};

export const SCENE_FOG = {
  color: linear([0.46, 0.25, 0.33]).value,
  near: 40,
  far: 150,
};

export const SCENE_LIGHTS = {
  ambient: { color: srgb([1.0, 0.851, 0.722]), intensity: 0.35 },
  hemi: {
    sky: srgb([0.965, 0.655, 0.416]),
    ground: srgb([0.078, 0.125, 0.165]),
    intensity: 0.6,
  },
  key: { color: srgb([1.0, 0.698, 0.478]), intensity: 2.4, distance: 20 },
  fill: { color: srgb([0.624, 0.714, 1.0]), intensity: 0.5 },
};

/** Lightformer colours for the baked environment map, matching the lights. */
export const ENVIRONMENT_COLORS = { key: "#ffb27a", fill: "#9fb6ff" };
