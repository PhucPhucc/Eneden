import { BlendFunction, Effect } from "postprocessing";
import {
  Uniform,
  Vector3,
  type WebGLRenderer,
  type WebGLRenderTarget,
} from "three";

/**
 * Story colour grade: a cinematic split-tone (tinted by the time of day:
 * violet shadows and amber highlights at sunset), firmer contrast, drained to a cool grey for the threats
 * chapter and brought back as a circle growing from the centre of the
 * screen, with film grain on top and lightning flashes in a storm.
 */
const fragmentShader = /* glsl */ `
  uniform float uSaturation;
  uniform float uReveal;
  uniform float uGrain;
  uniform float uTime;
  uniform float uAspect;
  uniform vec3 uShadows;
  uniform vec3 uHighlights;
  uniform float uExposure;
  uniform float uFlash;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }

  // Filmic shoulder: values above the knee roll off smoothly towards 1
  // instead of clipping, so the sun and its glint keep their gradient.
  vec3 shoulder(vec3 x) {
    const float knee = 0.72;
    vec3 over = max(x - knee, 0.0) / (1.0 - knee);
    return min(x, vec3(knee)) + (1.0 - knee) * (1.0 - exp(-over));
  }

  void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
    vec3 color = shoulder(max(inputColor.rgb * uExposure, vec3(0.0)));

    // Split-tone shadows and highlights.
    float tone = dot(color, vec3(0.2126, 0.7152, 0.0722));
    color *= mix(uShadows, uHighlights, smoothstep(0.04, 0.6, tone));
    // Contrast around mid-grey in a log-like space, then a touch of vibrance.
    color = 0.18 * pow(max(color, vec3(0.0)) / 0.18, vec3(1.15));
    float graded = dot(color, vec3(0.2126, 0.7152, 0.0722));
    color = mix(vec3(graded), color, 1.12);

    float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
    // Bleak, slightly darkened cool grey.
    vec3 grey = vec3(pow(luma, 1.25) * 0.72) * vec3(0.93, 0.97, 1.04);

    float dist = length((uv - 0.5) * vec2(uAspect, 1.0));
    float reveal = 1.0 - smoothstep(uReveal - 0.3, uReveal, dist);
    color = mix(grey, color, max(uSaturation, reveal));

    // Lightning: a cold flash that lifts the whole frame.
    color += uFlash * vec3(0.5, 0.56, 0.7) * (0.35 + color);

    float noise = hash(uv * vec2(1931.0, 1087.0) + fract(uTime * 7.0) * 113.0) - 0.5;
    color += noise * uGrain;

    outputColor = vec4(color, inputColor.a);
  }
`;

export class StoryGradeEffect extends Effect {
  constructor() {
    super("StoryGradeEffect", fragmentShader, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map<string, Uniform<number | Vector3>>([
        ["uSaturation", new Uniform(1)],
        ["uReveal", new Uniform(0)],
        ["uGrain", new Uniform(0.03)],
        ["uTime", new Uniform(0)],
        ["uAspect", new Uniform(1)],
        ["uShadows", new Uniform(new Vector3(0.92, 0.86, 1.1))],
        ["uHighlights", new Uniform(new Vector3(1.04, 0.98, 0.92))],
        ["uExposure", new Uniform(1)],
        ["uFlash", new Uniform(0)],
      ]),
    });
  }

  setGrade(values: {
    saturation: number;
    revealRadius: number;
    grain: number;
    aspect: number;
  }) {
    this.uniforms.get("uSaturation")!.value = values.saturation;
    this.uniforms.get("uReveal")!.value = values.revealRadius;
    this.uniforms.get("uGrain")!.value = values.grain;
    this.uniforms.get("uAspect")!.value = values.aspect;
  }

  setAtmosphere(values: {
    shadows: readonly [number, number, number];
    highlights: readonly [number, number, number];
    exposure: number;
    flash: number;
  }) {
    (this.uniforms.get("uShadows")!.value as Vector3).set(...values.shadows);
    (this.uniforms.get("uHighlights")!.value as Vector3).set(
      ...values.highlights,
    );
    this.uniforms.get("uExposure")!.value = values.exposure;
    this.uniforms.get("uFlash")!.value = values.flash;
  }

  override update(
    _renderer: WebGLRenderer,
    _inputBuffer: WebGLRenderTarget,
    deltaTime = 0,
  ) {
    this.uniforms.get("uTime")!.value += deltaTime;
  }
}
