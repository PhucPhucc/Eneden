import { Color, SRGBColorSpace, Vector3 } from "three";

import {
  atmosphereDistance,
  type AtmosphereParams,
  lerpAtmosphere,
  type Rgb,
} from "@/lib/atmosphere";

import { SUN_DIRECTION } from "./shaders";

interface Uniform<T> {
  value: T;
}

const color = () => ({ value: new Color() });
const scalar = (value = 0) => ({ value });

/** Fixed bearing of the sun: the scene is composed around it. */
const SUN_AZIMUTH = new Vector3(
  SUN_DIRECTION[0],
  0,
  SUN_DIRECTION[2],
).normalize();

/** Seconds for the sky to settle on a new look. */
const EASE_RATE = 1.6;

/**
 * Shader uniforms shared by every material in the landing scene. Materials
 * put these exact objects in their `uniforms`, so writing a value here
 * updates them all at once.
 */
export function createAtmosphereUniforms() {
  return {
    sunDir: { value: new Vector3() },
    skyHorizonSun: color(),
    skyHorizonAway: color(),
    skyLowSun: color(),
    skyLowAway: color(),
    skyMid: color(),
    skyHigh: color(),
    skyUpper: color(),
    skyZenith: color(),
    sunGlow: color(),
    sunGlowStrength: scalar(1),
    cloudCover: scalar(),
    cloudShade: color(),
    cloudLit: color(),
    stars: scalar(),
    discCore: color(),
    discEdge: color(),
    discOpacity: scalar(1),
    mist: color(),
    mistSun: color(),
    mistDensity: scalar(1),
    hillRim: color(),
    hillMist: color(),
    hillLift: color(),
    hillHaze: scalar(),
    plantRim: color(),
    plantHaze: color(),
    plantLight: scalar(1),
    plantHazeDensity: scalar(1),
    craneRim: color(),
    waterGlint: color(),
    waterGlintStrength: scalar(1),
    rain: scalar(),
    fireflies: scalar(1),
  } satisfies Record<string, Uniform<unknown>>;
}

export type AtmosphereUniforms = ReturnType<typeof createAtmosphereUniforms>;

function setLinear(target: Color, rgb: Rgb) {
  target.setRGB(rgb[0], rgb[1], rgb[2]);
}

/**
 * Eases the scene from its current look towards the target one, writing the
 * shared uniforms, the fog and the lights. The baked sky is re-rendered
 * only while its inputs are changing.
 */
export class AtmosphereRuntime {
  readonly uniforms = createAtmosphereUniforms();
  readonly fogColor = new Color();
  readonly ambient = new Color();
  readonly hemiSky = new Color();
  readonly hemiGround = new Color();
  readonly keyLight = new Color();
  readonly fillLight = new Color();
  current: AtmosphereParams;
  target: AtmosphereParams;
  /** Bumped whenever the sky panorama needs re-baking. */
  skyVersion = 0;
  /** Lightning flash brightness, 0–1. */
  flash = 0;
  /** The look has reached its target and stopped changing. */
  settled = false;
  private nextStrike = 4;
  private strikeAge = Infinity;

  constructor(initial: AtmosphereParams) {
    this.current = initial;
    this.target = initial;
    this.apply();
  }

  setTarget(target: AtmosphereParams) {
    if (atmosphereDistance(target, this.target) < 1e-4) return;
    this.target = target;
    this.settled = false;
  }

  /** Advances the easing; call once per frame. */
  update(delta: number) {
    this.updateLightning(delta);
    if (this.settled) return;

    const distance = atmosphereDistance(this.current, this.target);
    if (distance < 0.002) {
      this.current = this.target;
      this.settled = true;
    } else {
      const k = 1 - Math.exp(-Math.min(delta, 0.1) * EASE_RATE * 2);
      this.current = lerpAtmosphere(this.current, this.target, k);
    }
    this.apply();
  }

  private updateLightning(delta: number) {
    const intensity = this.current.lightning;
    this.strikeAge += delta;
    if (intensity > 0.3) {
      this.nextStrike -= delta;
      if (this.nextStrike <= 0) {
        this.strikeAge = 0;
        this.nextStrike = 4 + Math.random() * 8;
      }
    }
    // A bright flicker, a dip, then a second weaker flash.
    const t = this.strikeAge;
    const pulse =
      Math.exp(-Math.pow((t - 0.06) / 0.05, 2)) +
      0.6 * Math.exp(-Math.pow((t - 0.28) / 0.08, 2));
    this.flash = Math.min(1, pulse) * intensity;
  }

  private apply() {
    const p = this.current;
    const u = this.uniforms;

    const e = p.sunElevation;
    u.sunDir.value
      .copy(SUN_AZIMUTH)
      .multiplyScalar(Math.cos(e))
      .setY(Math.sin(e));

    setLinear(u.skyHorizonSun.value, p.skyHorizonSun);
    setLinear(u.skyHorizonAway.value, p.skyHorizonAway);
    setLinear(u.skyLowSun.value, p.skyLowSun);
    setLinear(u.skyLowAway.value, p.skyLowAway);
    setLinear(u.skyMid.value, p.skyMid);
    setLinear(u.skyHigh.value, p.skyHigh);
    setLinear(u.skyUpper.value, p.skyUpper);
    setLinear(u.skyZenith.value, p.skyZenith);
    setLinear(u.sunGlow.value, p.sunGlow);
    u.sunGlowStrength.value = p.sunGlowStrength;
    u.cloudCover.value = p.cloudCover;
    setLinear(u.cloudShade.value, p.cloudShade);
    setLinear(u.cloudLit.value, p.cloudLit);
    u.stars.value = p.stars;
    setLinear(u.discCore.value, p.discCore);
    setLinear(u.discEdge.value, p.discEdge);
    u.discOpacity.value = p.discOpacity;
    setLinear(u.mist.value, p.mist);
    setLinear(u.mistSun.value, p.mistSun);
    u.mistDensity.value = p.mistDensity;
    setLinear(u.hillRim.value, p.hillRim);
    setLinear(u.hillMist.value, p.hillMist);
    setLinear(u.hillLift.value, p.hillLift);
    u.hillHaze.value = p.hillHaze;
    setLinear(u.plantRim.value, p.plantRim);
    setLinear(u.plantHaze.value, p.plantHaze);
    u.plantLight.value = p.plantLight;
    u.plantHazeDensity.value = p.plantHazeDensity;
    setLinear(u.craneRim.value, p.craneRim);
    setLinear(u.waterGlint.value, p.waterGlint);
    u.waterGlintStrength.value = p.waterGlintStrength;
    u.rain.value = p.rain;
    u.fireflies.value = p.fireflies;

    setLinear(this.fogColor, p.fog);
    this.ambient.setRGB(...p.ambient, SRGBColorSpace);
    this.hemiSky.setRGB(...p.hemiSky, SRGBColorSpace);
    this.hemiGround.setRGB(...p.hemiGround, SRGBColorSpace);
    this.keyLight.setRGB(...p.keyLight, SRGBColorSpace);
    this.fillLight.setRGB(...p.fillLight, SRGBColorSpace);

    this.skyVersion += 1;
  }
}
